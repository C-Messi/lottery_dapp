import type { Lottery } from "../types/lottery";
import { LotteryStatus } from "../types/lottery";
import { formatPoq, getStatusText, getTimeRemaining } from "../utils/format";
import "./LotteryCard.css";

interface LotteryCardProps {
  lottery: Lottery;
  lotteryId?: number;
  currentTicketId?: bigint;
}

export const LotteryCard = ({ lottery, lotteryId, currentTicketId }: LotteryCardProps) => {
  const timeRemaining = getTimeRemaining(lottery.endTime);
  const isOpen = lottery.status === LotteryStatus.Open;
  
  // Calculate total tickets: currentTicketId - firstTicketId
  // Note: Both currentTicketId and firstTicketId can be 0, so we check for null/undefined, not truthiness
  const totalTickets = currentTicketId != null && lottery.firstTicketId != null
    ? Number(currentTicketId - lottery.firstTicketId)
    : 0;

  return (
    <div className="lottery-card">
      <div className="lottery-card-header">
        <h2>Round {lotteryId || "#"}</h2>
        <span className={`status-badge status-${getStatusText(lottery.status).toLowerCase()}`}>
          {getStatusText(lottery.status)}
        </span>
      </div>

      <div className="lottery-card-content">
        <div className="prize-pool">
          <div className="prize-pool-label">Prize Pool</div>
          <div className="prize-pool-amount">{formatPoq(lottery.amountCollectedInPoq)}</div>
        </div>

        {isOpen && (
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

        {lottery.finalNumber > 0 && (
          <div className="final-number">
            <div className="final-number-label">Winning Number</div>
            <div className="final-number-value">{lottery.finalNumber.toString().padStart(7, "0")}</div>
          </div>
        )}

        <div className="lottery-info">
          <div className="info-row">
            <span>Ticket Price:</span>
            <span>{formatPoq(lottery.priceTicketInPoq)}</span>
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

