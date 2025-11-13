import { useState, useEffect } from "react";
import { useMockRandom } from "../hooks/useMockRandom";
import "./MockRandomPanel.css";

export const MockRandomPanel = () => {
  const {
    randomResult,
    nextRandomResult,
    latestLotteryId,
    setNextRandomResult,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    refetchAll,
  } = useMockRandom();

  const [nextRandomValue, setNextRandomValue] = useState("");

  useEffect(() => {
    if (isConfirmed) {
      refetchAll();
      setNextRandomValue("");
    }
  }, [isConfirmed, refetchAll]);

  const handleSetNextRandomResult = async () => {
    if (!nextRandomValue) return;
    const value = BigInt(nextRandomValue);
    await setNextRandomResult(value);
  };

  return (
    <div className="mock-random-panel">
      <h2>Mock Random Generator Functions</h2>
      <p className="panel-description">For Base Sepolia - Mock version for testing</p>

      <div className="read-section">
        <h3>Read Values</h3>
        <div className="values-grid">
          <div className="value-item">
            <div className="value-label">randomResult (uint32)</div>
            <div className="value-content">
              {randomResult !== undefined ? randomResult : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">nextRandomResult (uint256)</div>
            <div className="value-content">
              {nextRandomResult !== undefined ? nextRandomResult.toString() : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">latestLotteryId (uint256)</div>
            <div className="value-content">
              {latestLotteryId !== undefined ? latestLotteryId : "Loading..."}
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
          <label>Set Next Random Result (uint256):</label>
          <input
            type="text"
            value={nextRandomValue}
            onChange={(e) => setNextRandomValue(e.target.value)}
            placeholder="Enter next random result (e.g., 1234567)"
          />
        </div>
        <button
          onClick={handleSetNextRandomResult}
          disabled={isPending || isConfirming || !nextRandomValue}
        >
          {isPending || isConfirming ? "Processing..." : "Set Next Random Result"}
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

