import { useState, useEffect } from "react";
import type { Lottery } from "../types/lottery";
import { LotteryStatus } from "../types/lottery";
import { formatPoq, formatTicketNumber, getTimeRemaining } from "../utils/format";
import "./BuyTickets.css";

interface BuyTicketsProps {
  lottery: Lottery;
  onBuyTickets: (numbers: number[], isPoint: boolean) => Promise<void>;
  isBuyingTickets?: boolean;
  buyTicketsError?: Error | null;
  pointBalance?: bigint;
  priceTicketInPoint?: bigint;
}

export const BuyTickets = ({ lottery, onBuyTickets, isBuyingTickets = false, buyTicketsError, pointBalance = BigInt(0), priceTicketInPoint }: BuyTicketsProps) => {
  const [ticketCount, setTicketCount] = useState(1);
  const [ticketNumbers, setTicketNumbers] = useState<number[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPoint, setIsPoint] = useState(false);
  
  // Update countdown timer - trigger re-render every second
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      // Force re-render to update countdown display
      setTick((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Check if lottery is open and has time remaining
  const timeRemaining = getTimeRemaining(lottery.endTime);
  const hasTimeRemaining = timeRemaining.days > 0 || timeRemaining.hours > 0 || timeRemaining.minutes > 0 || timeRemaining.seconds > 0;
  const isOpen = lottery.status === LotteryStatus.Open && hasTimeRemaining;

  const generateRandomNumber = (): number => {
    // Generate a 6-digit random number (000000-999999)
    const sixDigit = Math.floor(Math.random() * 1000000);
    // Pad to 6 digits with leading zeros
    const sixDigitStr = sixDigit.toString().padStart(6, "0");
    // Reverse the 6 digits
    const reversed = sixDigitStr.split("").reverse().join("");
    // Add 1000000 to get the final number
    return parseInt(reversed) + 1000000;
  };

  const generateRandomTickets = () => {
    setIsGenerating(true);
    const numbers: number[] = [];
    for (let i = 0; i < ticketCount; i++) {
      numbers.push(generateRandomNumber());
    }
    setTicketNumbers(numbers);
    setIsGenerating(false);
    setError(null);
  };

  const handleBuy = async () => {
    if (ticketNumbers.length !== ticketCount) {
      return;
    }

    // Check if using points and have enough points
    if (isPoint && priceTicketInPoint) {
      const requiredPoints = BigInt(ticketCount) * priceTicketInPoint;
      if (pointBalance < requiredPoints) {
        setError(`Insufficient points. You need ${requiredPoints.toString()} points but only have ${pointBalance.toString()}.`);
        return;
      }
    }

    setError(null);
    try {
      await onBuyTickets(ticketNumbers, isPoint);
      // Clear form on success
      setTicketNumbers([]);
      setTicketCount(1);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to buy tickets";
      setError(errorMessage);
    }
  };

  const totalCost = isPoint && priceTicketInPoint 
    ? BigInt(ticketCount) * priceTicketInPoint 
    : BigInt(ticketCount) * lottery.priceTicketInPoq;

  return (
    <div className="buy-tickets">
      <h3>Buy Tickets</h3>
      
      <div className="payment-method-selector" style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "10px", color: "rgba(255, 255, 255, 0.8)" }}>
          Payment Method:
        </label>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => setIsPoint(false)}
            disabled={!isOpen}
            style={{
              padding: "8px 16px",
              background: !isPoint ? "rgba(59, 130, 246, 0.3)" : "rgba(255, 255, 255, 0.05)",
              border: `1px solid ${!isPoint ? "#3b82f6" : "rgba(255, 255, 255, 0.1)"}`,
              borderRadius: "6px",
              color: "#fff",
              cursor: isOpen ? "pointer" : "not-allowed",
              opacity: isOpen ? 1 : 0.5,
            }}
          >
            POQ
          </button>
          <button
            onClick={() => setIsPoint(true)}
            disabled={!isOpen}
            style={{
              padding: "8px 16px",
              background: isPoint ? "rgba(59, 130, 246, 0.3)" : "rgba(255, 255, 255, 0.05)",
              border: `1px solid ${isPoint ? "#3b82f6" : "rgba(255, 255, 255, 0.1)"}`,
              borderRadius: "6px",
              color: "#fff",
              cursor: isOpen ? "pointer" : "not-allowed",
              opacity: isOpen ? 1 : 0.5,
            }}
          >
            Points {pointBalance > 0 && `(${pointBalance.toString()})`}
          </button>
        </div>
      </div>
      
      <div className="ticket-count-selector">
        <label>Number of Tickets</label>
        <div className="count-controls">
          <button
            onClick={() => setTicketCount(Math.max(1, ticketCount - 1))}
            disabled={ticketCount <= 1 || !isOpen}
          >
            -
          </button>
          <input
            type="number"
            min="1"
            max="100"
            value={ticketCount}
            onChange={(e) => setTicketCount(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
            disabled={!isOpen}
          />
          <button
            onClick={() => setTicketCount(Math.min(100, ticketCount + 1))}
            disabled={ticketCount >= 100 || !isOpen}
          >
            +
          </button>
        </div>
      </div>

      <div className="ticket-numbers-section">
        <div className="section-header">
          <span>Your Ticket Numbers</span>
          <button
            onClick={generateRandomTickets}
            disabled={isGenerating || !isOpen}
            className="generate-btn"
          >
            {isGenerating ? "Generating..." : "Generate Random"}
          </button>
        </div>

        {ticketNumbers.length > 0 && (
          <div className="ticket-numbers-list">
            {ticketNumbers.map((number, index) => (
              <div key={index} className="ticket-number-item">
                {formatTicketNumber(number)}
              </div>
            ))}
          </div>
        )}

        {ticketNumbers.length === 0 && (
          <div className="empty-state">
            Click "Generate Random" to create your ticket numbers
          </div>
        )}
      </div>

      <div className="purchase-summary">
        <div className="summary-row">
          <span>Ticket Price:</span>
          <span>
            {isPoint && priceTicketInPoint 
              ? `${priceTicketInPoint.toString()} Points` 
              : formatPoq(lottery.priceTicketInPoq)}
          </span>
        </div>
        <div className="summary-row">
          <span>Number of Tickets:</span>
          <span>{ticketCount}</span>
        </div>
        <div className="summary-row total">
          <span>Total Cost:</span>
          <span>
            {isPoint && priceTicketInPoint 
              ? `${totalCost.toString()} Points` 
              : formatPoq(totalCost)}
          </span>
        </div>
      </div>

      {error && (
        <div className="error-message" style={{ color: "red", marginTop: "10px" }}>
          {error}
        </div>
      )}
      {buyTicketsError && (
        <div className="error-message" style={{ color: "red", marginTop: "10px" }}>
          {buyTicketsError.message}
        </div>
      )}

      {!isOpen && (
        <div className="error-message" style={{ color: "#f59e0b", marginTop: "10px", textAlign: "center" }}>
          {lottery.status === LotteryStatus.Open && !hasTimeRemaining
            ? "The lottery time has ended. Tickets can no longer be purchased."
            : "Tickets can only be purchased when the lottery is Open"}
        </div>
      )}
      <button
        className="buy-button"
        onClick={handleBuy}
        disabled={!isOpen || ticketNumbers.length !== ticketCount || isBuyingTickets}
      >
        {isBuyingTickets ? "Processing..." : `Buy ${ticketCount} Ticket${ticketCount > 1 ? "s" : ""}`}
      </button>
    </div>
  );
};

