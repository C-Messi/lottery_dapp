package service

import (
	"context"
	"fmt"
	"math/big"
	"strings"
	"time"

	"lottery-backend/internal/model"
	"lottery-backend/internal/repository"
	"lottery-backend/pkg/contract"

	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/core/types"
	"go.uber.org/zap"
)

const (
	SyncStateKey     = "lottery_sync"
	MaxBlocksPerScan = 1000
)

// SyncService 链上数据同步服务
type SyncService struct {
	blockchain  *BlockchainService
	syncRepo    *repository.SyncRepository
	lotteryRepo *repository.LotteryRepository
	ticketRepo  *repository.TicketRepository
	userRepo    *repository.UserRepository
	eventRepo   *repository.EventRepository
	logger      *zap.Logger
	abi         abi.ABI
}

// NewSyncService 创建同步服务
func NewSyncService(
	blockchain *BlockchainService,
	syncRepo *repository.SyncRepository,
	lotteryRepo *repository.LotteryRepository,
	ticketRepo *repository.TicketRepository,
	userRepo *repository.UserRepository,
	eventRepo *repository.EventRepository,
	logger *zap.Logger,
) (*SyncService, error) {
	parsed, err := abi.JSON(strings.NewReader(contract.LotteryABI))
	if err != nil {
		return nil, err
	}

	return &SyncService{
		blockchain:  blockchain,
		syncRepo:    syncRepo,
		lotteryRepo: lotteryRepo,
		ticketRepo:  ticketRepo,
		userRepo:    userRepo,
		eventRepo:   eventRepo,
		logger:      logger,
		abi:         parsed,
	}, nil
}

// Start 启动同步服务
func (s *SyncService) Start(ctx context.Context) {
	s.logger.Info("Starting sync service")

	// 先进行历史数据同步
	if err := s.syncHistorical(ctx); err != nil {
		s.logger.Error("Failed to sync historical data", zap.Error(err))
	}

	// 尝试使用 WebSocket 订阅
	logs, sub, err := s.blockchain.SubscribeLogs(ctx)
	if err == nil && sub != nil {
		s.logger.Info("Using WebSocket subscription for real-time sync")
		go s.handleSubscription(ctx, logs, sub)
		return
	}

	// 回退到轮询模式
	s.logger.Info("Using polling mode for sync")
	go s.pollLoop(ctx)
}

// syncHistorical 同步历史数据
func (s *SyncService) syncHistorical(ctx context.Context) error {
	// 获取上次同步位置
	state, err := s.syncRepo.GetSyncState(SyncStateKey)
	if err != nil {
		return err
	}

	var fromBlock uint64
	if state != nil {
		fromBlock = state.LastBlockNumber + 1
	} else {
		fromBlock = s.blockchain.GetStartBlock()
	}

	// 获取当前区块
	latestBlock, err := s.blockchain.GetLatestBlockNumber(ctx)
	if err != nil {
		return err
	}

	// 考虑确认数
	safeBlock := latestBlock - s.blockchain.GetConfirmations()
	if safeBlock <= fromBlock {
		return nil
	}

	s.logger.Info("Syncing historical data",
		zap.Uint64("from", fromBlock),
		zap.Uint64("to", safeBlock))

	// 分批同步
	for from := fromBlock; from <= safeBlock; from += MaxBlocksPerScan {
		to := from + MaxBlocksPerScan - 1
		if to > safeBlock {
			to = safeBlock
		}

		if err := s.syncBlockRange(ctx, from, to); err != nil {
			return err
		}

		// 更新同步状态
		if err := s.syncRepo.UpdateSyncState(SyncStateKey, to, ""); err != nil {
			return err
		}

		s.logger.Info("Synced block range", zap.Uint64("from", from), zap.Uint64("to", to))
	}

	return nil
}

// syncBlockRange 同步区块范围
func (s *SyncService) syncBlockRange(ctx context.Context, fromBlock, toBlock uint64) error {
	logs, err := s.blockchain.GetLogs(ctx, fromBlock, toBlock)
	if err != nil {
		return err
	}

	for _, log := range logs {
		if err := s.processLog(ctx, log); err != nil {
			s.logger.Error("Failed to process log",
				zap.String("txHash", log.TxHash.Hex()),
				zap.Error(err))
		}
	}

	return nil
}

