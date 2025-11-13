import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI } from "../contracts/lotteryContract";
import { contractConfig } from "../config/contracts";

export const useOperator = () => {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Start Lottery
  const startLottery = async (
    endTime: bigint,
    priceTicketInPoq: bigint,
    discountDivisor: bigint,
    rewardsBreakdown: bigint[],
    treasuryFee: bigint
  ) => {
    if (rewardsBreakdown.length !== 6) {
      throw new Error("Rewards breakdown must have 6 elements");
    }

    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "startLottery",
      args: [endTime, priceTicketInPoq, discountDivisor, rewardsBreakdown, treasuryFee],
      chainId: contractConfig.chainId,
    });
  };

  // Close Lottery
  const closeLottery = async (lotteryId: number) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "closeLottery",
      args: [BigInt(lotteryId)],
      chainId: contractConfig.chainId,
    });
  };

  // Draw Final Number and Make Claimable
  const drawFinalNumberAndMakeClaimable = async (lotteryId: number, autoInjection: boolean) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "drawFinalNumberAndMakeLotteryClaimable",
      args: [BigInt(lotteryId), autoInjection],
      chainId: contractConfig.chainId,
    });
  };

  return {
    startLottery,
    closeLottery,
    drawFinalNumberAndMakeClaimable,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    address,
  };
};

