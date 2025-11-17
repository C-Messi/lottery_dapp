import { useState, useEffect } from "react";
import { useOperator } from "../hooks/useOperator";
import { useCurrentLotteryId, useLotteryInfo, usePendingInjectionNextLottery, useCurrentTicketId } from "../hooks/useLotteryContract";
import { useERC20Balance } from "../hooks/useERC20";
import { LotteryStatus } from "../types/lottery";
import { formatPoq, formatDate, getStatusText } from "../utils/format";
import "./OperatorPanel.css";

export const OperatorPanel = () => {
  const {
    startLottery,
    closeLottery,
    drawFinalNumberAndMakeClaimable,
    isPending,
    isConfirming,
    isConfirmed,
    error,
  } = useOperator();

  const { currentLotteryId, refetch: refetchLotteryId } = useCurrentLotteryId();
  const { lottery: currentLottery, refetch: refetchLottery } = useLotteryInfo(currentLotteryId);
  const { decimals } = useERC20Balance();
  const { pendingInjectionNextLottery, isLoading: isLoadingPendingInjection } = usePendingInjectionNextLottery();
  const { currentTicketId, isLoading: isLoadingCurrentTicketId } = useCurrentTicketId();

  const [endTime, setEndTime] = useState("");
  const [priceTicket, setPriceTicket] = useState("");
  const [discountDivisor, setDiscountDivisor] = useState("500");
  const [rewardsBreakdown, setRewardsBreakdown] = useState(["2.5", "3.75", "6.25", "12.5", "25", "50"]);
  const [treasuryFee, setTreasuryFee] = useState("10");
  const [lotteryId, setLotteryId] = useState("");
  const [autoInjection, setAutoInjection] = useState(false);

  // Get lottery info for the specified lotteryId (for close/draw operations)
  const targetLotteryId = lotteryId ? Number(lotteryId) : undefined;
  const { lottery: targetLottery } = useLotteryInfo(targetLotteryId);

  // Determine which lottery to check status for
  const lotteryToCheck = targetLotteryId === currentLotteryId ? currentLottery : targetLottery;

  useEffect(() => {
    if (currentLotteryId !== undefined) {
      setLotteryId(currentLotteryId.toString());
    }
  }, [currentLotteryId]);

  const handleStartLottery = async () => {
    if (!endTime || !priceTicket || !discountDivisor || !treasuryFee) return;
    
    // Convert date string to Unix timestamp (seconds)
    const endTimestamp = BigInt(Math.floor(new Date(endTime).getTime() / 1000));
    
    // Convert ticket price: user input * 10^decimals
    const priceValue = parseFloat(priceTicket);
    if (isNaN(priceValue)) return;
    const multiplier = BigInt(10 ** decimals);
    const price = BigInt(Math.floor(priceValue * Number(multiplier)));
    
    // Convert discount divisor: user input as number
    const discountValue = parseFloat(discountDivisor);
    if (isNaN(discountValue)) return;
    const discount = BigInt(Math.floor(discountValue));
    
    // Convert rewards breakdown: user input percentage * 100 (e.g., 20% -> 2000 basis points)
    // Ensure all values are bigint, not strings
    const breakdown: bigint[] = rewardsBreakdown.map((r) => {
      const percentage = parseFloat(r);
      if (isNaN(percentage)) return BigInt(0);
      const basisPoints = Math.floor(percentage * 100);
      return BigInt(basisPoints); // Convert percentage to basis points
    });
    
    // Convert treasury fee: user input percentage * 100 (e.g., 20% -> 2000 basis points)
    const feePercentage = parseFloat(treasuryFee);
    if (isNaN(feePercentage)) return;
    const fee = BigInt(Math.floor(feePercentage * 100)); // Convert percentage to basis points

    await startLottery(endTimestamp, price, discount, breakdown, fee);
    setEndTime("");
    setPriceTicket("");
    setDiscountDivisor("500");
    setTreasuryFee("10");
    setRewardsBreakdown(["2.5", "3.75", "6.25", "12.5", "25", "50"]);
    setTimeout(() => {
      refetchLotteryId();
      refetchLottery();
    }, 2000);
  };

  const handleCloseLottery = async () => {
    if (!lotteryId) return;
    await closeLottery(Number(lotteryId));
    setTimeout(() => {
      refetchLotteryId();
      refetchLottery();
    }, 2000);
  };

  const handleDrawFinalNumber = async () => {
    if (!lotteryId) return;
    await drawFinalNumberAndMakeClaimable(Number(lotteryId), autoInjection);
    setTimeout(() => {
      refetchLotteryId();
      refetchLottery();
    }, 2000);
  };

  // Constants from OperatorInterface.md
  const CONSTANTS = {
    MIN_DISCOUNT_DIVISOR: 300,
    MIN_LENGTH_LOTTERY: 4 * 60 * 60 - 5 * 60, // 4 hours - 5 minutes = 14100 seconds
    MAX_LENGTH_LOTTERY: 4 * 24 * 60 * 60 + 5 * 60, // 4 days + 5 minutes = 345900 seconds
    MAX_TREASURY_FEE: 3000, // 30%
  };

  // Index values from OperatorInterface.md
  const INDEX_VALUES = {
    maxNumberTicketsPerBuyOrClaim: 100,
    maxPriceTicketInCake: BigInt(50) * BigInt(10 ** 18), // 50 ether
    minPriceTicketInCake: BigInt(5) * BigInt(10 ** 15), // 0.005 ether = 5 * 10^15
  };

  return (
    <div className="operator-panel">
      <h2>Operator Functions</h2>

      <div className="constants-section">
        <h3>Contract Constants & Index Values</h3>
        <div className="constants-grid">
          <div className="constant-item">
            <div className="constant-label">MIN_DISCOUNT_DIVISOR</div>
            <div className="constant-value">{CONSTANTS.MIN_DISCOUNT_DIVISOR}</div>
          </div>
          <div className="constant-item">
            <div className="constant-label">MIN_LENGTH_LOTTERY</div>
            <div className="constant-value">{CONSTANTS.MIN_LENGTH_LOTTERY} seconds ({CONSTANTS.MIN_LENGTH_LOTTERY / 3600} hours)</div>
          </div>
          <div className="constant-item">
            <div className="constant-label">MAX_LENGTH_LOTTERY</div>
            <div className="constant-value">{CONSTANTS.MAX_LENGTH_LOTTERY} seconds ({CONSTANTS.MAX_LENGTH_LOTTERY / 86400} days)</div>
          </div>
          <div className="constant-item">
            <div className="constant-label">MAX_TREASURY_FEE</div>
            <div className="constant-value">{CONSTANTS.MAX_TREASURY_FEE} ({CONSTANTS.MAX_TREASURY_FEE / 100}%)</div>
          </div>
          <div className="constant-item">
            <div className="constant-label">maxNumberTicketsPerBuyOrClaim</div>
            <div className="constant-value">{INDEX_VALUES.maxNumberTicketsPerBuyOrClaim}</div>
          </div>
          <div className="constant-item">
            <div className="constant-label">maxPriceTicketInCake</div>
            <div className="constant-value">{formatPoq(INDEX_VALUES.maxPriceTicketInCake)} POQ (50 ether)</div>
          </div>
          <div className="constant-item">
            <div className="constant-label">minPriceTicketInCake</div>
            <div className="constant-value">{formatPoq(INDEX_VALUES.minPriceTicketInCake)} POQ (0.005 ether)</div>
          </div>
          <div className="constant-item">
            <div className="constant-label">pendingInjectionNextLottery</div>
            <div className="constant-value">
              {isLoadingPendingInjection ? (
                "Loading..."
              ) : pendingInjectionNextLottery !== undefined ? (
                formatPoq(pendingInjectionNextLottery) + " POQ"
              ) : (
                "N/A"
              )}
            </div>
          </div>
          <div className="constant-item">
            <div className="constant-label">currentTicketId</div>
            <div className="constant-value">
              {isLoadingCurrentTicketId ? (
                "Loading..."
              ) : currentTicketId !== undefined ? (
                currentTicketId.toString()
              ) : (
                "N/A"
              )}
            </div>
          </div>
        </div>
      </div>

      {currentLottery && (
        <div className="current-lottery-info">
          <h3>Current Lottery #{currentLotteryId}</h3>
          <div className="lottery-details">
            <div><strong>Status:</strong> {getStatusText(currentLottery.status)}</div>
            <div><strong>Start Time:</strong> {formatDate(currentLottery.startTime)}</div>
            <div><strong>End Time:</strong> {formatDate(currentLottery.endTime)}</div>
            <div><strong>Ticket Price:</strong> {formatPoq(currentLottery.priceTicketInPoq)} POQ</div>
            <div><strong>Amount Collected:</strong> {formatPoq(currentLottery.amountCollectedInPoq)} POQ</div>
            <div><strong>Treasury Fee:</strong> {Number(currentLottery.treasuryFee) / 100}%</div>
          </div>
        </div>
      )}

      <div className="operator-section">
        <h3>Start New Lottery</h3>
        <div className="form-group">
          <label>End Time (Date & Time):</label>
          <input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
          {endTime && (
            <small>
              Unix Timestamp: {Math.floor(new Date(endTime).getTime() / 1000)}
            </small>
          )}
        </div>
        <div className="form-group">
          <label>Ticket Price (POQ):</label>
          <input
            type="number"
            step="any"
            value={priceTicket}
            onChange={(e) => setPriceTicket(e.target.value)}
            placeholder="Enter ticket price (e.g., 10)"
          />
          <small>Will be multiplied by 10^{decimals || 18} automatically (Token decimals: {decimals || 18})</small>
        </div>
        <div className="form-group">
          <label>Discount Divisor:</label>
          <input
            type="number"
            step="1"
            value={discountDivisor}
            onChange={(e) => setDiscountDivisor(e.target.value)}
            placeholder="Enter discount divisor (e.g., 300)"
          />
          <small>Minimum value: {CONSTANTS.MIN_DISCOUNT_DIVISOR} (used for calculating bulk ticket discounts)</small>
        </div>
        <div className="form-group">
          <label>Rewards Breakdown (6 values, in percentage %):</label>
          <div className="rewards-inputs">
            {rewardsBreakdown.map((value, index) => (
              <input
                key={index}
                type="number"
                step="any"
                value={value}
                onChange={(e) => {
                  const newBreakdown = [...rewardsBreakdown];
                  newBreakdown[index] = e.target.value;
                  setRewardsBreakdown(newBreakdown);
                }}
                placeholder={`Bracket ${index + 1} %`}
              />
            ))}
          </div>
          <small>Enter percentages (e.g., 2, 3, 5, 10, 20, 50 for 2%, 3%, 5%, 10%, 20%, 50%). Will be converted to basis points automatically.</small>
        </div>
        <div className="form-group">
          <label>Treasury Fee (percentage %):</label>
          <input
            type="number"
            step="any"
            value={treasuryFee}
            onChange={(e) => setTreasuryFee(e.target.value)}
            placeholder="Enter treasury fee (e.g., 5 for 5%)"
          />
          <small>Enter percentage (e.g., 5 for 5%). Will be converted to basis points (500) automatically.</small>
        </div>
            <button
              onClick={handleStartLottery}
              disabled={isPending || isConfirming || !endTime || !priceTicket || !discountDivisor || !treasuryFee}
            >
              {isPending || isConfirming ? "Processing..." : "Start Lottery"}
            </button>
      </div>

      <div className="operator-section">
        <h3>Close Lottery</h3>
        <div className="form-group">
          <label>Lottery ID:</label>
          <input
            type="number"
            value={lotteryId}
            onChange={(e) => setLotteryId(e.target.value)}
            placeholder="Enter lottery ID"
          />
        </div>
        {lotteryToCheck && (
          <div className="status-info">
            Status: <strong>{getStatusText(lotteryToCheck.status)}</strong>
            {lotteryToCheck.status !== LotteryStatus.Open && (
              <span className="status-warning"> - Can only close when status is Open</span>
            )}
          </div>
        )}
        <button
          onClick={handleCloseLottery}
          disabled={
            isPending ||
            isConfirming ||
            !lotteryId ||
            !lotteryToCheck ||
            lotteryToCheck.status !== LotteryStatus.Open
          }
        >
          {isPending || isConfirming ? "Processing..." : "Close Lottery"}
        </button>
      </div>

      <div className="operator-section">
        <h3>Draw Final Number & Make Claimable</h3>
        <div className="form-group">
          <label>Lottery ID:</label>
          <input
            type="number"
            value={lotteryId}
            onChange={(e) => setLotteryId(e.target.value)}
            placeholder="Enter lottery ID"
          />
        </div>
        {lotteryToCheck && (
          <div className="status-info">
            Status: <strong>{getStatusText(lotteryToCheck.status)}</strong>
            {lotteryToCheck.status !== LotteryStatus.Close && (
              <span className="status-warning"> - Can only draw when status is Close</span>
            )}
          </div>
        )}
        <div className="form-group">
          <label>
            <input
              type="checkbox"
              checked={autoInjection}
              onChange={(e) => setAutoInjection(e.target.checked)}
            />
            Auto Injection
          </label>
        </div>
        <button
          onClick={handleDrawFinalNumber}
          disabled={
            isPending ||
            isConfirming ||
            !lotteryId ||
            !lotteryToCheck ||
            lotteryToCheck.status !== LotteryStatus.Close
          }
        >
          {isPending || isConfirming ? "Processing..." : "Draw Final Number"}
        </button>
      </div>

      {error && (
        <div className="error-message">
          Error: {error.message}
        </div>
      )}

      {isConfirmed && (
        <div className="success-message">
          Transaction confirmed!
        </div>
      )}
    </div>
  );
};

