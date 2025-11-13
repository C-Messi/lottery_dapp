import { useReadContract, useAccount } from "wagmi";
import { LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI } from "../contracts/lotteryContract";
import { contractConfig } from "../config/contracts";
import type { Lottery } from "../types/lottery";
import { LotteryStatus } from "../types/lottery";

// Convert contract Lottery struct to our Lottery type
const convertLotteryFromContract = (contractData: any): Lottery => {
  // Handle both tuple and object formats from Wagmi
  const getValue = (data: any, indexOrKey: number | string): any => {
    if (Array.isArray(data)) {
      return data[typeof indexOrKey === "number" ? indexOrKey : parseInt(indexOrKey)];
    }
    return data[indexOrKey];
  };

  const status = getValue(contractData, "status") ?? getValue(contractData, 0);
  const startTime = getValue(contractData, "startTime") ?? getValue(contractData, 1);
  const endTime = getValue(contractData, "endTime") ?? getValue(contractData, 2);
  const priceTicketInPoq = getValue(contractData, "priceTicketInPoq") ?? getValue(contractData, 3);
  const discountDivisor = getValue(contractData, "discountDivisor") ?? getValue(contractData, 4);
  const rewardsBreakdown = getValue(contractData, "rewardsBreakdown") ?? getValue(contractData, 5);
  const treasuryFee = getValue(contractData, "treasuryFee") ?? getValue(contractData, 6);
  const poqPerBracket = getValue(contractData, "PoqPerBracket") ?? getValue(contractData, 7);
  const countWinnersPerBracket = getValue(contractData, "countWinnersPerBracket") ?? getValue(contractData, 8);
  const firstTicketId = getValue(contractData, "firstTicketId") ?? getValue(contractData, 9);
  const firstTicketIdNextLottery = getValue(contractData, "firstTicketIdNextLottery") ?? getValue(contractData, 10);
  const amountCollectedInPoq = getValue(contractData, "amountCollectedInPoq") ?? getValue(contractData, 11);
  const finalNumber = getValue(contractData, "finalNumber") ?? getValue(contractData, 12);

  return {
    status: Number(status) as LotteryStatus,
    startTime: typeof startTime === "bigint" ? startTime : BigInt(startTime.toString()),
    endTime: typeof endTime === "bigint" ? endTime : BigInt(endTime.toString()),
    priceTicketInPoq: typeof priceTicketInPoq === "bigint" ? priceTicketInPoq : BigInt(priceTicketInPoq.toString()),
    discountDivisor: typeof discountDivisor === "bigint" ? discountDivisor : BigInt(discountDivisor.toString()),
    rewardsBreakdown: Array.isArray(rewardsBreakdown) ? rewardsBreakdown.map((r: any) => typeof r === "bigint" ? r : BigInt(r.toString())) : [],
    treasuryFee: typeof treasuryFee === "bigint" ? treasuryFee : BigInt(treasuryFee.toString()),
    poqPerBracket: Array.isArray(poqPerBracket) ? poqPerBracket.map((p: any) => typeof p === "bigint" ? p : BigInt(p.toString())) : [],
    countWinnersPerBracket: Array.isArray(countWinnersPerBracket) ? countWinnersPerBracket.map((c: any) => typeof c === "bigint" ? c : BigInt(c.toString())) : [],
    firstTicketId: typeof firstTicketId === "bigint" ? firstTicketId : BigInt(firstTicketId.toString()),
    firstTicketIdNextLottery: typeof firstTicketIdNextLottery === "bigint" ? firstTicketIdNextLottery : BigInt(firstTicketIdNextLottery.toString()),
    amountCollectedInPoq: typeof amountCollectedInPoq === "bigint" ? amountCollectedInPoq : BigInt(amountCollectedInPoq.toString()),
    finalNumber: typeof finalNumber === "number" ? finalNumber : Number(finalNumber),
  };
};

// Hook to get current lottery ID
export const useCurrentLotteryId = () => {
  const { data, isLoading, error, refetch } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "viewCurrentLotteryId",
    chainId: contractConfig.chainId,
  });

  return {
    currentLotteryId: data != null ? Number(data) : undefined,
    isLoading,
    error,
    refetch,
  };
};

// Hook to get lottery information
export const useLotteryInfo = (lotteryId: number | undefined) => {
  const { data, isLoading, error, refetch } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "viewLottery",
    args: lotteryId !== undefined ? [BigInt(lotteryId)] : undefined,
    chainId: contractConfig.chainId,
    query: {
      enabled: lotteryId !== undefined,
    },
  });

  return {
    lottery: data ? convertLotteryFromContract(data) : undefined,
    isLoading,
    error,
    refetch,
  };
};

// Hook to get current ticket ID
export const useCurrentTicketId = () => {
  const { data, isLoading, error, refetch } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "currentTicketId",
    chainId: contractConfig.chainId,
  });

  return {
    currentTicketId: data != null ? (typeof data === "bigint" ? data : BigInt(String(data))) : undefined,
    isLoading,
    error,
    refetch,
  };
};

// Hook to get user tickets for a lottery
export const useUserTickets = (lotteryId: number | undefined, cursor: bigint = BigInt(0), size: bigint = BigInt(100)) => {
  const { address } = useAccount();

  const { data, isLoading, error, refetch } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "viewUserInfoForLotteryId",
    args: address && lotteryId !== undefined ? [address, BigInt(lotteryId), cursor, size] : undefined,
    chainId: contractConfig.chainId,
    query: {
      enabled: !!address && lotteryId !== undefined,
    },
  });

  return {
    ticketIds: (data?.[0] as readonly bigint[] | undefined) || ([] as bigint[]),
    numbers: (data?.[1] as readonly number[] | undefined) || ([] as number[]),
    statuses: (data?.[2] as readonly boolean[] | undefined) || ([] as boolean[]),
    nextCursor: data?.[3],
    isLoading,
    error,
    refetch,
  };
};

// Hook to get rewards for a ticket
export const useTicketReward = (
  lotteryId: number | undefined,
  ticketId: bigint | undefined,
  bracket: number | undefined
) => {
  const { data, isLoading, error, refetch } = useReadContract({
    address: LOTTERY_CONTRACT_ADDRESS,
    abi: LOTTERY_ABI,
    functionName: "viewRewardsForTicketId",
    args:
      lotteryId !== undefined && ticketId !== undefined && bracket !== undefined
        ? [BigInt(lotteryId), ticketId, bracket]
        : undefined,
    chainId: contractConfig.chainId,
    query: {
      enabled: lotteryId !== undefined && ticketId !== undefined && bracket !== undefined,
    },
  });

  return {
    reward: data != null ? (typeof data === "bigint" ? data : BigInt(String(data))) : undefined,
    isLoading,
    error,
    refetch,
  };
};

