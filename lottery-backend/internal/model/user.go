package model

import "time"

// User 用户模型
type User struct {
	ID             uint64    `gorm:"primaryKey" json:"id"`
	WalletAddress  string    `gorm:"uniqueIndex;size:42" json:"wallet_address"`
	InviterAddress string    `gorm:"size:42;index" json:"inviter_address"`
	PointBalance   string    `gorm:"type:numeric(78,0);default:0" json:"point_balance"`
	TotalTickets   uint64    `gorm:"default:0" json:"total_tickets"`
	TotalWinnings  string    `gorm:"type:numeric(78,0);default:0" json:"total_winnings"`
	WinCount       uint64    `gorm:"default:0" json:"win_count"`
	FirstSeenAt    time.Time `json:"first_seen_at"`
	LastActiveAt   time.Time `json:"last_active_at"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

func (User) TableName() string {
	return "users"
}
