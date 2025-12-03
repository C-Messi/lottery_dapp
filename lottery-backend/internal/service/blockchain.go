package service

import (
	"context"
	"math/big"
	"time"

	"lottery-backend/internal/config"
	"lottery-backend/pkg/contract"

	"github.com/ethereum/go-ethereum"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/core/types"
	"github.com/ethereum/go-ethereum/ethclient"
	"go.uber.org/zap"
)

// BlockchainService 区块链服务
type BlockchainService struct {
	client   *ethclient.Client
	wsClient *ethclient.Client
	contract *contract.LotteryContract
	config   *config.BlockchainConfig
	logger   *zap.Logger
}

// NewBlockchainService 创建区块链服务
func NewBlockchainService(cfg *config.BlockchainConfig, logger *zap.Logger) (*BlockchainService, error) {
	// 连接 HTTP RPC
	client, err := ethclient.Dial(cfg.RPCURL)
	if err != nil {
		return nil, err
	}

	// 创建合约实例
	contractAddr := common.HexToAddress(cfg.LotteryContract)
	lotteryContract, err := contract.NewLotteryContract(contractAddr, client)
	if err != nil {
		return nil, err
	}

	svc := &BlockchainService{
		client:   client,
		contract: lotteryContract,
		config:   cfg,
		logger:   logger,
	}

	// 尝试连接 WebSocket (可选)
	if cfg.WSURL != "" {
		wsClient, err := ethclient.Dial(cfg.WSURL)
		if err != nil {
			logger.Warn("Failed to connect WebSocket, will use polling", zap.Error(err))
		} else {
			svc.wsClient = wsClient
		}
	}

	return svc, nil
}

// GetLatestBlockNumber 获取最新区块号
func (s *BlockchainService) GetLatestBlockNumber(ctx context.Context) (uint64, error) {
	return s.client.BlockNumber(ctx)
}

// GetLogs 获取日志
func (s *BlockchainService) GetLogs(ctx context.Context, fromBlock, toBlock uint64) ([]types.Log, error) {
	query := ethereum.FilterQuery{
		FromBlock: big.NewInt(int64(fromBlock)),
		ToBlock:   big.NewInt(int64(toBlock)),
		Addresses: []common.Address{s.contract.Address()},
	}

	return s.client.FilterLogs(ctx, query)
}

// SubscribeLogs 订阅日志 (WebSocket)
func (s *BlockchainService) SubscribeLogs(ctx context.Context) (chan types.Log, ethereum.Subscription, error) {
	if s.wsClient == nil {
		return nil, nil, nil
	}

	query := ethereum.FilterQuery{
		Addresses: []common.Address{s.contract.Address()},
	}

	logs := make(chan types.Log)
	sub, err := s.wsClient.SubscribeFilterLogs(ctx, query, logs)
	if err != nil {
		return nil, nil, err
	}

	return logs, sub, nil
}

// GetContract 获取合约实例
func (s *BlockchainService) GetContract() *contract.LotteryContract {
	return s.contract
}

// GetClient 获取客户端
func (s *BlockchainService) GetClient() *ethclient.Client {
	return s.client
}

// GetConfirmations 获取确认数
func (s *BlockchainService) GetConfirmations() uint64 {
	return s.config.Confirmations
}

// GetPollInterval 获取轮询间隔
func (s *BlockchainService) GetPollInterval() time.Duration {
	return time.Duration(s.config.PollInterval) * time.Second
}

// GetStartBlock 获取起始区块
func (s *BlockchainService) GetStartBlock() uint64 {
	return s.config.StartBlock
}

// Close 关闭连接
func (s *BlockchainService) Close() {
	if s.client != nil {
		s.client.Close()
	}
	if s.wsClient != nil {
		s.wsClient.Close()
	}
}
