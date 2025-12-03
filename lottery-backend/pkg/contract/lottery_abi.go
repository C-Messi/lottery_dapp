package contract

// LotteryABI 彩票合约 ABI
const LotteryABI = `[
	{
		"anonymous": false,
		"inputs": [
			{"indexed": true, "name": "buyer", "type": "address"},
			{"indexed": true, "name": "lotteryId", "type": "uint256"},
			{"indexed": false, "name": "numberTickets", "type": "uint256"}
		],
		"name": "TicketsPurchase",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{"indexed": true, "name": "claimer", "type": "address"},
			{"indexed": false, "name": "amount", "type": "uint256"},
			{"indexed": true, "name": "lotteryId", "type": "uint256"},
			{"indexed": false, "name": "numberTickets", "type": "uint256"}
		],
		"name": "TicketsClaim",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{"indexed": true, "name": "lotteryId", "type": "uint256"},
			{"indexed": false, "name": "startTime", "type": "uint256"},
			{"indexed": false, "name": "endTime", "type": "uint256"},
			{"indexed": false, "name": "priceTicketInPoq", "type": "uint256"},
			{"indexed": false, "name": "firstTicketId", "type": "uint256"}
		],
		"name": "LotteryOpen",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{"indexed": true, "name": "lotteryId", "type": "uint256"},
			{"indexed": false, "name": "firstTicketIdNextLottery", "type": "uint256"}
		],
		"name": "LotteryClose",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{"indexed": true, "name": "lotteryId", "type": "uint256"},
			{"indexed": false, "name": "finalNumber", "type": "uint256"},
			{"indexed": false, "name": "countWinningTickets", "type": "uint256"}
		],
		"name": "LotteryNumberDrawn",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{"indexed": true, "name": "user", "type": "address"},
			{"indexed": true, "name": "inviter", "type": "address"}
		],
		"name": "InviterSet",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "viewCurrentLotteryId",
		"outputs": [{"name": "", "type": "uint256"}],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [{"name": "_lotteryId", "type": "uint256"}],
		"name": "viewLottery",
		"outputs": [
			{
				"components": [
					{"name": "status", "type": "uint8"},
					{"name": "startTime", "type": "uint256"},
					{"name": "endTime", "type": "uint256"},
					{"name": "priceTicketInPoq", "type": "uint256"},
					{"name": "discountDivisor", "type": "uint256"},
					{"name": "rewardsBreakdown", "type": "uint256[6]"},
					{"name": "treasuryFee", "type": "uint256"},
					{"name": "PoqPerBracket", "type": "uint256[6]"},
					{"name": "countWinnersPerBracket", "type": "uint256[6]"},
					{"name": "firstTicketId", "type": "uint256"},
					{"name": "firstTicketIdNextLottery", "type": "uint256"},
					{"name": "amountCollectedInPoq", "type": "uint256"},
					{"name": "finalNumber", "type": "uint32"}
				],
				"name": "",
				"type": "tuple"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{"name": "_user", "type": "address"},
			{"name": "_lotteryId", "type": "uint256"},
			{"name": "_cursor", "type": "uint256"},
			{"name": "_size", "type": "uint256"}
		],
		"name": "viewUserInfoForLotteryId",
		"outputs": [
			{"name": "", "type": "uint256[]"},
			{"name": "", "type": "uint32[]"},
			{"name": "", "type": "bool[]"},
			{"name": "", "type": "uint256"}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [{"name": "_ticketIds", "type": "uint256[]"}],
		"name": "viewNumbersAndStatusesForTicketIds",
		"outputs": [
			{"name": "", "type": "uint32[]"},
			{"name": "", "type": "bool[]"}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [{"name": "", "type": "address"}],
		"name": "pointBalance",
		"outputs": [{"name": "", "type": "uint256"}],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [{"name": "", "type": "address"}],
		"name": "inviter",
		"outputs": [{"name": "", "type": "address"}],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "currentTicketId",
		"outputs": [{"name": "", "type": "uint256"}],
		"stateMutability": "view",
		"type": "function"
	}
]`