// processLog 处理单个日志
func (s *SyncService) processLog(ctx context.Context, log types.Log) error {
	if len(log.Topics) == 0 {
		return nil
	}

	eventSig := log.Topics[0].Hex()
	lotteryContract := s.blockchain.GetContract()

	switch eventSig {
	case s.abi.Events["TicketsPurchase"].ID.Hex():
		return s.handleTicketsPurchase(ctx, log, lotteryContract)
	case s.abi.Events["TicketsClaim"].ID.Hex():
		return s.handleTicketsClaim(ctx, log, lotteryContract)
	case s.abi.Events["InviterSet"].ID.Hex():
		return s.handleInviterSet(ctx, log, lotteryContract)
	case s.abi.Events["LotteryOpen"].ID.Hex():
		return s.handleLotteryOpen(ctx, log, lotteryContract)
	case s.abi.Events["LotteryClose"].ID.Hex():
		return s.handleLotteryClose(ctx, log, lotteryContract)
	case s.abi.Events["LotteryNumberDrawn"].ID.Hex():
		return s.handleLotteryNumberDrawn(ctx, log, lotteryContract)
	}

	return nil
}

// handleTicketsPurchase 处理购票事件
func (s *SyncService) handleTicketsPurchase(ctx context.Context, log types.Log, c *contract.LotteryContract) error {
	event, err := c.ParseTicketsPurchase(log)
	if err != nil {
		return err
	}

	buyer := strings.ToLower(event.Buyer.Hex())
	lotteryID := event.LotteryId.Uint64()
	numTickets := event.NumberTickets.Uint64()

	s.logger.Info("Processing TicketsPurchase",
		zap.String("buyer", buyer),
		zap.Uint64("lotteryId", lotteryID),
		zap.Uint64("numTickets", numTickets))

	// 确保用户存在
	if err := s.userRepo.EnsureUser(buyer); err != nil {
		return err
	}

	// 更新用户票据数量
	if err := s.userRepo.IncrementTickets(buyer, numTickets); err != nil {
		return err
	}

	// 更新彩票轮次票据数量
	if err := s.lotteryRepo.IncrementTicketCount(lotteryID, numTickets); err != nil {
		return err
	}

	// 检查是否是新参与者
	count, err := s.ticketRepo.CountUserTicketsInLottery(buyer, lotteryID)
	if err != nil {
		return err
	}
	if count == 0 {
		if err := s.lotteryRepo.IncrementParticipantCount(lotteryID); err != nil {
			return err
		}
	}

	// 记录事件
	userEvent := &model.UserEvent{
		WalletAddress: buyer,
		EventType:     model.EventTypeBuyTickets,
		LotteryID:     lotteryID,
		TxHash:        log.TxHash.Hex(),
		BlockNumber:   log.BlockNumber,
		Metadata: model.JSON{
			"num_tickets": numTickets,
		},
		CreatedAt: time.Now(),
	}

	return s.eventRepo.Create(userEvent)
}

// handleTicketsClaim 处理领奖事件
func (s *SyncService) handleTicketsClaim(ctx context.Context, log types.Log, c *contract.LotteryContract) error {
	event, err := c.ParseTicketsClaim(log)
	if err != nil {
		return err
	}

	claimer := strings.ToLower(event.Claimer.Hex())
	lotteryID := event.LotteryId.Uint64()
	amount := event.Amount.String()
	numTickets := event.NumberTickets.Uint64()

	s.logger.Info("Processing TicketsClaim",
		zap.String("claimer", claimer),
		zap.Uint64("lotteryId", lotteryID),
		zap.String("amount", amount))

	// 更新用户中奖金额
	if err := s.userRepo.AddWinnings(claimer, amount); err != nil {
		return err
	}

	// 记录事件
	userEvent := &model.UserEvent{
		WalletAddress: claimer,
		EventType:     model.EventTypeClaimTickets,
		LotteryID:     lotteryID,
		TxHash:        log.TxHash.Hex(),
		BlockNumber:   log.BlockNumber,
		Metadata: model.JSON{
			"amount":      amount,
			"num_tickets": numTickets,
		},
		CreatedAt: time.Now(),
	}

	return s.eventRepo.Create(userEvent)
}

