package repository

import (
	"lottery-backend/internal/model"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// TicketRepository 票据数据访问
type TicketRepository struct {
	db *gorm.DB
}

// NewTicketRepository 创建票据仓库
func NewTicketRepository(db *gorm.DB) *TicketRepository {
	return &TicketRepository{db: db}
}

// GetByTicketID 根据票据ID获取
func (r *TicketRepository) GetByTicketID(ticketID string) (*model.Ticket, error) {
	var ticket model.Ticket
	err := r.db.Where("ticket_id = ?", ticketID).First(&ticket).Error
	if err == gorm.ErrRecordNotFound {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &ticket, nil
}

// BatchCreate 批量创建票据
func (r *TicketRepository) BatchCreate(tickets []model.Ticket) error {
	if len(tickets) == 0 {
		return nil
	}
	return r.db.Clauses(clause.OnConflict{
		Columns:   []clause.Column{{Name: "ticket_id"}},
		DoNothing: true,
	}).CreateInBatches(tickets, 100).Error
}

// UpdateClaimed 更新领奖状态
func (r *TicketRepository) UpdateClaimed(ticketID string, claimTxHash string, blockNum uint64, reward string, bracket uint8) error {
	return r.db.Model(&model.Ticket{}).
		Where("ticket_id = ?", ticketID).
		Updates(map[string]interface{}{
			"is_claimed":      true,
			"is_winner":       true,
			"claim_tx_hash":   claimTxHash,
			"claim_block_num": blockNum,
			"reward":          reward,
			"bracket":         bracket,
		}).Error
}

// GetByUserAndLottery 获取用户在某轮彩票的票据
func (r *TicketRepository) GetByUserAndLottery(walletAddress string, lotteryID uint64, page, pageSize int) ([]model.Ticket, int64, error) {
	var tickets []model.Ticket
	var total int64

	query := r.db.Model(&model.Ticket{}).
		Where("wallet_address = ? AND lottery_id = ?", walletAddress, lotteryID)

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * pageSize
	if err := query.Order("id DESC").Offset(offset).Limit(pageSize).Find(&tickets).Error; err != nil {
		return nil, 0, err
	}

	return tickets, total, nil
}

// GetByLottery 获取某轮彩票的所有票据
func (r *TicketRepository) GetByLottery(lotteryID uint64, winnerOnly bool, page, pageSize int) ([]model.Ticket, int64, error) {
	var tickets []model.Ticket
	var total int64

	query := r.db.Model(&model.Ticket{}).Where("lottery_id = ?", lotteryID)
	if winnerOnly {
		query = query.Where("is_winner = ?", true)
	}

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * pageSize
	if err := query.Order("id DESC").Offset(offset).Limit(pageSize).Find(&tickets).Error; err != nil {
		return nil, 0, err
	}

	return tickets, total, nil
}

// CountUserTicketsInLottery 统计用户在某轮彩票的票据数量
func (r *TicketRepository) CountUserTicketsInLottery(walletAddress string, lotteryID uint64) (int64, error) {
	var count int64
	err := r.db.Model(&model.Ticket{}).
		Where("wallet_address = ? AND lottery_id = ?", walletAddress, lotteryID).
		Count(&count).Error
	return count, err
}
