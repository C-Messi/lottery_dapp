import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI } from "../contracts/lotteryContract";
import { contractConfig } from "../config/contracts";

export const usePoints = () => {
  const { address } = useAccount();
  
  // Read point balance
  const { data: pointBalance, refetch: refetchPointBalance } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "pointBalance",
    args: address ? [address] : undefined,
    chainId: contractConfig.chainId,
    query: {
      enabled: !!address,
    },
  });

  // Read inviter
  const { data: inviter, refetch: refetchInviter } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "inviter",
    args: address ? [address] : undefined,
    chainId: contractConfig.chainId,
    query: {
      enabled: !!address,
    },
  });

  // Read priceTicketInPoint
  const { data: priceTicketInPoint, refetch: refetchPriceTicketInPoint } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "priceTicketInPoint",
    chainId: contractConfig.chainId,
  });

  // Read rewardInviterPoint
  const { data: rewardInviterPoint, refetch: refetchRewardInviterPoint } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "rewardInviterPoint",
    chainId: contractConfig.chainId,
  });

  // Read rewardInviterNumTicket
  const { data: rewardInviterNumTicket, refetch: refetchRewardInviterNumTicket } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "rewardInviterNumTicket",
    chainId: contractConfig.chainId,
  });

  // Read inviteTicketBalance
  const { data: inviteTicketBalance, refetch: refetchInviteTicketBalance } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "inviteTicketBalance",
    args: address ? [address] : undefined,
    chainId: contractConfig.chainId,
    query: {
      enabled: !!address,
    },
  });

  // Write contract for setInviter
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  const setInviter = async (inviterAddress: `0x${string}`) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "setInviter",
      args: [inviterAddress],
      chainId: contractConfig.chainId,
    });
  };

  const refetchAll = () => {
    refetchPointBalance();
    refetchInviter();
    refetchPriceTicketInPoint();
    refetchRewardInviterPoint();
    refetchRewardInviterNumTicket();
    refetchInviteTicketBalance();
  };

  // Calculate remaining tickets needed for reward
  const remainingTicketsForReward = 
    rewardInviterNumTicket !== undefined && inviteTicketBalance !== undefined
      ? (rewardInviterNumTicket > inviteTicketBalance 
          ? rewardInviterNumTicket - inviteTicketBalance 
          : BigInt(0))
      : undefined;

  return {
    pointBalance: pointBalance != null ? pointBalance : BigInt(0),
    inviter: inviter as `0x${string}` | undefined,
    priceTicketInPoint: priceTicketInPoint != null ? priceTicketInPoint : undefined,
    rewardInviterPoint: rewardInviterPoint != null ? rewardInviterPoint : undefined,
    rewardInviterNumTicket: rewardInviterNumTicket != null ? rewardInviterNumTicket : undefined,
    inviteTicketBalance: inviteTicketBalance != null ? inviteTicketBalance : BigInt(0),
    remainingTicketsForReward,
    setInviter,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    refetchAll,
  };
};