// handleInviterSet 处理设置邀请人事件
func (s *SyncService) handleInviterSet(ctx context.Context, log types.Log, c *contract.LotteryContract) error {
	event, err := c.ParseInviterSet(log)
	if err != nil {
		return err
	}

	user := strings.ToLower(event.User.Hex())
	inviter := strings.ToLower(event.Inviter.Hex())

	s.logger.Info("Processing InviterSet",
		zap.String("user", user),
		zap.String("inviter", inviter))

	// 确保用户存在
	if err := s.userRepo.EnsureUser(user); err != nil {
		return err
	}

	// 更新邀请人
	if err := s.userRepo.UpdateInviter(user, inviter); err != nil {
		return err
	}

	// 记录事件
	userEvent := &model.UserEvent{
		WalletAddress: user,
		EventType:     model.EventTypeSetInviter,
		TxHash:        log.TxHash.Hex(),
		BlockNumber:   log.BlockNumber,
		Metadata: model.JSON{
			"inviter": inviter,
		},
		CreatedAt: time.Now(),
	}

	return s.eventRepo.Create(userEvent)
}

// handleLotteryOpen 处理彩票开启事件
func (s *SyncService) handleLotteryOpen(ctx context.Context, log types.Log, c *contract.LotteryContract) error {
	event, err := c.ParseLotteryOpen(log)
	if err != nil {
		return err
	}

	lotteryID := event.LotteryId.Uint64()

	s.logger.Info("Processing LotteryOpen", zap.Uint64("lotteryId", lotteryID))

	// 从合约获取完整信息
	info, err := c.ViewLottery(nil, event.LotteryId)
	if err != nil {
		return err
	}

	lottery := &model.LotteryRound{
		LotteryID:            lotteryID,
		Status:               model.LotteryStatus(info.Status),
		StartTime:            time.Unix(info.StartTime.Int64(), 0),
		EndTime:              time.Unix(info.EndTime.Int64(), 0),
		PriceTicketInPoq:     info.PriceTicketInPoq.String(),
		DiscountDivisor:      info.DiscountDivisor.String(),
		TreasuryFee:          info.TreasuryFee.String(),
		FirstTicketID:        info.FirstTicketId.String(),
		AmountCollectedInPoq: info.AmountCollectedInPoq.String(),
		FinalNumber:          info.FinalNumber,
		CreatedAt:            time.Now(),
		UpdatedAt:            time.Now(),
	}

	return s.lotteryRepo.Upsert(lottery)
}

// handleLotteryClose 处理彩票关闭事件
func (s *SyncService) handleLotteryClose(ctx context.Context, log types.Log, c *contract.LotteryContract) error {
	event, err := c.ParseLotteryClose(log)
	if err != nil {
		return err
	}

	lotteryID := event.LotteryId.Uint64()

	s.logger.Info("Processing LotteryClose", zap.Uint64("lotteryId", lotteryID))

	// 从合约获取完整信息并更新
	info, err := c.ViewLottery(nil, event.LotteryId)
	if err != nil {
		return err
	}

	lottery, err := s.lotteryRepo.GetByLotteryID(lotteryID)
	if err != nil {
		return err
	}
	if lottery == nil {
		lottery = &model.LotteryRound{LotteryID: lotteryID}
	}

	lottery.Status = model.LotteryStatus(info.Status)
	lottery.FirstTicketIDNext = event.FirstTicketIdNextLottery.String()
	lottery.AmountCollectedInPoq = info.AmountCollectedInPoq.String()
	lottery.UpdatedAt = time.Now()

	return s.lotteryRepo.Upsert(lottery)
}

