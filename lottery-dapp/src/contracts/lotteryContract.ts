// Contract address is now imported from config
export { LOTTERY_CONTRACT_ADDRESS } from "../config/contracts";

export const LOTTERY_ABI = [
  {
    inputs: [],
    name: "viewCurrentLotteryId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_lotteryId", type: "uint256" }],
    name: "viewLottery",
    outputs: [
      {
        components: [
          { internalType: "enum IPoqLottery.Status", name: "status", type: "uint8" },
          { internalType: "uint256", name: "startTime", type: "uint256" },
          { internalType: "uint256", name: "endTime", type: "uint256" },
          { internalType: "uint256", name: "priceTicketInPoq", type: "uint256" },
          { internalType: "uint256", name: "discountDivisor", type: "uint256" },
          { internalType: "uint256[6]", name: "rewardsBreakdown", type: "uint256[6]" },
          { internalType: "uint256", name: "treasuryFee", type: "uint256" },
          { internalType: "uint256[6]", name: "PoqPerBracket", type: "uint256[6]" },
          { internalType: "uint256[6]", name: "countWinnersPerBracket", type: "uint256[6]" },
          { internalType: "uint256", name: "firstTicketId", type: "uint256" },
          { internalType: "uint256", name: "firstTicketIdNextLottery", type: "uint256" },
          { internalType: "uint256", name: "amountCollectedInPoq", type: "uint256" },
          { internalType: "uint32", name: "finalNumber", type: "uint32" },
        ],
        internalType: "struct IPoqLottery.Lottery",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "_user", type: "address" },
      { internalType: "uint256", name: "_lotteryId", type: "uint256" },
      { internalType: "uint256", name: "_cursor", type: "uint256" },
      { internalType: "uint256", name: "_size", type: "uint256" },
    ],
    name: "viewUserInfoForLotteryId",
    outputs: [
      { internalType: "uint256[]", name: "", type: "uint256[]" },
      { internalType: "uint32[]", name: "", type: "uint32[]" },
      { internalType: "bool[]", name: "", type: "bool[]" },
      { internalType: "uint256", name: "", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256[]", name: "_ticketIds", type: "uint256[]" },
    ],
    name: "viewNumbersAndStatusesForTicketIds",
    outputs: [
      { internalType: "uint32[]", name: "", type: "uint32[]" },
      { internalType: "bool[]", name: "", type: "bool[]" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_lotteryId", type: "uint256" },
      { internalType: "uint256", name: "_ticketId", type: "uint256" },
      { internalType: "uint32", name: "_bracket", type: "uint32" },
    ],
    name: "viewRewardsForTicketId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_lotteryId", type: "uint256" },
      { internalType: "uint32[]", name: "_ticketNumbers", type: "uint32[]" },
      { internalType: "bool", name: "isPoint", type: "bool" },
    ],
    name: "buyTickets",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "_inviter", type: "address" },
    ],
    name: "setInviter",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "pointBalance",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "inviter",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "priceTicketInPoint",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "rewardInviterPoint",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "rewardInviterNumTicket",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "currentTicketId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "inviteTicketBalance",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_lotteryId", type: "uint256" },
      { internalType: "uint256[]", name: "_ticketIds", type: "uint256[]" },
      { internalType: "uint32[]", name: "_brackets", type: "uint32[]" },
    ],
    name: "claimTickets",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

