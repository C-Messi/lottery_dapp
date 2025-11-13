import { useState } from "react";
import type { Lottery } from "../types/lottery";
import { LotteryStatus } from "../types/lottery";
import { formatPoq, formatTicketNumber } from "../utils/format";
import "./BuyTickets.css";

interface BuyTicketsProps {
  lottery: Lottery;
  onBuyTickets: (numbers: number[]) => Promise<void>;
  isBuyingTickets?: boolean;
  buyTicketsError?: Error | null;
}

export const BuyTickets = ({ lottery, onBuyTickets, isBuyingTickets = false, buyTicketsError }: BuyTicketsProps) => {
  const [ticketCount, setTicketCount] = useState(1);
  const [ticketNumbers, setTicketNumbers] = useState<number[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const isOpen = lottery.status === LotteryStatus.Open;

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

    setError(null);
    try {
      await onBuyTickets(ticketNumbers);
      // Clear form on success
      setTicketNumbers([]);
      setTicketCount(1);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to buy tickets";
      setError(errorMessage);
    }
  };

  const totalCost = BigInt(ticketCount) * lottery.priceTicketInPoq;

  return (
    <div className="buy-tickets">
      <h3>Buy Tickets</h3>
      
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
          <span>{formatPoq(lottery.priceTicketInPoq)}</span>
        </div>
        <div className="summary-row">
          <span>Number of Tickets:</span>
          <span>{ticketCount}</span>
        </div>
        <div className="summary-row total">
          <span>Total Cost:</span>
          <span>{formatPoq(totalCost)}</span>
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
          Tickets can only be purchased when the lottery is Open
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

