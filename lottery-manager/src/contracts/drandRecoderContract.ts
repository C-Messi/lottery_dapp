// Contract address is now imported from config
export { DRAND_RECODER_CONTRACT_ADDRESS } from "../config/contracts";

export const DRAND_RECODER_ABI = [
  // Write Functions
  {
    inputs: [
      { internalType: "uint256", name: "_round", type: "uint256" },
      { internalType: "bytes32", name: "_randomness", type: "bytes32" },
    ],
    name: "addRandDomData",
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
    name: "latestLotteryId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "latestRandomId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_randomId", type: "uint256" }],
    name: "viewRandomData",
    outputs: [
      {
        components: [
          { internalType: "uint256", name: "round", type: "uint256" },
          { internalType: "bytes32", name: "randomness", type: "bytes32" },
          { internalType: "uint256", name: "randomResult", type: "uint256" },
          { internalType: "uint256", name: "timestamp", type: "uint256" },
          { internalType: "bool", name: "used", type: "bool" },
        ],
        internalType: "struct DrandRecoder.RandomData",
        name: "",
        type: "tuple",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
] as const;

