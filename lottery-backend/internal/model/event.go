package model

import (
	"database/sql/driver"
	"encoding/json"
	"errors"
	"time"
)

// JSON 自定义类型用于存储 JSON 数据
type JSON map[string]interface{}

func (j JSON) Value() (driver.Value, error) {
	return json.Marshal(j)
}

func (j *JSON) Scan(value interface{}) error {
	bytes, ok := value.([]byte)
	if !ok {
		return errors.New("type assertion to []byte failed")
	}
	return json.Unmarshal(bytes, &j)
}

// UserEvent 用户事件模型
type UserEvent struct {
	ID            uint64    `gorm:"primaryKey" json:"id"`
	WalletAddress string    `gorm:"index;size:42" json:"wallet_address"`
	EventType     string    `gorm:"index;size:50" json:"event_type"`
	LotteryID     uint64    `gorm:"index" json:"lottery_id"`
	TxHash        string    `gorm:"size:66" json:"tx_hash"`
	BlockNumber   uint64    `json:"block_number"`
	Metadata      JSON      `gorm:"type:jsonb" json:"metadata"`
	CreatedAt     time.Time `gorm:"index" json:"created_at"`
}

func (UserEvent) TableName() string {
	return "user_events"
}

// 事件类型常量
const (
	EventTypePageView         = "PAGE_VIEW"
	EventTypeWalletConnect    = "WALLET_CONNECT"
	EventTypeWalletDisconnect = "WALLET_DISCONNECT"
	EventTypeBuyTickets       = "BUY_TICKETS"
	EventTypeClaimTickets     = "CLAIM_TICKETS"
	EventTypeSetInviter       = "SET_INVITER"
	EventTypeApproveToken     = "APPROVE_TOKEN"
	EventTypeInviteLinkClick  = "INVITE_LINK_CLICK"
	EventTypeLotteryView      = "LOTTERY_VIEW"
)
