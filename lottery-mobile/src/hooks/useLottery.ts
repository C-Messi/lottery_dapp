import { useState, useEffect, useMemo } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { mockCurrentLottery } from "../data/mockData";
import { useCurrentLotteryId, useLotteryInfo, useUserTickets, useCurrentTicketId } from "./useLotteryContract";
import { LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI } from "../contracts/lotteryContract";
import { contractConfig } from "../config/contracts";
import { useERC20Allowance, useERC20Approve } from "./useERC20";

export const useLottery = () => {
  // Get current lottery ID from contract
  const { currentLotteryId, isLoading: isLoadingLotteryId, refetch: refetchLotteryId } = useCurrentLotteryId();
  
  // Get current lottery info from contract
  const { lottery: contractLottery, isLoading: isLoadingLottery, refetch: refetchLottery } = useLotteryInfo(currentLotteryId);
  
  // Get current ticket ID from contract
  const { currentTicketId, isLoading: isLoadingCurrentTicketId, refetch: refetchCurrentTicketId } = useCurrentTicketId();
  
  // Get user tickets from contract
  const { ticketIds, numbers, statuses, isLoading: isLoadingTickets, refetch: refetchTickets } = useUserTickets(currentLotteryId);

  // Use contract data if available, otherwise fallback to mock
  const currentLottery = contractLottery || mockCurrentLottery;
  const isLoading = isLoadingLotteryId || isLoadingLottery || isLoadingTickets || isLoadingCurrentTicketId;

  // Check ERC20 allowance for lottery contract
  const { allowance, refetch: refetchAllowance } = useERC20Allowance(LOTTERY_CONTRACT_ADDRESS);
  
  // Approve hook
  const { approve: approveERC20, isPending: isApproving, hash: approveHash } = useERC20Approve();
  const { isLoading: isConfirmingApprove, isSuccess: isApproveConfirmed } = useWaitForTransactionReceipt({
    hash: approveHash,
  });
  
  // Write contract for buying tickets
  const { writeContract: writeBuyTickets, data: buyTicketsHash, isPending: isBuyingTickets, error: buyTicketsError } = useWriteContract();
  const { isLoading: isConfirmingBuy, isSuccess: isBuyConfirmed } = useWaitForTransactionReceipt({
    hash: buyTicketsHash,
  });

  // Write contract for claiming tickets
  const { writeContract: writeClaimTickets, data: claimTicketsHash, isPending: isClaimingTickets, error: claimTicketsError } = useWriteContract();
  const { isLoading: isConfirmingClaim, isSuccess: isClaimConfirmed } = useWaitForTransactionReceipt({
    hash: claimTicketsHash,
  });

  // Convert user tickets from contract to Ticket format
  const myTickets = useMemo(() => {
    if (!ticketIds || !numbers || !statuses || ticketIds.length === 0) {
      return [];
    }
    
    return ticketIds.map((ticketId, index) => {
      const ticketIdValue = typeof ticketId === "bigint" ? ticketId : BigInt(String(ticketId));
      const numberValue = typeof numbers[index] === "number" ? numbers[index] : Number(numbers[index]);
      return {
        ticketId: ticketIdValue,
        number: numberValue,
        claimed: statuses[index] || false,
      };
    });
  }, [ticketIds, numbers, statuses]);

  // Update countdown timer - trigger re-render every second
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      // Force re-render to update countdown display
      setTick((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Refetch allowance when approval is confirmed
  useEffect(() => {
    if (isApproveConfirmed) {
      refetchAllowance();
    }
  }, [isApproveConfirmed, refetchAllowance]);

  // Refetch tickets when buy is confirmed
  useEffect(() => {
    if (isBuyConfirmed) {
      refetchTickets();
      refetchLottery();
      refetchCurrentTicketId();
    }
  }, [isBuyConfirmed, refetchTickets, refetchLottery, refetchCurrentTicketId]);

  // Refetch tickets when claim is confirmed
  useEffect(() => {
    if (isClaimConfirmed) {
      refetchTickets();
      refetchLottery();
    }
  }, [isClaimConfirmed, refetchTickets, refetchLottery]);

  const buyTickets = async (numbers: number[], isPoint: boolean = false) => {
    if (!currentLotteryId || numbers.length === 0) {
      throw new Error("Invalid lottery ID or ticket numbers");
    }

    // If using points, no need to check allowance
    if (!isPoint) {
      // Calculate total cost
      const totalCost = BigInt(numbers.length) * currentLottery.priceTicketInPoq;

      // Check if allowance is sufficient
      if (allowance < totalCost) {
        // Approve the exact amount needed for this purchase
        const approveAmount = totalCost;
        approveERC20(LOTTERY_CONTRACT_ADDRESS, approveAmount);
        
        // Wait for approval transaction to be confirmed
        // Poll for allowance to be updated
        const maxWaitTime = 60000; // 60 seconds
        const pollInterval = 1000; // 1 second
        let elapsed = 0;
        let approvalSuccess = false;
        
        while (elapsed < maxWaitTime) {
          await new Promise((resolve) => setTimeout(resolve, pollInterval));
          elapsed += pollInterval;
          
          // Refetch allowance to check if approval went through
          const result = await refetchAllowance();
          const updatedAllowance = result.data || BigInt(0);
          
          if (updatedAllowance >= totalCost) {
            approvalSuccess = true;
            break; // Approval successful
          }
        }
        
        if (!approvalSuccess) {
          throw new Error("Approval transaction timeout or failed");
        }
      }
    }

    // Convert numbers to uint32 array
    const ticketNumbers = numbers.map((n) => Number(n));

    // Call buyTickets on the contract with isPoint parameter
    writeBuyTickets({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "buyTickets",
      args: [BigInt(currentLotteryId), ticketNumbers, isPoint],
      chainId: contractConfig.chainId,
    });
  };

  const claimTickets = async (lotteryId: number, ticketIds: bigint[], brackets: number[]) => {
    if (!lotteryId || ticketIds.length === 0 || brackets.length === 0) {
      throw new Error("Invalid claim parameters");
    }

    if (ticketIds.length !== brackets.length) {
      throw new Error("Ticket IDs and brackets arrays must have the same length");
    }

    // Convert brackets to uint32 array
    const bracketArray = brackets.map((b) => Number(b));

    // Call claimTickets on the contract
    writeClaimTickets({
      address: LOTTERY_CONTRACT_ADDRESS,
      abi: LOTTERY_ABI,
      functionName: "claimTickets",
      args: [BigInt(lotteryId), ticketIds, bracketArray],
      chainId: contractConfig.chainId,
    });
  };

  return {
    currentLottery,
    myTickets,
    isLoading,
    buyTickets,
    claimTickets,
    currentLotteryId,
    currentTicketId,
    isBuyingTickets: isBuyingTickets || isConfirmingBuy || isApproving || isConfirmingApprove,
    isBuyConfirmed,
    buyTicketsError,
    isClaimingTickets: isClaimingTickets || isConfirmingClaim,
    claimTicketsError,
    refetch: () => {
      refetchLotteryId();
      refetchLottery();
      refetchTickets();
      refetchAllowance();
      refetchCurrentTicketId();
    },
  };
};

