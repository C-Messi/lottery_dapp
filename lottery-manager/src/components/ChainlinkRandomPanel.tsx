import { useState, useEffect } from "react";
import { useChainlinkRandom } from "../hooks/useChainlinkRandom";
import { formatPoq } from "../utils/format";
import "./ChainlinkRandomPanel.css";

export const ChainlinkRandomPanel = () => {
  const {
    keyHash,
    latestRequestId,
    randomResult,
    fee,
    latestLotteryId,
    linkBalance,
    linkDecimals,
    setFee,
    setKeyHash,
    withdrawTokens,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    refetchAll,
  } = useChainlinkRandom();

  const [feeValue, setFeeValue] = useState("");
  const [keyHashValue, setKeyHashValue] = useState("");
  const [withdrawTokenAddress, setWithdrawTokenAddress] = useState("");
  const [withdrawTokenAmount, setWithdrawTokenAmount] = useState("");

  useEffect(() => {
    if (isConfirmed) {
      refetchAll();
      setFeeValue("");
      setKeyHashValue("");
      setWithdrawTokenAddress("");
      setWithdrawTokenAmount("");
    }
  }, [isConfirmed, refetchAll]);

  const handleSetFee = async () => {
    if (!feeValue) return;
    const feeBigInt = BigInt(feeValue);
    await setFee(feeBigInt);
  };

  const handleSetKeyHash = async () => {
    if (!keyHashValue) return;
    if (!keyHashValue.startsWith("0x") || keyHashValue.length !== 66) {
      alert("KeyHash must be a valid bytes32 (0x followed by 64 hex characters)");
      return;
    }
    await setKeyHash(keyHashValue as `0x${string}`);
  };

  const handleWithdrawTokens = async () => {
    if (!withdrawTokenAddress || !withdrawTokenAmount) return;
    if (!withdrawTokenAddress.startsWith("0x")) {
      alert("Token address must be a valid address (0x...)");
      return;
    }
    const amount = BigInt(withdrawTokenAmount);
    await withdrawTokens(withdrawTokenAddress as `0x${string}`, amount);
  };

  return (
    <div className="chainlink-random-panel">
      <h2>Chainlink Random Generator Functions</h2>
      <p className="panel-description">For BSC Testnet - Chainlink VRF version</p>

      <div className="read-section">
        <h3>Read Values</h3>
        <div className="values-grid">
          <div className="value-item">
            <div className="value-label">keyHash (bytes32)</div>
            <div className="value-content">
              {keyHash ? keyHash : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">latestRequestId (bytes32)</div>
            <div className="value-content">
              {latestRequestId ? latestRequestId : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">randomResult (uint32)</div>
            <div className="value-content">
              {randomResult !== undefined ? randomResult : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">fee (uint256)</div>
            <div className="value-content">
              {fee !== undefined ? formatPoq(fee, 18) + " LINK" : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">latestLotteryId (uint256)</div>
            <div className="value-content">
              {latestLotteryId !== undefined ? latestLotteryId : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">LINK Balance</div>
            <div className="value-content">
              {linkBalance !== undefined ? formatPoq(linkBalance, linkDecimals) + " LINK" : "Loading..."}
            </div>
          </div>
        </div>
        <button className="refresh-button" onClick={refetchAll}>
          Refresh Values
        </button>
      </div>

      <div className="write-section">
        <h3>Write Functions</h3>
        
        <div className="form-group">
          <label>Set Fee (uint256, in LINK):</label>
          <input
            type="text"
            value={feeValue}
            onChange={(e) => setFeeValue(e.target.value)}
            placeholder="Enter fee amount (e.g., 100000000000000000 for 0.1 LINK)"
          />
          <small>Fee in LINK (18 decimals). Example: 0.1 LINK = 100000000000000000</small>
        </div>
        <button
          onClick={handleSetFee}
          disabled={isPending || isConfirming || !feeValue}
        >
          {isPending || isConfirming ? "Processing..." : "Set Fee"}
        </button>

        <div className="form-group" style={{ marginTop: "30px" }}>
          <label>Set KeyHash (bytes32):</label>
          <input
            type="text"
            value={keyHashValue}
            onChange={(e) => setKeyHashValue(e.target.value)}
            placeholder="Enter keyHash (0x...)"
          />
          <small>KeyHash must be a valid bytes32 (0x followed by 64 hex characters)</small>
        </div>
        <button
          onClick={handleSetKeyHash}
          disabled={isPending || isConfirming || !keyHashValue}
        >
          {isPending || isConfirming ? "Processing..." : "Set KeyHash"}
        </button>

        <div className="form-group" style={{ marginTop: "30px" }}>
          <label>Withdraw Tokens:</label>
          <input
            type="text"
            value={withdrawTokenAddress}
            onChange={(e) => setWithdrawTokenAddress(e.target.value)}
            placeholder="Token address (0x...)"
            style={{ marginBottom: "10px" }}
          />
          <input
            type="text"
            value={withdrawTokenAmount}
            onChange={(e) => setWithdrawTokenAmount(e.target.value)}
            placeholder="Token amount"
          />
          <small>Enter token address and amount to withdraw</small>
        </div>
        <button
          onClick={handleWithdrawTokens}
          disabled={isPending || isConfirming || !withdrawTokenAddress || !withdrawTokenAmount}
        >
          {isPending || isConfirming ? "Processing..." : "Withdraw Tokens"}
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

