import { useWriteContract, useWaitForTransactionReceipt, useAccount, useReadContract } from "wagmi";
import { LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI } from "../contracts/lotteryContract";
import { contractConfig } from "../config/contracts";

export const useAdmin = () => {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Inject Funds (payable - uses native token)
  const injectFunds = async (lotteryId: number, amount: bigint) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "injectFunds",
      args: [BigInt(lotteryId)],
      value: amount,
      chainId: contractConfig.chainId,
    });
  };

  // Set Operator, Treasury, and Injector Addresses
  const setOperatorAndTreasuryAndInjectorAddresses = async (
    operatorAddress: `0x${string}`,
    treasuryAddress: `0x${string}`,
    injectorAddress: `0x${string}`
  ) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "setOperatorAndTreasuryAndInjectorAddresses",
      args: [operatorAddress, treasuryAddress, injectorAddress],
      chainId: contractConfig.chainId,
    });
  };

  // Set Min and Max Ticket Price
  const setMinAndMaxTicketPrice = async (minPrice: bigint, maxPrice: bigint) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "setMinAndMaxTicketPriceInCake",
      args: [minPrice, maxPrice],
      chainId: contractConfig.chainId,
    });
  };

  // Set Max Number of Tickets Per Buy
  const setMaxNumberTicketsPerBuy = async (maxTickets: number) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "setMaxNumberTicketsPerBuy",
      args: [BigInt(maxTickets)],
      chainId: contractConfig.chainId,
    });
  };

  // Set Points Parameters
  const setPointsParam = async (
    priceTicketInPoint: bigint,
    rewardInviterPoint: bigint,
    rewardInviterNumTicket: bigint
  ) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "setPointsParam",
      args: [priceTicketInPoint, rewardInviterPoint, rewardInviterNumTicket],
      chainId: contractConfig.chainId,
    });
  };

  // Read Points Parameters
  const { data: priceTicketInPoint, refetch: refetchPriceTicketInPoint } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "priceTicketInPoint",
    chainId: contractConfig.chainId,
  });

  const { data: rewardInviterPoint, refetch: refetchRewardInviterPoint } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "rewardInviterPoint",
    chainId: contractConfig.chainId,
  });

  const { data: rewardInviterNumTicket, refetch: refetchRewardInviterNumTicket } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "rewardInviterNumTicket",
    chainId: contractConfig.chainId,
  });

  const refetchPointsParams = () => {
    refetchPriceTicketInPoint();
    refetchRewardInviterPoint();
    refetchRewardInviterNumTicket();
  };

  return {
    injectFunds,
    setOperatorAndTreasuryAndInjectorAddresses,
    setMinAndMaxTicketPrice,
    setMaxNumberTicketsPerBuy,
    setPointsParam,
    // Points parameters
    priceTicketInPoint: priceTicketInPoint != null ? priceTicketInPoint : undefined,
    rewardInviterPoint: rewardInviterPoint != null ? rewardInviterPoint : undefined,
    rewardInviterNumTicket: rewardInviterNumTicket != null ? rewardInviterNumTicket : undefined,
    refetchPointsParams,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    address,
  };
};

