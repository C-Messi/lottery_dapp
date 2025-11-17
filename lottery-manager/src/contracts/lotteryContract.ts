// Contract address is now imported from config
export { LOTTERY_CONTRACT_ADDRESS } from "../config/contracts";

export const LOTTERY_ABI = [
  // View Functions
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
    inputs: [],
    name: "currentTicketId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "pendingInjectionNextLottery",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  // Admin Functions
  {
    inputs: [
      { internalType: "uint256", name: "_lotteryId", type: "uint256" },
      { internalType: "uint256", name: "_amount", type: "uint256" },
    ],
    name: "injectFunds",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "_operatorAddress", type: "address" },
      { internalType: "address", name: "_treasuryAddress", type: "address" },
      { internalType: "address", name: "_injectorAddress", type: "address" },
    ],
    name: "setOperatorAndTreasuryAndInjectorAddresses",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_minPriceTicketInCake", type: "uint256" },
      { internalType: "uint256", name: "_maxPriceTicketInCake", type: "uint256" },
    ],
    name: "setMinAndMaxTicketPriceInCake",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_maxNumberTicketsPerBuy", type: "uint256" },
    ],
    name: "setMaxNumberTicketsPerBuy",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_priceTicketInPoint", type: "uint256" },
      { internalType: "uint256", name: "_rewardInviterPoint", type: "uint256" },
      { internalType: "uint256", name: "_rewardInviterNumTicket", type: "uint256" },
    ],
    name: "setPointsParam",
    outputs: [],
    stateMutability: "nonpayable",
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
  // Operator Functions
  {
    inputs: [
      { internalType: "uint256", name: "_endTime", type: "uint256" },
      { internalType: "uint256", name: "_priceTicketInCake", type: "uint256" },
      { internalType: "uint256", name: "_discountDivisor", type: "uint256" },
      { internalType: "uint256[6]", name: "_rewardsBreakdown", type: "uint256[6]" },
      { internalType: "uint256", name: "_treasuryFee", type: "uint256" },
    ],
    name: "startLottery",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_lotteryId", type: "uint256" },
    ],
    name: "closeLottery",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_lotteryId", type: "uint256" },
      { internalType: "bool", name: "_autoInjection", type: "bool" },
    ],
    name: "drawFinalNumberAndMakeLotteryClaimable",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

