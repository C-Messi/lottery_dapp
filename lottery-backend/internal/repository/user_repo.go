package repository

import (
	"lottery-backend/internal/model"
	"time"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

// UserRepository 用户数据访问
type UserRepository struct {
	db *gorm.DB
}

// NewUserRepository 创建用户仓库
func NewUserRepository(db *gorm.DB) *UserRepository {
	return &UserRepository{db: db}
}

// GetByAddress 根据钱包地址获取用户
func (r *UserRepository) GetByAddress(address string) (*model.User, error) {
	var user model.User
	err := r.db.Where("wallet_address = ?", address).First(&user).Error
	if err == gorm.ErrRecordNotFound {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &user, nil
}

// Upsert 插入或更新用户
func (r *UserRepository) Upsert(user *model.User) error {
	return r.db.Clauses(clause.OnConflict{
		Columns: []clause.Column{{Name: "wallet_address"}},
		DoUpdates: clause.AssignmentColumns([]string{
			"inviter_address", "point_balance", "last_active_at", "updated_at",
		}),
	}).Create(user).Error
}

// UpdateInviter 更新邀请人
func (r *UserRepository) UpdateInviter(address, inviterAddress string) error {
	return r.db.Model(&model.User{}).
		Where("wallet_address = ?", address).
		Update("inviter_address", inviterAddress).Error
}

// IncrementTickets 增加票据数量
func (r *UserRepository) IncrementTickets(address string, count uint64) error {
	return r.db.Model(&model.User{}).
		Where("wallet_address = ?", address).
		Updates(map[string]interface{}{
			"total_tickets":  gorm.Expr("total_tickets + ?", count),
			"last_active_at": time.Now(),
		}).Error
}

// AddWinnings 增加中奖金额
func (r *UserRepository) AddWinnings(address string, amount string) error {
	return r.db.Model(&model.User{}).
		Where("wallet_address = ?", address).
		Updates(map[string]interface{}{
			"total_winnings": gorm.Expr("CAST(total_winnings AS NUMERIC) + CAST(? AS NUMERIC)", amount),
			"win_count":      gorm.Expr("win_count + 1"),
			"last_active_at": time.Now(),
		}).Error
}

// EnsureUser 确保用户存在
func (r *UserRepository) EnsureUser(address string) error {
	now := time.Now()
	user := &model.User{
		WalletAddress: address,
		PointBalance:  "0",
		TotalWinnings: "0",
		FirstSeenAt:   now,
		LastActiveAt:  now,
		CreatedAt:     now,
		UpdatedAt:     now,
	}
	return r.db.Clauses(clause.OnConflict{
		Columns:   []clause.Column{{Name: "wallet_address"}},
		DoNothing: true,
	}).Create(user).Error
}
