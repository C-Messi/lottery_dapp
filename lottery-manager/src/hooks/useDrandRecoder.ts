import { useReadContract } from "wagmi";
import { DRAND_RECODER_CONTRACT_ADDRESS, DRAND_RECODER_ABI } from "../contracts/drandRecoderContract";
import { drandRecoderConfig } from "../config/contracts";

export const useDrandRecoder = () => {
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

  const { data: requestTimeStamp, refetch: refetchRequestTimeStamp } = useReadContract({
    address: DRAND_RECODER_CONTRACT_ADDRESS,
    abi: DRAND_RECODER_ABI,
    functionName: "requestTimeStamp",
    chainId: drandRecoderConfig.chainId,
  });

  const refetchAll = () => {
    refetchRandomResult();
    refetchLatestLotteryId();
    refetchRequestTimeStamp();
  };

  return {
    // Read values
    randomResult: randomResult != null ? Number(randomResult) : undefined,
    latestLotteryId: latestLotteryId != null ? Number(latestLotteryId) : undefined,
    requestTimeStamp: requestTimeStamp != null ? Number(requestTimeStamp) : undefined,
    // Refetch
    refetchAll,
  };
};

