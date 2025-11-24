// Contract address is now imported from config
export { DRAND_RECODER_CONTRACT_ADDRESS } from "../config/contracts";

export const DRAND_RECODER_ABI = [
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
    name: "latestLotteryId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "requestTimeStamp",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

