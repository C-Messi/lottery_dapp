import { useState, useEffect } from "react";
import { useAdmin } from "../hooks/useAdmin";
import { useERC20Balance, useERC20Allowance, useERC20Approve } from "../hooks/useERC20";
import { LOTTERY_CONTRACT_ADDRESS } from "../contracts/lotteryContract";
import { formatPoq, parsePoq, formatAddress } from "../utils/format";
import "./AdminPanel.css";

export const AdminPanel = () => {
  const {
    injectFunds,
    setOperatorAndTreasuryAndInjectorAddresses,
    setMinAndMaxTicketPrice,
    setMaxNumberTicketsPerBuy,
    setPointsParam,
    priceTicketInPoint,
    rewardInviterPoint,
    rewardInviterNumTicket,
    refetchPointsParams,
    isPending,
    isConfirming,
    isConfirmed,
    error,
  } = useAdmin();

  const { balance, symbol, decimals } = useERC20Balance();
  const { allowance, refetch: refetchAllowance } = useERC20Allowance(LOTTERY_CONTRACT_ADDRESS);
  const { approve, isPending: isApproving, isConfirmed: isApproveConfirmed } = useERC20Approve();

  const [injectLotteryId, setInjectLotteryId] = useState("");
  const [injectAmount, setInjectAmount] = useState("");
  const [operatorAddress, setOperatorAddress] = useState("");
  const [treasuryAddress, setTreasuryAddress] = useState("");
  const [injectorAddress, setInjectorAddress] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [maxTickets, setMaxTickets] = useState("");
  const [priceTicketInPointValue, setPriceTicketInPointValue] = useState("");
  const [rewardInviterPointValue, setRewardInviterPointValue] = useState("");
  const [rewardInviterNumTicketValue, setRewardInviterNumTicketValue] = useState("");
  
  // State to track pending injection after approval
  const [pendingInjection, setPendingInjection] = useState<{ lotteryId: number; amount: bigint } | null>(null);

  // Auto-inject after approval is confirmed
  useEffect(() => {
    if (isApproveConfirmed && pendingInjection) {
      const executeInjection = async () => {
        await injectFunds(pendingInjection.lotteryId, pendingInjection.amount);
        setPendingInjection(null);
        setInjectLotteryId("");
        setInjectAmount("");
        // Refetch allowance after injection
        setTimeout(() => refetchAllowance(), 2000);
      };
      executeInjection();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isApproveConfirmed, pendingInjection]);

  const handleInjectFunds = async () => {
    if (!injectLotteryId || !injectAmount) return;
    const amount = parsePoq(injectAmount, decimals);
    const lotteryId = Number(injectLotteryId);
    
    // Check if approval is needed
    if (allowance < amount) {
      // Need to approve first
      setPendingInjection({ lotteryId, amount });
      await approve(LOTTERY_CONTRACT_ADDRESS, amount);
      // Refetch allowance after approval
      setTimeout(() => refetchAllowance(), 2000);
    } else {
      // Already approved, inject directly
      await injectFunds(lotteryId, amount);
      setInjectLotteryId("");
      setInjectAmount("");
      // Refetch allowance after injection
      setTimeout(() => refetchAllowance(), 2000);
    }
  };

  const handleSetAddresses = async () => {
    if (!operatorAddress || !treasuryAddress || !injectorAddress) return;
    await setOperatorAndTreasuryAndInjectorAddresses(
      operatorAddress as `0x${string}`,
      treasuryAddress as `0x${string}`,
      injectorAddress as `0x${string}`
    );
    setOperatorAddress("");
    setTreasuryAddress("");
    setInjectorAddress("");
  };

  const handleSetPriceRange = async () => {
    if (!minPrice || !maxPrice) return;
    const min = parsePoq(minPrice, decimals);
    const max = parsePoq(maxPrice, decimals);
    await setMinAndMaxTicketPrice(min, max);
    setMinPrice("");
    setMaxPrice("");
  };

  const handleSetMaxTickets = async () => {
    if (!maxTickets) return;
    await setMaxNumberTicketsPerBuy(Number(maxTickets));
    setMaxTickets("");
  };

  const handleSetPointsParam = async () => {
    if (!priceTicketInPointValue || !rewardInviterPointValue || !rewardInviterNumTicketValue) return;
    const priceTicket = BigInt(priceTicketInPointValue);
    const rewardPoint = BigInt(rewardInviterPointValue);
    const rewardNumTicket = BigInt(rewardInviterNumTicketValue);
    await setPointsParam(priceTicket, rewardPoint, rewardNumTicket);
    setPriceTicketInPointValue("");
    setRewardInviterPointValue("");
    setRewardInviterNumTicketValue("");
    setTimeout(() => refetchPointsParams(), 2000);
  };

  return (
    <div className="admin-panel">
      <h2>Admin Functions</h2>

      <div className="balance-section">
        <div className="balance-info">
          <span>Your {symbol} Balance:</span>
          <span className="balance-value">{formatPoq(balance, decimals)} {symbol}</span>
        </div>
        {injectAmount && (
          <div className="allowance-info">
            <span>Current Allowance:</span>
            <span className="allowance-value">{formatPoq(allowance, decimals)} {symbol}</span>
            {allowance < parsePoq(injectAmount, decimals) && (
              <span className="approval-note">(Will approve {injectAmount} {symbol} before injection)</span>
            )}
          </div>
        )}
      </div>

      <div className="admin-section">
        <h3>Inject Funds</h3>
        <div className="form-group">
          <label>Lottery ID:</label>
          <input
            type="number"
            value={injectLotteryId}
            onChange={(e) => setInjectLotteryId(e.target.value)}
            placeholder="Enter lottery ID"
          />
        </div>
        <div className="form-group">
          <label>Amount ({symbol}):</label>
          <input
            type="text"
            value={injectAmount}
            onChange={(e) => setInjectAmount(e.target.value)}
            placeholder="Enter amount"
          />
        </div>
        <button
          onClick={handleInjectFunds}
          disabled={
            isPending || 
            isConfirming || 
            isApproving || 
            !injectLotteryId || 
            !injectAmount ||
            (pendingInjection !== null)
          }
        >
          {isApproving 
            ? "Approving..." 
            : pendingInjection !== null
            ? "Waiting for approval confirmation..."
            : isPending || isConfirming
            ? "Processing..."
            : "Inject Funds"}
        </button>
        {pendingInjection && (
          <div className="info-message" style={{ marginTop: "10px" }}>
            Approval confirmed. Injecting funds...
          </div>
        )}
      </div>

      <div className="admin-section">
        <h3>Set Addresses</h3>
        <div className="form-group">
          <label>Operator Address:</label>
          <input
            type="text"
            value={operatorAddress}
            onChange={(e) => setOperatorAddress(e.target.value)}
            placeholder="0x..."
          />
        </div>
        <div className="form-group">
          <label>Treasury Address:</label>
          <input
            type="text"
            value={treasuryAddress}
            onChange={(e) => setTreasuryAddress(e.target.value)}
            placeholder="0x..."
          />
        </div>
        <div className="form-group">
          <label>Injector Address:</label>
          <input
            type="text"
            value={injectorAddress}
            onChange={(e) => setInjectorAddress(e.target.value)}
            placeholder="0x..."
          />
        </div>
        <button
          onClick={handleSetAddresses}
          disabled={isPending || isConfirming || !operatorAddress || !treasuryAddress || !injectorAddress}
        >
          {isPending || isConfirming ? "Processing..." : "Set Addresses"}
        </button>
      </div>

      <div className="admin-section">
        <h3>Set Ticket Price Range</h3>
        <div className="form-group">
          <label>Min Price ({symbol}):</label>
          <input
            type="text"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Enter min price"
          />
        </div>
        <div className="form-group">
          <label>Max Price ({symbol}):</label>
          <input
            type="text"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Enter max price"
          />
        </div>
        <button
          onClick={handleSetPriceRange}
          disabled={isPending || isConfirming || !minPrice || !maxPrice}
        >
          {isPending || isConfirming ? "Processing..." : "Set Price Range"}
        </button>
      </div>

      <div className="admin-section">
        <h3>Set Max Tickets Per Buy</h3>
        <div className="form-group">
          <label>Max Tickets:</label>
          <input
            type="number"
            value={maxTickets}
            onChange={(e) => setMaxTickets(e.target.value)}
            placeholder="Enter max tickets"
          />
        </div>
        <button
          onClick={handleSetMaxTickets}
          disabled={isPending || isConfirming || !maxTickets}
        >
          {isPending || isConfirming ? "Processing..." : "Set Max Tickets"}
        </button>
      </div>

      <div className="admin-section">
        <h3>Set Points Parameters</h3>
        <div className="form-group">
          <label>Price Ticket In Point:</label>
          <input
            type="number"
            value={priceTicketInPointValue}
            onChange={(e) => setPriceTicketInPointValue(e.target.value)}
            placeholder="Enter price ticket in point"
          />
        </div>
        <div className="form-group">
          <label>Reward Inviter Point:</label>
          <input
            type="number"
            value={rewardInviterPointValue}
            onChange={(e) => setRewardInviterPointValue(e.target.value)}
            placeholder="Enter reward inviter point"
          />
        </div>
        <div className="form-group">
          <label>Reward Inviter Num Ticket:</label>
          <input
            type="number"
            value={rewardInviterNumTicketValue}
            onChange={(e) => setRewardInviterNumTicketValue(e.target.value)}
            placeholder="Enter reward inviter num ticket"
          />
        </div>
        <button
          onClick={handleSetPointsParam}
          disabled={isPending || isConfirming || !priceTicketInPointValue || !rewardInviterPointValue || !rewardInviterNumTicketValue}
        >
          {isPending || isConfirming ? "Processing..." : "Set Points Parameters"}
        </button>
      </div>

      <div className="admin-section">
        <h3>Points Parameters (Read Values)</h3>
        <div className="values-grid">
          <div className="value-item">
            <div className="value-label">priceTicketInPoint</div>
            <div className="value-content">
              {priceTicketInPoint !== undefined ? priceTicketInPoint.toString() : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">rewardInviterPoint</div>
            <div className="value-content">
              {rewardInviterPoint !== undefined ? rewardInviterPoint.toString() : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">rewardInviterNumTicket</div>
            <div className="value-content">
              {rewardInviterNumTicket !== undefined ? rewardInviterNumTicket.toString() : "Loading..."}
            </div>
          </div>
        </div>
        <button className="refresh-button" onClick={refetchPointsParams}>
          Refresh Points Parameters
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

