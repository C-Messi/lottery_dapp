import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { readContract } from "@wagmi/core";
import { config } from "../main";
import { contractConfig } from "../config/contracts";
import type { Ticket } from "../types/lottery";
import { LotteryStatus } from "../types/lottery";
import { formatTicketNumber, formatPoq, calculateBracket } from "../utils/format";
import { useUserTickets } from "../hooks/useLotteryContract";
import { useLotteryInfo } from "../hooks/useLotteryContract";
import { LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI } from "../contracts/lotteryContract";
import "./MyTickets.css";

interface MyTicketsProps {
  tickets: Ticket[];
  onClaim: (lotteryId: number, ticketIds: bigint[], brackets: number[]) => void;
  currentLotteryId?: number;
  selectedLotteryId?: number;
  isClaiming?: boolean;
  claimError?: Error | null;
}

export const MyTickets = ({ tickets, onClaim, currentLotteryId, selectedLotteryId, isClaiming, claimError }: MyTicketsProps) => {
  const { t } = useTranslation();
  const [totalReward, setTotalReward] = useState<bigint | undefined>(undefined);
  const [isCalculating, setIsCalculating] = useState(false);
  
  // Use selectedLotteryId from props, fallback to currentLotteryId, then to undefined
  const effectiveLotteryId = selectedLotteryId !== undefined ? selectedLotteryId : currentLotteryId;
  
  // Get tickets for selected lottery
  const { ticketIds, numbers, statuses, isLoading: isLoadingTickets } = useUserTickets(effectiveLotteryId);
  
  // Get lottery info to get winning number
  const { lottery: selectedLottery } = useLotteryInfo(effectiveLotteryId);
  
  // Reset total reward when lottery ID changes
  useEffect(() => {
    setTotalReward(undefined);
  }, [effectiveLotteryId]);
  
  // Convert to Ticket format
  const displayTickets = useMemo(() => {
    if (effectiveLotteryId === undefined) {
      return tickets; // Use props tickets if no lottery selected
    }
    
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
  }, [effectiveLotteryId, ticketIds, numbers, statuses, tickets]);

  const unclaimedTickets = displayTickets.filter((t) => !t.claimed);
  
  // Calculate winning tickets (unclaimed tickets with bracket >= 0)
  const unclaimedWinningTickets = useMemo(() => {
    if (!selectedLottery || selectedLottery.finalNumber === 0) {
      return [];
    }
    
    const winningNumber = selectedLottery.finalNumber;
    return unclaimedTickets.filter((ticket) => {
      const bracket = calculateBracket(ticket.number, winningNumber);
      return bracket >= 0; // bracket >= 0 means winning ticket
    });
  }, [unclaimedTickets, selectedLottery]);

  const handleClaim = () => {
    if (!effectiveLotteryId || !selectedLottery || unclaimedWinningTickets.length === 0) {
      return;
    }

    const winningNumber = selectedLottery.finalNumber;
    if (winningNumber === 0) {
      // Cannot claim if lottery hasn't ended or no winning number
      return;
    }

    // Calculate bracket for each winning ticket
    const ticketsToClaim: Array<{ ticketId: bigint; bracket: number }> = [];
    for (const ticket of unclaimedWinningTickets) {
      const bracket = calculateBracket(ticket.number, winningNumber);
      if (bracket >= 0) {
        // bracket is 0-5 for 1-6 matches
        ticketsToClaim.push({ ticketId: ticket.ticketId, bracket });
      }
    }

    if (ticketsToClaim.length === 0) {
      // No winning tickets to claim
      return;
    }

    const ticketIds = ticketsToClaim.map((t) => t.ticketId);
    const brackets = ticketsToClaim.map((t) => t.bracket);
    onClaim(effectiveLotteryId, ticketIds, brackets);
  };
  
  // Get ticket status text based on lottery status and bracket
  const getTicketStatus = (ticket: Ticket): { text: string; className: string } => {
    if (ticket.claimed) {
      return { text: t("myTickets.status.claimed"), className: "claimed" };
    }
    
    // If lottery is claimable, check if ticket is winning
    if (selectedLottery && selectedLottery.status === LotteryStatus.Claimable && selectedLottery.finalNumber > 0) {
      const bracket = calculateBracket(ticket.number, selectedLottery.finalNumber);
      if (bracket < 0) {
        // No match - unlucky
        return { text: t("myTickets.status.unlucky"), className: "unlucky" };
      } else {
        // Winning ticket
        return { text: t("myTickets.status.active"), className: "active" };
      }
    }
    
    // Default: active
    return { text: t("myTickets.status.active"), className: "active" };
  };

  const handleCalculateRewards = async () => {
    if (!effectiveLotteryId || !selectedLottery || displayTickets.length === 0) {
      return;
    }

    setIsCalculating(true);
    setTotalReward(undefined);

    try {
      const winningNumber = selectedLottery.finalNumber;
      if (winningNumber === 0) {
        setTotalReward(BigInt(0));
        setIsCalculating(false);
        return;
      }

      let total = BigInt(0);

      // Calculate reward for each ticket
      for (const ticket of displayTickets) {
        const bracket = calculateBracket(ticket.number, winningNumber);
        
        if (bracket >= 0) {
          // bracket is 0-5 for 1-6 matches
          // Call viewRewardsForTicketId for each ticket
          try {
            const reward = await readContract(config, {
              address: LOTTERY_CONTRACT_ADDRESS,
              abi: LOTTERY_ABI,
              functionName: "viewRewardsForTicketId",
              args: [BigInt(effectiveLotteryId), ticket.ticketId, bracket],
              // chainId: contractConfig.chainId as 1 | 97 | 84532,
              chainId: contractConfig.chainId as 7257 | undefined,
            });

            if (reward) {
              const rewardValue = typeof reward === "bigint" ? reward : BigInt(String(reward));
              total += rewardValue;
            }
          } catch (error) {
            console.error(`Error calculating reward for ticket ${ticket.ticketId}:`, error);
          }
        }
      }

      setTotalReward(total);
    } catch (error) {
      console.error("Error calculating total rewards:", error);
      setTotalReward(BigInt(0));
    } finally {
      setIsCalculating(false);
    }
  };

  if (displayTickets.length === 0 && effectiveLotteryId === undefined) {
    return (
      <div className="my-tickets">
        <h3>{t("myTickets.title")}</h3>
        <div className="empty-tickets">
          <p>{t("myTickets.noTickets")}</p>
          <p>{t("myTickets.buyToParticipate")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-tickets">
      <div className="my-tickets-header">
        <h3>{t("myTickets.titleWithCount", { count: displayTickets.length })}</h3>
        <div className="header-buttons">
          {unclaimedWinningTickets.length > 0 && (
            <button 
              className="claim-button" 
              onClick={handleClaim}
              disabled={isClaiming || !effectiveLotteryId || !selectedLottery || selectedLottery.finalNumber === 0}
            >
              {isClaiming ? t("myTickets.claiming") : t("myTickets.claimAllWithCount", { count: unclaimedWinningTickets.length })}
            </button>
          )}
        </div>
        {claimError && (
          <div className="error-message" style={{ color: "#ef4444", marginTop: "8px", fontSize: "14px" }}>
            {t("myTickets.claimFailed", { message: claimError.message })}
          </div>
        )}
      </div>

      {effectiveLotteryId !== undefined && selectedLottery && selectedLottery.finalNumber > 0 && (
        <div className="lottery-selector-section">
          <button
            className="calculate-rewards-button"
            onClick={handleCalculateRewards}
            disabled={isCalculating || displayTickets.length === 0}
          >
            {isCalculating ? t("myTickets.calculating") : t("myTickets.calculateRewards")}
          </button>
        </div>
      )}

      {totalReward !== undefined && (
        <div className="total-rewards">
          <div className="total-rewards-label">{t("myTickets.totalRewards")}</div>
          <div className="total-rewards-amount">{formatPoq(totalReward)}</div>
        </div>
      )}

      {isLoadingTickets ? (
        <div className="empty-tickets">
          <p>{t("myTickets.loadingTickets")}</p>
        </div>
      ) : displayTickets.length === 0 ? (
        <div className="empty-tickets">
          <p>{t("myTickets.noTicketsFound")}</p>
        </div>
      ) : (
        <div className="tickets-grid">
          {displayTickets.map((ticket) => {
            const status = getTicketStatus(ticket);
            return (
              <div
                key={ticket.ticketId.toString()}
                className={`ticket-card ${ticket.claimed ? "claimed" : ""} ${status.className === "unlucky" ? "unlucky" : ""}`}
              >
                <div className="ticket-id">#{ticket.ticketId.toString()}</div>
                <div className="ticket-number">{formatTicketNumber(ticket.number)}</div>
                <div className={`ticket-status ${status.className}`}>
                  {status.text}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

