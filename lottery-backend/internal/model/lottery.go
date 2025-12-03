package model

import "time"

// LotteryStatus 彩票状态
type LotteryStatus uint8

const (
	LotteryStatusPending   LotteryStatus = 0
	LotteryStatusOpen      LotteryStatus = 1
	LotteryStatusClose     LotteryStatus = 2
	LotteryStatusClaimable LotteryStatus = 3
)

// LotteryRound 彩票轮次模型
type LotteryRound struct {
	ID                   uint64        `gorm:"primaryKey" json:"id"`
	LotteryID            uint64        `gorm:"uniqueIndex" json:"lottery_id"`
	Status               LotteryStatus `json:"status"`
	StartTime            time.Time     `json:"start_time"`
	EndTime              time.Time     `json:"end_time"`
	PriceTicketInPoq     string        `gorm:"type:numeric(78,0)" json:"price_ticket_in_poq"`
	DiscountDivisor      string        `gorm:"type:numeric(78,0)" json:"discount_divisor"`
	RewardsBreakdown     JSON          `gorm:"type:jsonb" json:"rewards_breakdown"`
	TreasuryFee          string        `gorm:"type:numeric(78,0)" json:"treasury_fee"`
	PoqPerBracket        JSON          `gorm:"type:jsonb" json:"poq_per_bracket"`
	CountWinnersPerBkt   JSON          `gorm:"type:jsonb" json:"count_winners_per_bracket"`
	FirstTicketID        string        `gorm:"type:numeric(78,0)" json:"first_ticket_id"`
	FirstTicketIDNext    string        `gorm:"type:numeric(78,0)" json:"first_ticket_id_next_lottery"`
	AmountCollectedInPoq string        `gorm:"type:numeric(78,0)" json:"amount_collected_in_poq"`
	FinalNumber          uint32        `json:"final_number"`
	DisplayFinalNumber   string        `json:"display_final_number"`
	TotalTickets         uint64        `gorm:"default:0" json:"total_tickets"`
	TotalParticipants    uint64        `gorm:"default:0" json:"total_participants"`
	CreatedAt            time.Time     `json:"created_at"`
	UpdatedAt            time.Time     `json:"updated_at"`
}

func (LotteryRound) TableName() string {
	return "lottery_rounds"
}

// SyncState 同步状态模型
type SyncState struct {
	ID              uint64    `gorm:"primaryKey" json:"id"`
	Key             string    `gorm:"uniqueIndex;size:50" json:"key"`
	LastBlockNumber uint64    `json:"last_block_number"`
	LastTxHash      string    `gorm:"size:66" json:"last_tx_hash"`
	UpdatedAt       time.Time `json:"updated_at"`
}

func (SyncState) TableName() string {
	return "sync_states"
}
