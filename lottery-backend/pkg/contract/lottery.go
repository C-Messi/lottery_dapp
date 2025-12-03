package contract

import (
	"math/big"
	"strings"

	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/accounts/abi/bind"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/core/types"
	"github.com/ethereum/go-ethereum/ethclient"
)

// LotteryContract 彩票合约封装
type LotteryContract struct {
	address  common.Address
	abi      abi.ABI
	client   *ethclient.Client
	contract *bind.BoundContract
}

// LotteryInfo 彩票信息结构
type LotteryInfo struct {
	Status                 uint8
	StartTime              *big.Int
	EndTime                *big.Int
	PriceTicketInPoq       *big.Int
	DiscountDivisor        *big.Int
	RewardsBreakdown       [6]*big.Int
	TreasuryFee            *big.Int
	PoqPerBracket          [6]*big.Int
	CountWinnersPerBracket [6]*big.Int
	FirstTicketId          *big.Int
	FirstTicketIdNextLottery *big.Int
	AmountCollectedInPoq   *big.Int
	FinalNumber            uint32
}

// NewLotteryContract 创建合约实例
func NewLotteryContract(address common.Address, client *ethclient.Client) (*LotteryContract, error) {
	parsed, err := abi.JSON(strings.NewReader(LotteryABI))
	if err != nil {
		return nil, err
	}

	contract := bind.NewBoundContract(address, parsed, client, client, client)

	return &LotteryContract{
		address:  address,
		abi:      parsed,
		client:   client,
		contract: contract,
	}, nil
}

// Address 返回合约地址
func (c *LotteryContract) Address() common.Address {
	return c.address
}

// ABI 返回合约 ABI
func (c *LotteryContract) ABI() abi.ABI {
	return c.abi
}

// ViewCurrentLotteryId 获取当前彩票ID
func (c *LotteryContract) ViewCurrentLotteryId(opts *bind.CallOpts) (*big.Int, error) {
	var result []*big.Int
	err := c.contract.Call(opts, &result, "viewCurrentLotteryId")
	if err != nil {
		return nil, err
	}
	return result[0], nil
}

// ViewLottery 获取彩票信息
func (c *LotteryContract) ViewLottery(opts *bind.CallOpts, lotteryId *big.Int) (*LotteryInfo, error) {
	var result []interface{}
	err := c.contract.Call(opts, &result, "viewLottery", lotteryId)
	if err != nil {
		return nil, err
	}
	
	// 解析返回的 tuple
	info := result[0].(struct {
		Status                 uint8
		StartTime              *big.Int
		EndTime                *big.Int
		PriceTicketInPoq       *big.Int
		DiscountDivisor        *big.Int
		RewardsBreakdown       [6]*big.Int
		TreasuryFee            *big.Int
		PoqPerBracket          [6]*big.Int
		CountWinnersPerBracket [6]*big.Int
		FirstTicketId          *big.Int
		FirstTicketIdNextLottery *big.Int
		AmountCollectedInPoq   *big.Int
		FinalNumber            uint32
	})

	return &LotteryInfo{
		Status:                 info.Status,
		StartTime:              info.StartTime,
		EndTime:                info.EndTime,
		PriceTicketInPoq:       info.PriceTicketInPoq,
		DiscountDivisor:        info.DiscountDivisor,
		RewardsBreakdown:       info.RewardsBreakdown,
		TreasuryFee:            info.TreasuryFee,
		PoqPerBracket:          info.PoqPerBracket,
		CountWinnersPerBracket: info.CountWinnersPerBracket,
		FirstTicketId:          info.FirstTicketId,
		FirstTicketIdNextLottery: info.FirstTicketIdNextLottery,
		AmountCollectedInPoq:   info.AmountCollectedInPoq,
		FinalNumber:            info.FinalNumber,
	}, nil
}

