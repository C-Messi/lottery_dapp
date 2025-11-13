import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { MOCK_RANDOM_CONTRACT_ADDRESS, MOCK_RANDOM_ABI } from "../contracts/mockRandomContract";
import { mockRandomConfig } from "../config/contracts";

export const useMockRandom = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Read functions
  const { data: randomResult, refetch: refetchRandomResult } = useReadContract({
    address: MOCK_RANDOM_CONTRACT_ADDRESS,
    abi: MOCK_RANDOM_ABI,
    functionName: "randomResult",
    chainId: mockRandomConfig.chainId,
  });

  const { data: nextRandomResult, refetch: refetchNextRandomResult } = useReadContract({
    address: MOCK_RANDOM_CONTRACT_ADDRESS,
    abi: MOCK_RANDOM_ABI,
    functionName: "nextRandomResult",
    chainId: mockRandomConfig.chainId,
  });

  const { data: latestLotteryId, refetch: refetchLatestLotteryId } = useReadContract({
    address: MOCK_RANDOM_CONTRACT_ADDRESS,
    abi: MOCK_RANDOM_ABI,
    functionName: "latestLotteryId",
    chainId: mockRandomConfig.chainId,
  });

  // Write function
  const setNextRandomResult = async (nextRandomResult: bigint) => {
    return writeContract({
      address: MOCK_RANDOM_CONTRACT_ADDRESS,
      abi: MOCK_RANDOM_ABI,
      functionName: "setNextRandomResult",
      args: [nextRandomResult],
      chainId: mockRandomConfig.chainId,
    });
  };

  const refetchAll = () => {
    refetchRandomResult();
    refetchNextRandomResult();
    refetchLatestLotteryId();
  };

  return {
    // Read values
    randomResult: randomResult != null ? Number(randomResult) : undefined,
    nextRandomResult: nextRandomResult != null ? nextRandomResult : undefined,
    latestLotteryId: latestLotteryId != null ? Number(latestLotteryId) : undefined,
    // Write function
    setNextRandomResult,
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

