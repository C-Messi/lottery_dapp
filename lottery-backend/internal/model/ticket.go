package model

import "time"

// Ticket 票据模型
type Ticket struct {
	ID            uint64    `gorm:"primaryKey" json:"id"`
	TicketID      string    `gorm:"uniqueIndex" json:"ticket_id"`
	LotteryID     uint64    `gorm:"index" json:"lottery_id"`
	WalletAddress string    `gorm:"index;size:42" json:"wallet_address"`
	Number        uint32    `json:"number"`
	DisplayNumber string    `json:"display_number"` // 反转后的显示号码
	IsClaimed     bool      `gorm:"default:false" json:"is_claimed"`
	IsWinner      bool      `gorm:"default:false" json:"is_winner"`
	Bracket       uint8     `json:"bracket"`
	Reward        string    `gorm:"type:numeric(78,0);default:0" json:"reward"`
	IsPoint       bool      `gorm:"default:false" json:"is_point"` // 是否使用积分购买
	BuyTxHash     string    `gorm:"size:66" json:"buy_tx_hash"`
	ClaimTxHash   string    `gorm:"size:66" json:"claim_tx_hash"`
	BuyBlockNum   uint64    `json:"buy_block_num"`
	ClaimBlockNum uint64    `json:"claim_block_num"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

func (Ticket) TableName() string {
	return "tickets"
}

// ConvertToDisplayNumber 将合约号码转换为显示号码
// 合约存储: 1XXXXXX (前面补1), 实际是末尾匹配
// 显示给用户: 需要去掉前面的1再反转
func ConvertToDisplayNumber(contractNumber uint32) string {
	// 去掉前面的1 (对1000000取模)
	num := contractNumber % 1000000
	// 转为字符串并反转
	s := padLeft(num, 6)
	return reverse(s)
}

// ConvertToContractNumber 将用户输入号码转换为合约号码
// 用户输入: 6位数字 (从前往后匹配)
// 合约存储: 反转后前面补1
func ConvertToContractNumber(displayNumber string) uint32 {
	// 反转字符串
	reversed := reverse(displayNumber)
	// 前面补1
	var num uint32
	for _, c := range reversed {
		num = num*10 + uint32(c-'0')
	}
	return num + 1000000
}

func padLeft(num uint32, length int) string {
	s := ""
	for i := 0; i < length; i++ {
		s = string('0'+num%10) + s
		num /= 10
	}
	return s
}

func reverse(s string) string {
	runes := []rune(s)
	for i, j := 0, len(runes)-1; i < j; i, j = i+1, j-1 {
		runes[i], runes[j] = runes[j], runes[i]
	}
	return string(runes)
}
