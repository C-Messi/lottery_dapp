import { useDrandRecoder } from "../hooks/useDrandRecoder";
import "./DrandRecoderPanel.css";

export const DrandRecoderPanel = () => {
  const {
    randomResult,
    latestLotteryId,
    requestTimeStamp,
    refetchAll,
  } = useDrandRecoder();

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
            <div className="value-label">requestTimeStamp (uint256)</div>
            <div className="value-content">
              {requestTimeStamp !== undefined ? requestTimeStamp : "Loading..."}
            </div>
          </div>
        </div>
        <button className="refresh-button" onClick={refetchAll}>
          Refresh Values
        </button>
      </div>
    </div>
  );
};

