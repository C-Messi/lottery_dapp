/**
 * Contract Configuration
 * 
 * This file contains all contract addresses and chain configurations.
 * Update these values when deploying to different chains or using different contracts.
 * 
 * To change the chain:
 * 1. Update TARGET_CHAIN_ID below
 * 2. Import the corresponding chain from wagmi/chains in main.tsx
 * 3. Add the chain to the chains array in main.tsx
 */

// ============================================
// Chain Configuration
// ============================================
// Update this to use a different chain
// You can import from wagmi/chains or define a custom chain
// Common chain IDs:
// - Base Sepolia: 84532
// - Base Mainnet: 8453
// - BSC Testnet: 97
// - BSC Mainnet: 56
// - Ethereum Mainnet: 1
// - Ethereum Sepolia: 11155111
// - Monad Testnet: 10143
// - PopChain: 7257
// export const TARGET_CHAIN_ID = 84532; // Base Sepolia
// export const TARGET_CHAIN_ID = 97; // BSC Testnet
// export const TARGET_CHAIN_ID = 10143; // Monad Testnet
export const TARGET_CHAIN_ID = 7257; // PopChain

// ============================================
// Contract Addresses
// ============================================

/**
 * Lottery Contract Address
 * Update this when deploying to a different chain or using a different lottery contract
 */
// export const LOTTERY_CONTRACT_ADDRESS = "0xD972D7Fbe517fDb4cd0f8acb356E8AA88360D76b" as const; // Base Sepolia
// export const LOTTERY_CONTRACT_ADDRESS = "0xdedfbb63fed90fd557d85f86335d2bc3c33c4ae8" as const; // BSC Testnet
// export const LOTTERY_CONTRACT_ADDRESS = "0xB84D9DC276651AD43385D4981bf11fAc1E1e1729" as const; // Monad Testnet
export const LOTTERY_CONTRACT_ADDRESS = "0x03514F1D095491B5dF98eaf00aF4dC225F379185" as const; // PopChain - Update with actual address

// ============================================
// Random Generator Contract Addresses
// ============================================

/**
 * Drand Recoder Contract Address
 * Update this when deploying to a different address
 */
// export const DRAND_RECODER_CONTRACT_ADDRESS = "0x7C3e121274CD95701f5008682E3Ab0BfC9A66FC7" as const; // Base Sepolia
// export const DRAND_RECODER_CHAIN_ID = 84532; // Base Sepolia
// export const DRAND_RECODER_CONTRACT_ADDRESS = "0x7C3e121274CD95701f5008682E3Ab0BfC9A66FC7" as const; // Monad Testnet
// export const DRAND_RECODER_CHAIN_ID = 10143; // Monad Testnet
export const DRAND_RECODER_CONTRACT_ADDRESS = "0x6C12C9328688E08F7bc127eB7e7993C97D239f65" as const; // popchain
export const DRAND_RECODER_CHAIN_ID = 7257; // popchain

/**
 * Chainlink Random Generator Contract Address (BSC Testnet)
 * Update this when deploying to a different address
 */
export const CHAINLINK_RANDOM_CONTRACT_ADDRESS = "0xa5934ac93475247c1f5d787cc7521e887fe0686d" as const; // BSC Testnet - Update with actual address
export const CHAINLINK_RANDOM_CHAIN_ID = 97; // BSC Testnet

/**
 * LINK Token Contract Address (BSC Testnet)
 * Update this when using a different LINK token address
 */
export const LINK_CONTRACT_ADDRESS = "0x84b9B910527Ad5C03A9Ca831909E21e236EA7b06" as const; // BSC Testnet - LINK Token

// ============================================
// Configuration Object
// ============================================
export interface ContractConfig {
  chainId: number;
  lotteryAddress: `0x${string}`;
}

export interface RandomConfig {
  chainId: number;
  contractAddress: `0x${string}`;
}

export const contractConfig: ContractConfig = {
  chainId: TARGET_CHAIN_ID,
  lotteryAddress: LOTTERY_CONTRACT_ADDRESS as `0x${string}`,
};

export const drandRecoderConfig: RandomConfig = {
  chainId: DRAND_RECODER_CHAIN_ID,
  contractAddress: DRAND_RECODER_CONTRACT_ADDRESS as `0x${string}`,
};

export const chainlinkRandomConfig: RandomConfig = {
  chainId: CHAINLINK_RANDOM_CHAIN_ID,
  contractAddress: CHAINLINK_RANDOM_CONTRACT_ADDRESS as `0x${string}`,
};

