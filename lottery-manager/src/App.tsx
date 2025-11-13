import { useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { AdminPanel } from "./components/AdminPanel";
import { OperatorPanel } from "./components/OperatorPanel";
import { MockRandomPanel } from "./components/MockRandomPanel";
import { ChainlinkRandomPanel } from "./components/ChainlinkRandomPanel";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState<"admin" | "operator" | "mockRandom" | "chainlinkRandom">("operator");

  return (
    <div className="app">
      <header className="app-header">
        <h1>PoqLottery Manager</h1>
        <ConnectButton />
      </header>

      <div className="app-content">
        <div className="tabs">
          <button
            className={`tab ${activeTab === "operator" ? "active" : ""}`}
            onClick={() => setActiveTab("operator")}
          >
            Operator Functions
          </button>
          <button
            className={`tab ${activeTab === "admin" ? "active" : ""}`}
            onClick={() => setActiveTab("admin")}
          >
            Admin Functions
          </button>
          <button
            className={`tab ${activeTab === "mockRandom" ? "active" : ""}`}
            onClick={() => setActiveTab("mockRandom")}
          >
            Mock Random Functions
          </button>
          <button
            className={`tab ${activeTab === "chainlinkRandom" ? "active" : ""}`}
            onClick={() => setActiveTab("chainlinkRandom")}
          >
            Chainlink Random Functions
          </button>
        </div>

        <div className="panel-container">
          {activeTab === "operator" && <OperatorPanel />}
          {activeTab === "admin" && <AdminPanel />}
          {activeTab === "mockRandom" && <MockRandomPanel />}
          {activeTab === "chainlinkRandom" && <ChainlinkRandomPanel />}
        </div>
      </div>
    </div>
  );
}

export default App;

