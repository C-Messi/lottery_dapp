import { useState, useEffect } from "react";
import { useDrandRecoder } from "../hooks/useDrandRecoder";
import { useReadContract } from "wagmi";
import { DRAND_RECODER_CONTRACT_ADDRESS, DRAND_RECODER_ABI } from "../contracts/drandRecoderContract";
import { drandRecoderConfig } from "../config/contracts";
import "./DrandRecoderPanel.css";

export interface RandomData {
  round: bigint;
  randomness: `0x${string}`;
  randomResult: bigint;
  timestamp: bigint;
  used: boolean;
}

export const DrandRecoderPanel = () => {
  const {
    randomResult,
    latestLotteryId,
    latestRandomId,
    addRandDomData,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    refetchAll,
  } = useDrandRecoder();

  const [roundValue, setRoundValue] = useState("");
  const [randomnessValue, setRandomnessValue] = useState("");
  const [viewRandomId, setViewRandomId] = useState("");

  // Read random data for a specific ID
  const { data: randomData, refetch: refetchRandomData } = useReadContract({
    address: DRAND_RECODER_CONTRACT_ADDRESS,
    abi: DRAND_RECODER_ABI,
    functionName: "viewRandomData",
    args: viewRandomId ? [BigInt(viewRandomId)] : undefined,
    chainId: drandRecoderConfig.chainId,
    query: {
      enabled: !!viewRandomId,
    },
  });

  useEffect(() => {
    if (isConfirmed) {
      refetchAll();
      setRoundValue("");
      setRandomnessValue("");
    }
  }, [isConfirmed, refetchAll]);

  const handleAddRandDomData = async () => {
    if (!roundValue || !randomnessValue) return;
    if (!randomnessValue.startsWith("0x") || randomnessValue.length !== 66) {
      alert("Randomness must be a valid bytes32 (0x followed by 64 hex characters)");
      return;
    }
    const round = BigInt(roundValue);
    await addRandDomData(round, randomnessValue as `0x${string}`);
  };

  const handleViewRandomData = () => {
    if (viewRandomId) {
      refetchRandomData();
    }
  };

  const parsedRandomData = randomData as RandomData | undefined;

  return (
    <div className="drand-recoder-panel">
      <h2>Drand Recoder Functions</h2>
      <p className="panel-description">For Base Sepolia - Drand data recorder</p>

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
            <div className="value-label">latestLotteryId (uint256)</div>
            <div className="value-content">
              {latestLotteryId !== undefined ? latestLotteryId : "Loading..."}
            </div>
          </div>
          <div className="value-item">
            <div className="value-label">latestRandomId (uint256)</div>
            <div className="value-content">
              {latestRandomId !== undefined ? latestRandomId : "Loading..."}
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
          <label>Add Random Data:</label>
          <input
            type="text"
            value={roundValue}
            onChange={(e) => setRoundValue(e.target.value)}
            placeholder="Enter round (uint256)"
            style={{ marginBottom: "10px" }}
          />
          <input
            type="text"
            value={randomnessValue}
            onChange={(e) => setRandomnessValue(e.target.value)}
            placeholder="Enter randomness (bytes32, 0x...)"
          />
          <small>Round: uint256, Randomness: bytes32 (0x followed by 64 hex characters)</small>
        </div>
        <button
          onClick={handleAddRandDomData}
          disabled={isPending || isConfirming || !roundValue || !randomnessValue}
        >
          {isPending || isConfirming ? "Processing..." : "Add Random Data"}
        </button>
      </div>

      <div className="read-section" style={{ marginTop: "30px" }}>
        <h3>View Random Data</h3>
        <div className="form-group">
          <label>Random ID:</label>
          <input
            type="text"
            value={viewRandomId}
            onChange={(e) => setViewRandomId(e.target.value)}
            placeholder="Enter random ID to view"
          />
        </div>
        <button
          onClick={handleViewRandomData}
          disabled={!viewRandomId}
        >
          View Random Data
        </button>
        {parsedRandomData && (
          <div className="random-data-display" style={{ marginTop: "20px" }}>
            <h4>Random Data:</h4>
            <div className="value-item">
              <div className="value-label">Round:</div>
              <div className="value-content">{parsedRandomData.round.toString()}</div>
            </div>
            <div className="value-item">
              <div className="value-label">Randomness:</div>
              <div className="value-content">{parsedRandomData.randomness}</div>
            </div>
            <div className="value-item">
              <div className="value-label">Random Result:</div>
              <div className="value-content">{parsedRandomData.randomResult.toString()}</div>
            </div>
            <div className="value-item">
              <div className="value-label">Timestamp:</div>
              <div className="value-content">{parsedRandomData.timestamp.toString()}</div>
            </div>
            <div className="value-item">
              <div className="value-label">Used:</div>
              <div className="value-content">{parsedRandomData.used ? "Yes" : "No"}</div>
            </div>
          </div>
        )}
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

