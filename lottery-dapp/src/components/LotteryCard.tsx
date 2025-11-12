import { useState } from "react";
import type { Lottery } from "../types/lottery";
import { LotteryStatus } from "../types/lottery";
import { formatPoq, getStatusText, getTimeRemaining } from "../utils/format";
import { useLotteryInfo } from "../hooks/useLotteryContract";
import "./LotteryCard.css";

/**
 * Format final number for display: remove first digit and reverse the last 6 digits
 * @param finalNumber - The final number from contract (7 digits, 1000000-1999999)
 * @returns Formatted string for display
 */
const formatFinalNumber = (finalNumber: number): string => {
  const numberStr = finalNumber.toString().padStart(7, "0");
  // Get the last 6 digits (indices 1-6), reverse them
  const lastSix = numberStr.slice(1);
  const reversed = lastSix.split("").reverse().join("");
  return reversed;
};

interface LotteryCardProps {
  lottery: Lottery;
  lotteryId?: number;
  currentTicketId?: bigint;
  currentLotteryId?: number;
  selectedLotteryId?: number;
  onLotteryIdChange?: (lotteryId: number | undefined) => void;
}

export const LotteryCard = ({ lottery, lotteryId, currentTicketId, currentLotteryId, selectedLotteryId, onLotteryIdChange }: LotteryCardProps) => {
  const [showPastLottery, setShowPastLottery] = useState(false);
  
  // Use selectedLotteryId from props if provided, otherwise use local state
  const [localSelectedLotteryId, setLocalSelectedLotteryId] = useState<number | undefined>(undefined);
  const effectiveSelectedLotteryId = selectedLotteryId !== undefined ? selectedLotteryId : localSelectedLotteryId;
  
  // Get past lottery info if selected
  const { lottery: pastLottery } = useLotteryInfo(
    showPastLottery && effectiveSelectedLotteryId !== undefined ? effectiveSelectedLotteryId : undefined
  );
  
  // Use past lottery if showing past, otherwise use current
  const displayLottery = showPastLottery && pastLottery ? pastLottery : lottery;
  const displayLotteryId = showPastLottery && effectiveSelectedLotteryId !== undefined ? effectiveSelectedLotteryId : lotteryId;
  const isPastLottery = showPastLottery && pastLottery !== undefined;
  
  const timeRemaining = getTimeRemaining(displayLottery.endTime);
  const isOpen = displayLottery.status === LotteryStatus.Open;
  const isFinished = displayLottery.status === LotteryStatus.Close || displayLottery.status === LotteryStatus.Claimable;
  
  // Calculate total tickets:
  // - For current lottery: currentTicketId - firstTicketId
  // - For past lottery: firstTicketIdNextLottery - firstTicketId
  let totalTickets = 0;
  if (isPastLottery) {
    // For past lottery, use firstTicketIdNextLottery - firstTicketId
    if (displayLottery.firstTicketIdNextLottery != null && displayLottery.firstTicketId != null) {
      totalTickets = Number(displayLottery.firstTicketIdNextLottery - displayLottery.firstTicketId);
    }
  } else {
    // For current lottery, use currentTicketId - firstTicketId
    if (currentTicketId != null && displayLottery.firstTicketId != null) {
      totalTickets = Number(currentTicketId - displayLottery.firstTicketId);
    }
  }

  // Generate list of past lottery IDs (from 0 to currentLotteryId - 1)
  const pastLotteryIds: number[] = [];
  if (currentLotteryId !== undefined && currentLotteryId > 0) {
    for (let i = 0; i < currentLotteryId; i++) {
      pastLotteryIds.push(i);
    }
  }

  const handleTogglePastLottery = () => {
    if (!showPastLottery) {
      // When switching to past lottery, select the most recent one
      if (currentLotteryId !== undefined && currentLotteryId > 0) {
        const newLotteryId = currentLotteryId - 1;
        if (onLotteryIdChange) {
          onLotteryIdChange(newLotteryId);
        } else {
          setLocalSelectedLotteryId(newLotteryId);
        }
      }
    } else {
      // When switching back to current lottery, reset to currentLotteryId
      if (onLotteryIdChange && currentLotteryId !== undefined) {
        onLotteryIdChange(currentLotteryId);
      } else if (currentLotteryId !== undefined) {
        setLocalSelectedLotteryId(currentLotteryId);
      }
    }
    setShowPastLottery(!showPastLottery);
  };

  const handlePastLotteryChange = (lotteryId: number) => {
    if (onLotteryIdChange) {
      onLotteryIdChange(lotteryId);
    } else {
      setLocalSelectedLotteryId(lotteryId);
    }
  };

  return (
    <div className="lottery-card">
      <div className="lottery-card-header">
        <h2>Round {displayLotteryId || "#"}</h2>
        <div className="header-actions">
          <button
            className="toggle-past-button"
            onClick={handleTogglePastLottery}
            title={showPastLottery ? "Show current lottery" : "Show past lotteries"}
          >
            {showPastLottery ? "← Current" : "Past →"}
          </button>
          <span className={`status-badge status-${getStatusText(displayLottery.status).toLowerCase()}`}>
            {getStatusText(displayLottery.status)}
          </span>
        </div>
      </div>

      {showPastLottery && pastLotteryIds.length > 0 && (
        <div className="past-lottery-selector">
          <label>Select Past Lottery:</label>
          <select
            value={effectiveSelectedLotteryId ?? ""}
            onChange={(e) => handlePastLotteryChange(Number(e.target.value))}
            className="lottery-select"
          >
            <option value="">Select...</option>
            {pastLotteryIds.map((id) => (
              <option key={id} value={id}>
                Round {id}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="lottery-card-content">
        <div className="prize-pool">
          <div className="prize-pool-label">Prize Pool</div>
          <div className="prize-pool-amount">{formatPoq(displayLottery.amountCollectedInPoq)}</div>
        </div>

        {isOpen && !isPastLottery && (
          <div className="countdown">
            <div className="countdown-label">Time Remaining</div>
            <div className="countdown-timer">
              <div className="countdown-item">
                <span className="countdown-value">{timeRemaining.days}</span>
                <span className="countdown-unit">Days</span>
              </div>
              <div className="countdown-separator">:</div>
              <div className="countdown-item">
                <span className="countdown-value">{timeRemaining.hours}</span>
                <span className="countdown-unit">Hours</span>
              </div>
              <div className="countdown-separator">:</div>
              <div className="countdown-item">
                <span className="countdown-value">{timeRemaining.minutes}</span>
                <span className="countdown-unit">Minutes</span>
              </div>
              <div className="countdown-separator">:</div>
              <div className="countdown-item">
                <span className="countdown-value">{timeRemaining.seconds}</span>
                <span className="countdown-unit">Seconds</span>
              </div>
            </div>
          </div>
        )}

        <div className="final-number">
          <div className="final-number-label">Winning Number</div>
          <div className="final-number-value">
            {!isPastLottery && !isFinished
              ? "??????"
              : displayLottery.finalNumber !== undefined && displayLottery.finalNumber !== null
              ? formatFinalNumber(displayLottery.finalNumber)
              : "??????"}
          </div>
        </div>

        <div className="lottery-info">
          <div className="info-row">
            <span>Ticket Price:</span>
            <span>{formatPoq(displayLottery.priceTicketInPoq)}</span>
          </div>
          <div className="info-row">
            <span>Total Tickets:</span>
            <span>{totalTickets.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

