package contract

import (
	"math/big"

	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/core/types"
)

// TicketsPurchaseEvent 购票事件
type TicketsPurchaseEvent struct {
	Buyer         common.Address
	LotteryId     *big.Int
	NumberTickets *big.Int
	Raw           types.Log
}

// TicketsClaimEvent 领奖事件
type TicketsClaimEvent struct {
	Claimer       common.Address
	Amount        *big.Int
	LotteryId     *big.Int
	NumberTickets *big.Int
	Raw           types.Log
}

// LotteryOpenEvent 彩票开启事件
type LotteryOpenEvent struct {
	LotteryId        *big.Int
	StartTime        *big.Int
	EndTime          *big.Int
	PriceTicketInPoq *big.Int
	FirstTicketId    *big.Int
	Raw              types.Log
}

// LotteryCloseEvent 彩票关闭事件
type LotteryCloseEvent struct {
	LotteryId               *big.Int
	FirstTicketIdNextLottery *big.Int
	Raw                     types.Log
}

// LotteryNumberDrawnEvent 开奖号码事件
type LotteryNumberDrawnEvent struct {
	LotteryId           *big.Int
	FinalNumber         *big.Int
	CountWinningTickets *big.Int
	Raw                 types.Log
}

// InviterSetEvent 设置邀请人事件
type InviterSetEvent struct {
	User    common.Address
	Inviter common.Address
	Raw     types.Log
}
