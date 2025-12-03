package repository

import (
	"lottery-backend/internal/model"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// LotteryRepository 彩票数据访问
type LotteryRepository struct {
	db *gorm.DB
}

// NewLotteryRepository 创建彩票仓库
func NewLotteryRepository(db *gorm.DB) *LotteryRepository {
	return &LotteryRepository{db: db}
}

// GetByLotteryID 根据彩票ID获取
func (r *LotteryRepository) GetByLotteryID(lotteryID uint64) (*model.LotteryRound, error) {
	var lottery model.LotteryRound
	err := r.db.Where("lottery_id = ?", lotteryID).First(&lottery).Error
	if err == gorm.ErrRecordNotFound {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &lottery, nil
}

// Upsert 插入或更新彩票轮次
func (r *LotteryRepository) Upsert(lottery *model.LotteryRound) error {
	return r.db.Clauses(clause.OnConflict{
		Columns: []clause.Column{{Name: "lottery_id"}},
		DoUpdates: clause.AssignmentColumns([]string{
			"status", "start_time", "end_time", "price_ticket_in_poq",
			"discount_divisor", "rewards_breakdown", "treasury_fee",
			"poq_per_bracket", "count_winners_per_bkt", "first_ticket_id",
			"first_ticket_id_next", "amount_collected_in_poq", "final_number",
			"display_final_number", "total_tickets", "total_participants", "updated_at",
		}),
	}).Create(lottery).Error
}

// IncrementTicketCount 增加票据数量
func (r *LotteryRepository) IncrementTicketCount(lotteryID uint64, count uint64) error {
	return r.db.Model(&model.LotteryRound{}).
		Where("lottery_id = ?", lotteryID).
		Updates(map[string]interface{}{
			"total_tickets": gorm.Expr("total_tickets + ?", count),
		}).Error
}

// IncrementParticipantCount 增加参与者数量
func (r *LotteryRepository) IncrementParticipantCount(lotteryID uint64) error {
	return r.db.Model(&model.LotteryRound{}).
		Where("lottery_id = ?", lotteryID).
		Updates(map[string]interface{}{
			"total_participants": gorm.Expr("total_participants + 1"),
		}).Error
}

// List 获取彩票列表
func (r *LotteryRepository) List(status *model.LotteryStatus, page, pageSize int) ([]model.LotteryRound, int64, error) {
	var lotteries []model.LotteryRound
	var total int64

	query := r.db.Model(&model.LotteryRound{})
	if status != nil {
		query = query.Where("status = ?", *status)
	}

	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * pageSize
	if err := query.Order("lottery_id DESC").Offset(offset).Limit(pageSize).Find(&lotteries).Error; err != nil {
		return nil, 0, err
	}

	return lotteries, total, nil
}
