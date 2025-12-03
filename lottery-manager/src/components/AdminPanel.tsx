import { useState } from "react";
import { useAdmin } from "../hooks/useAdmin";
import { formatPoq, parsePoq } from "../utils/format";
import "./AdminPanel.css";

// Native token decimals (ETH/POP)
const NATIVE_TOKEN_DECIMALS = 18;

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

  const handleInjectFunds = async () => {
    if (!injectLotteryId || !injectAmount) return;
    const amount = parsePoq(injectAmount, NATIVE_TOKEN_DECIMALS);
    const lotteryId = Number(injectLotteryId);
    
    // Now uses native token (payable), no approval needed
    await injectFunds(lotteryId, amount);
    setInjectLotteryId("");
    setInjectAmount("");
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
    const min = parsePoq(minPrice, NATIVE_TOKEN_DECIMALS);
    const max = parsePoq(maxPrice, NATIVE_TOKEN_DECIMALS);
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

      <div className="admin-section">
        <h3>Inject Funds (Native Token)</h3>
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
          <label>Amount (Native Token):</label>
          <input
            type="text"
            value={injectAmount}
            onChange={(e) => setInjectAmount(e.target.value)}
            placeholder="Enter amount in native token"
          />
          <small>Uses native token (ETH/POP), no approval needed</small>
        </div>
        <button
          onClick={handleInjectFunds}
          disabled={isPending || isConfirming || !injectLotteryId || !injectAmount}
        >
          {isPending || isConfirming ? "Processing..." : "Inject Funds"}
        </button>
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
          <label>Min Price (Native Token):</label>
          <input
            type="text"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Enter min price"
          />
        </div>
        <div className="form-group">
          <label>Max Price (Native Token):</label>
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

