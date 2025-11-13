import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import { LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI } from "../contracts/lotteryContract";
import { contractConfig } from "../config/contracts";

export const useAdmin = () => {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  // Inject Funds
  const injectFunds = async (lotteryId: number, amount: bigint) => {
    return writeContract({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "injectFunds",
      args: [BigInt(lotteryId), amount],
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

  return {
    injectFunds,
    setOperatorAndTreasuryAndInjectorAddresses,
    setMinAndMaxTicketPrice,
    setMaxNumberTicketsPerBuy,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    address,
  };
};

