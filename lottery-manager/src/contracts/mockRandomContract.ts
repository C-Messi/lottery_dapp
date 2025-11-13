// Contract address is now imported from config
export { MOCK_RANDOM_CONTRACT_ADDRESS } from "../config/contracts";

export const MOCK_RANDOM_ABI = [
  // Write Functions
  {
    inputs: [
      { internalType: "uint256", name: "_nextRandomResult", type: "uint256" },
    ],
    name: "setNextRandomResult",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  // Read Functions
  {
    inputs: [],
    name: "randomResult",
    outputs: [{ internalType: "uint32", name: "", type: "uint32" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "nextRandomResult",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "latestLotteryId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