// ViewUserInfoForLotteryId 获取用户在某轮彩票的信息
func (c *LotteryContract) ViewUserInfoForLotteryId(opts *bind.CallOpts, user common.Address, lotteryId, cursor, size *big.Int) (
	ticketIds []*big.Int, numbers []uint32, statuses []bool, nextCursor *big.Int, err error) {
	var result []interface{}
	err = c.contract.Call(opts, &result, "viewUserInfoForLotteryId", user, lotteryId, cursor, size)
	if err != nil {
		return nil, nil, nil, nil, err
	}
	
	ticketIds = result[0].([]*big.Int)
	numbers = result[1].([]uint32)
	statuses = result[2].([]bool)
	nextCursor = result[3].(*big.Int)
	return
}

// PointBalance 获取用户积分余额
func (c *LotteryContract) PointBalance(opts *bind.CallOpts, user common.Address) (*big.Int, error) {
	var result []*big.Int
	err := c.contract.Call(opts, &result, "pointBalance", user)
	if err != nil {
		return nil, err
	}
	return result[0], nil
}

// Inviter 获取用户邀请人
func (c *LotteryContract) Inviter(opts *bind.CallOpts, user common.Address) (common.Address, error) {
	var result []common.Address
	err := c.contract.Call(opts, &result, "inviter", user)
	if err != nil {
		return common.Address{}, err
	}
	return result[0], nil
}

// CurrentTicketId 获取当前票据ID
func (c *LotteryContract) CurrentTicketId(opts *bind.CallOpts) (*big.Int, error) {
	var result []*big.Int
	err := c.contract.Call(opts, &result, "currentTicketId")
	if err != nil {
		return nil, err
	}
	return result[0], nil
}

// ParseTicketsPurchase 解析购票事件
func (c *LotteryContract) ParseTicketsPurchase(log types.Log) (*TicketsPurchaseEvent, error) {
	event := new(TicketsPurchaseEvent)
	err := c.contract.UnpackLog(event, "TicketsPurchase", log)
	if err != nil {
		return nil, err
	}
	event.Raw = log
	return event, nil
}

// ParseTicketsClaim 解析领奖事件
func (c *LotteryContract) ParseTicketsClaim(log types.Log) (*TicketsClaimEvent, error) {
	event := new(TicketsClaimEvent)
	err := c.contract.UnpackLog(event, "TicketsClaim", log)
	if err != nil {
		return nil, err
	}
	event.Raw = log
	return event, nil
}

// ParseInviterSet 解析设置邀请人事件
func (c *LotteryContract) ParseInviterSet(log types.Log) (*InviterSetEvent, error) {
	event := new(InviterSetEvent)
	err := c.contract.UnpackLog(event, "InviterSet", log)
	if err != nil {
		return nil, err
	}
	event.Raw = log
	return event, nil
}

// ParseLotteryOpen 解析开奖事件
func (c *LotteryContract) ParseLotteryOpen(log types.Log) (*LotteryOpenEvent, error) {
	event := new(LotteryOpenEvent)
	err := c.contract.UnpackLog(event, "LotteryOpen", log)
	if err != nil {
		return nil, err
	}
	event.Raw = log
	return event, nil
}

// ParseLotteryClose 解析关闭事件
func (c *LotteryContract) ParseLotteryClose(log types.Log) (*LotteryCloseEvent, error) {
	event := new(LotteryCloseEvent)
	err := c.contract.UnpackLog(event, "LotteryClose", log)
	if err != nil {
		return nil, err
	}
	event.Raw = log
	return event, nil
}

// ParseLotteryNumberDrawn 解析开奖号码事件
func (c *LotteryContract) ParseLotteryNumberDrawn(log types.Log) (*LotteryNumberDrawnEvent, error) {
	event := new(LotteryNumberDrawnEvent)
	err := c.contract.UnpackLog(event, "LotteryNumberDrawn", log)
	if err != nil {
		return nil, err
	}
	event.Raw = log
	return event, nil
}
