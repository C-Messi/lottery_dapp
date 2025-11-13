import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CHAINLINK_RANDOM_CONTRACT_ADDRESS, CHAINLINK_RANDOM_ABI } from "../contracts/chainlinkRandomContract";
import { chainlinkRandomConfig, LINK_CONTRACT_ADDRESS } from "../config/contracts";
import { ERC20_ABI } from "../contracts/erc20Contract";

export const useChainlinkRandom = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Read functions
  const { data: keyHash, refetch: refetchKeyHash } = useReadContract({
    address: CHAINLINK_RANDOM_CONTRACT_ADDRESS,
    abi: CHAINLINK_RANDOM_ABI,
    functionName: "keyHash",
    chainId: chainlinkRandomConfig.chainId,
  });

  const { data: latestRequestId, refetch: refetchLatestRequestId } = useReadContract({
    address: CHAINLINK_RANDOM_CONTRACT_ADDRESS,
    abi: CHAINLINK_RANDOM_ABI,
    functionName: "latestRequestId",
    chainId: chainlinkRandomConfig.chainId,
  });

  const { data: randomResult, refetch: refetchRandomResult } = useReadContract({
    address: CHAINLINK_RANDOM_CONTRACT_ADDRESS,
    abi: CHAINLINK_RANDOM_ABI,
    functionName: "randomResult",
    chainId: chainlinkRandomConfig.chainId,
  });

  const { data: fee, refetch: refetchFee } = useReadContract({
    address: CHAINLINK_RANDOM_CONTRACT_ADDRESS,
    abi: CHAINLINK_RANDOM_ABI,
    functionName: "fee",
    chainId: chainlinkRandomConfig.chainId,
  });

  const { data: latestLotteryId, refetch: refetchLatestLotteryId } = useReadContract({
    address: CHAINLINK_RANDOM_CONTRACT_ADDRESS,
    abi: CHAINLINK_RANDOM_ABI,
    functionName: "latestLotteryId",
    chainId: chainlinkRandomConfig.chainId,
  });

  // Read LINK token balance of the Chainlink Random contract
  const { data: linkBalance, refetch: refetchLinkBalance } = useReadContract({
    address: LINK_CONTRACT_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: [CHAINLINK_RANDOM_CONTRACT_ADDRESS],
    chainId: chainlinkRandomConfig.chainId,
  });

  // Read LINK token decimals
  const { data: linkDecimals } = useReadContract({
    address: LINK_CONTRACT_ADDRESS,
    abi: ERC20_ABI,
    functionName: "decimals",
    chainId: chainlinkRandomConfig.chainId,
  });

  // Write functions
  const setFee = async (fee: bigint) => {
    return writeContract({
      address: CHAINLINK_RANDOM_CONTRACT_ADDRESS,
      abi: CHAINLINK_RANDOM_ABI,
      functionName: "setFee",
      args: [fee],
      chainId: chainlinkRandomConfig.chainId,
    });
  };

  const setKeyHash = async (keyHash: `0x${string}`) => {
    return writeContract({
      address: CHAINLINK_RANDOM_CONTRACT_ADDRESS,
      abi: CHAINLINK_RANDOM_ABI,
      functionName: "setKeyHash",
      args: [keyHash],
      chainId: chainlinkRandomConfig.chainId,
    });
  };

  const withdrawTokens = async (tokenAddress: `0x${string}`, tokenAmount: bigint) => {
    return writeContract({
      address: CHAINLINK_RANDOM_CONTRACT_ADDRESS,
      abi: CHAINLINK_RANDOM_ABI,
      functionName: "withdrawTokens",
      args: [tokenAddress, tokenAmount],
      chainId: chainlinkRandomConfig.chainId,
    });
  };

  const refetchAll = () => {
    refetchKeyHash();
    refetchLatestRequestId();
    refetchRandomResult();
    refetchFee();
    refetchLatestLotteryId();
    refetchLinkBalance();
  };

  return {
    // Read values
    keyHash: keyHash as `0x${string}` | undefined,
    latestRequestId: latestRequestId as `0x${string}` | undefined,
    randomResult: randomResult != null ? Number(randomResult) : undefined,
    fee: fee != null ? fee : undefined,
    latestLotteryId: latestLotteryId != null ? Number(latestLotteryId) : undefined,
    linkBalance: linkBalance != null ? linkBalance : undefined,
    linkDecimals: linkDecimals != null ? Number(linkDecimals) : 18,
    // Write functions
    setFee,
    setKeyHash,
    withdrawTokens,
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