// handleLotteryNumberDrawn 处理开奖号码事件
func (s *SyncService) handleLotteryNumberDrawn(ctx context.Context, log types.Log, c *contract.LotteryContract) error {
	event, err := c.ParseLotteryNumberDrawn(log)
	if err != nil {
		return err
	}

	lotteryID := event.LotteryId.Uint64()
	finalNumber := uint32(event.FinalNumber.Uint64())

	s.logger.Info("Processing LotteryNumberDrawn",
		zap.Uint64("lotteryId", lotteryID),
		zap.Uint32("finalNumber", finalNumber))

	// 从合约获取完整信息
	info, err := c.ViewLottery(nil, event.LotteryId)
	if err != nil {
		return err
	}

	lottery, err := s.lotteryRepo.GetByLotteryID(lotteryID)
	if err != nil {
		return err
	}
	if lottery == nil {
		lottery = &model.LotteryRound{LotteryID: lotteryID}
	}

	lottery.Status = model.LotteryStatus(info.Status)
	lottery.FinalNumber = finalNumber
	lottery.DisplayFinalNumber = model.ConvertToDisplayNumber(finalNumber)
	lottery.AmountCollectedInPoq = info.AmountCollectedInPoq.String()

	// 转换奖励分配
	rewardsBreakdown := make([]string, 6)
	poqPerBracket := make([]string, 6)
	countWinners := make([]string, 6)
	for i := 0; i < 6; i++ {
		rewardsBreakdown[i] = info.RewardsBreakdown[i].String()
		poqPerBracket[i] = info.PoqPerBracket[i].String()
		countWinners[i] = info.CountWinnersPerBracket[i].String()
	}
	lottery.RewardsBreakdown = model.JSON{"values": rewardsBreakdown}
	lottery.PoqPerBracket = model.JSON{"values": poqPerBracket}
	lottery.CountWinnersPerBkt = model.JSON{"values": countWinners}
	lottery.UpdatedAt = time.Now()

	return s.lotteryRepo.Upsert(lottery)
}

// handleSubscription 处理 WebSocket 订阅
func (s *SyncService) handleSubscription(ctx context.Context, logs chan types.Log, sub interface{ Unsubscribe(); Err() <-chan error }) {
	defer sub.Unsubscribe()

	for {
		select {
		case <-ctx.Done():
			return
		case err := <-sub.Err():
			s.logger.Error("Subscription error", zap.Error(err))
			// 回退到轮询模式
			go s.pollLoop(ctx)
			return
		case log := <-logs:
			// 等待确认
			latestBlock, err := s.blockchain.GetLatestBlockNumber(ctx)
			if err != nil {
				s.logger.Error("Failed to get latest block", zap.Error(err))
				continue
			}

			confirmations := s.blockchain.GetConfirmations()
			if latestBlock-log.BlockNumber < confirmations {
				// 还未确认，稍后处理
				time.Sleep(time.Duration(confirmations) * 15 * time.Second)
			}

			if err := s.processLog(ctx, log); err != nil {
				s.logger.Error("Failed to process log", zap.Error(err))
			}

			// 更新同步状态
			s.syncRepo.UpdateSyncState(SyncStateKey, log.BlockNumber, log.TxHash.Hex())
		}
	}
}

// pollLoop 轮询循环
func (s *SyncService) pollLoop(ctx context.Context) {
	ticker := time.NewTicker(s.blockchain.GetPollInterval())
	defer ticker.Stop()

	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			if err := s.poll(ctx); err != nil {
				s.logger.Error("Poll error", zap.Error(err))
			}
		}
	}
}

// poll 单次轮询
func (s *SyncService) poll(ctx context.Context) error {
	state, err := s.syncRepo.GetSyncState(SyncStateKey)
	if err != nil {
		return err
	}

	var fromBlock uint64
	if state != nil {
		fromBlock = state.LastBlockNumber + 1
	} else {
		fromBlock = s.blockchain.GetStartBlock()
	}

	latestBlock, err := s.blockchain.GetLatestBlockNumber(ctx)
	if err != nil {
		return err
	}

	safeBlock := latestBlock - s.blockchain.GetConfirmations()
	if safeBlock <= fromBlock {
		return nil
	}

	toBlock := safeBlock
	if toBlock-fromBlock > MaxBlocksPerScan {
		toBlock = fromBlock + MaxBlocksPerScan - 1
	}

	if err := s.syncBlockRange(ctx, fromBlock, toBlock); err != nil {
		return fmt.Errorf("sync block range failed: %w", err)
	}

	return s.syncRepo.UpdateSyncState(SyncStateKey, toBlock, "")
}
