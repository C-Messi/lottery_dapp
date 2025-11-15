import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { DRAND_RECODER_CONTRACT_ADDRESS, DRAND_RECODER_ABI } from "../contracts/drandRecoderContract";
import { drandRecoderConfig } from "../config/contracts";

export interface RandomData {
  round: bigint;
  randomness: `0x${string}`;
  randomResult: bigint;
  timestamp: bigint;
  used: boolean;
}

export const useDrandRecoder = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Read functions
  const { data: randomResult, refetch: refetchRandomResult } = useReadContract({
    address: DRAND_RECODER_CONTRACT_ADDRESS,
    abi: DRAND_RECODER_ABI,
    functionName: "randomResult",
    chainId: drandRecoderConfig.chainId,
  });

  const { data: latestLotteryId, refetch: refetchLatestLotteryId } = useReadContract({
    address: DRAND_RECODER_CONTRACT_ADDRESS,
    abi: DRAND_RECODER_ABI,
    functionName: "latestLotteryId",
    chainId: drandRecoderConfig.chainId,
  });

  const { data: latestRandomId, refetch: refetchLatestRandomId } = useReadContract({
    address: DRAND_RECODER_CONTRACT_ADDRESS,
    abi: DRAND_RECODER_ABI,
    functionName: "latestRandomId",
    chainId: drandRecoderConfig.chainId,
  });

  // Write function
  const addRandDomData = async (round: bigint, randomness: `0x${string}`) => {
    return writeContract({
      address: DRAND_RECODER_CONTRACT_ADDRESS,
      abi: DRAND_RECODER_ABI,
      functionName: "addRandDomData",
      args: [round, randomness],
      chainId: drandRecoderConfig.chainId,
    });
  };

  // Function to view random data (needs to be called with a specific randomId)
  const viewRandomData = async (randomId: bigint): Promise<RandomData | undefined> => {
    // This would need to be called via a read contract hook, but for now we'll return undefined
    // The component can use useReadContract directly if needed
    return undefined;
  };

  const refetchAll = () => {
    refetchRandomResult();
    refetchLatestLotteryId();
    refetchLatestRandomId();
  };

  return {
    // Read values
    randomResult: randomResult != null ? Number(randomResult) : undefined,
    latestLotteryId: latestLotteryId != null ? Number(latestLotteryId) : undefined,
    latestRandomId: latestRandomId != null ? Number(latestRandomId) : undefined,
    // Write function
    addRandDomData,
    // Transaction state
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    // Refetch
    refetchAll,
  };
};

