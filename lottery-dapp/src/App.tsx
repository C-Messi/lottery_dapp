import { useState, useEffect } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { LotteryCard } from "./components/LotteryCard";
import { BuyTickets } from "./components/BuyTickets";
import { MyTickets } from "./components/MyTickets";
import { PointsSystem } from "./components/PointsSystem";
import { InviteConfirmDialog } from "./components/InviteConfirmDialog";
import { usePoints } from "./hooks/usePoints";
import { useLottery } from "./hooks/useLottery";
import { useInviteLink } from "./hooks/useInviteLink";
import { useCurrentLotteryId, useCurrentTicketId } from "./hooks/useLotteryContract";
import { useERC20Balance } from "./hooks/useERC20";
import { LOTTERY_CONTRACT_ADDRESS } from "./contracts/lotteryContract";
import "./App.css";

function App() {
  const { currentLottery, myTickets, buyTickets, claimTickets, currentLotteryId, currentTicketId, isLoading, isBuyingTickets, isBuyConfirmed, buyTicketsError, isClaimingTickets, claimTicketsError } = useLottery();
  const { currentLotteryId: testLotteryId, refetch: refetchTest } = useCurrentLotteryId();
  const { currentTicketId: testCurrentTicketId, refetch: refetchCurrentTicketId } = useCurrentTicketId();
  const { balance, symbol, decimals, refetch: refetchERC20 } = useERC20Balance();
  const { pointBalance, priceTicketInPoint, refetchAll: refetchPoints } = usePoints();
  const [testResult, setTestResult] = useState<string>("");
  // Shared lottery ID state for synchronization between LotteryCard and MyTickets
  const [selectedLotteryId, setSelectedLotteryId] = useState<number | undefined>(currentLotteryId);
  
  // Handle invite link logic
  const { showConfirmDialog, pendingInviterAddress, handleConfirm, handleCancel, isProcessing } = useInviteLink();
  
  // Update selectedLotteryId when currentLotteryId changes
  useEffect(() => {
    if (currentLotteryId !== undefined) {
      setSelectedLotteryId(currentLotteryId);
    }
  }, [currentLotteryId]);

  // Refetch points when buy is confirmed
  useEffect(() => {
    if (isBuyConfirmed) {
      refetchPoints();
    }
  }, [isBuyConfirmed, refetchPoints]);

  const handleTestLotteryId = async () => {
    setTestResult("正在获取...");
    try {
      console.log("Fetching lottery ID from contract:", LOTTERY_CONTRACT_ADDRESS);
      const result = await refetchTest() as { data?: bigint | number; error?: Error | null };
      console.log("Lottery ID query result:", result);
      
      if (result.error) {
        const errorMsg = result.error.message || result.error.toString() || "查询失败";
        setTestResult(`❌ 错误: ${errorMsg}`);
        console.error("Lottery ID query error details:", {
          error: result.error,
          name: result.error.name,
          cause: result.error.cause,
          stack: result.error.stack,
        });
        return;
      }
      
      if (result.data != null) {
        const lotteryId = typeof result.data === "bigint" ? Number(result.data) : Number(result.data);
        setTestResult(`✅ 当前 Lottery ID: ${lotteryId}`);
      } else {
        const fallbackId = testLotteryId ?? currentLotteryId;
        if (fallbackId != null) {
          setTestResult(`✅ 当前 Lottery ID: ${fallbackId} (使用缓存值)`);
        } else {
          setTestResult("❌ 未获取到 Lottery ID（可能合约未部署或网络问题）");
          console.warn("Lottery ID query result (no data):", {
            result,
            testLotteryId,
            currentLotteryId,
          });
        }
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      setTestResult(`❌ 错误: ${errorMsg}`);
      console.error("Lottery ID query exception:", error);
    }
  };

  const handleTestERC20Balance = async () => {
    setTestResult("正在获取...");
    try {
      const result = await refetchERC20();
      
      if (result.error) {
        setTestResult(`❌ 错误: ${result.error.message || "查询失败"}`);
      } else {
        const balanceValue = result.data || balance;
        // Format balance using token decimals
        const divisor = BigInt(10 ** decimals);
        const whole = balanceValue / divisor;
        const remainder = balanceValue % divisor;
        const decimalsValue = Number(remainder) / Number(divisor);
        const formattedBalance = `${whole.toString()}.${decimalsValue.toFixed(3).slice(2)} ${symbol}`;
        setTestResult(`✅ ${symbol} 余额: ${formattedBalance}`);
      }
    } catch (error) {
      setTestResult(`❌ 错误: ${error instanceof Error ? error.message : "未知错误"}`);
    }
  };

  const handleTestCurrentTicketId = async () => {
    setTestResult("正在获取...");
    try {
      console.log("Fetching current ticket ID from contract:", LOTTERY_CONTRACT_ADDRESS);
      const result = await refetchCurrentTicketId() as { data?: bigint | number; error?: Error | null };
      console.log("Current Ticket ID query result:", result);
      
      if (result.error) {
        const errorMsg = result.error.message || result.error.toString() || "查询失败";
        setTestResult(`❌ 错误: ${errorMsg}`);
        console.error("Current Ticket ID query error details:", {
          error: result.error,
          name: result.error.name,
          cause: result.error.cause,
          stack: result.error.stack,
        });
        return;
      }
      
      if (result.data != null) {
        const ticketId = typeof result.data === "bigint" ? result.data.toString() : result.data.toString();
        setTestResult(`✅ 当前 Ticket ID: ${ticketId}`);
      } else {
        const fallbackId = testCurrentTicketId ?? currentTicketId;
        if (fallbackId != null) {
          setTestResult(`✅ 当前 Ticket ID: ${fallbackId.toString()} (使用缓存值)`);
        } else {
          setTestResult("❌ 未获取到 Ticket ID（可能合约未部署或网络问题）");
          console.warn("Current Ticket ID query result (no data):", {
            result,
            testCurrentTicketId,
            currentTicketId,
          });
        }
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      setTestResult(`❌ 错误: ${errorMsg}`);
      console.error("Current Ticket ID query exception:", error);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🎰 POQ Lottery</h1>
          <div className="header-actions">
            <button 
              onClick={handleTestLotteryId}
              className="test-button"
              title="测试获取当前 Lottery ID"
            >
              🧪 测试 Lottery ID
            </button>
            <button 
              onClick={handleTestERC20Balance}
              className="test-button"
              title="测试查询 ERC20 代币余额"
            >
              💰 测试 ERC20 余额
            </button>
            <button 
              onClick={handleTestCurrentTicketId}
              className="test-button"
              title="测试获取当前 Ticket ID"
            >
              🎫 测试 Ticket ID
            </button>
            <ConnectButton />
          </div>
        </div>
        {testResult && (
          <div className="test-result">
            {testResult}
          </div>
        )}
      </header>

      <main className="app-main">
        <div className="container">
          {isLoading && !currentLotteryId ? (
            <div style={{ textAlign: "center", padding: "40px", color: "rgba(255, 255, 255, 0.7)" }}>
              Loading lottery data...
            </div>
          ) : (
            <div className="main-content">
              <div className="left-column">
                <LotteryCard 
                  lottery={currentLottery} 
                  lotteryId={currentLotteryId} 
                  currentTicketId={currentTicketId}
                  currentLotteryId={currentLotteryId}
                  selectedLotteryId={selectedLotteryId}
                  onLotteryIdChange={setSelectedLotteryId}
                />
                <BuyTickets 
                  lottery={currentLottery} 
                  onBuyTickets={buyTickets}
                  isBuyingTickets={isBuyingTickets}
                  buyTicketsError={buyTicketsError}
                  pointBalance={pointBalance}
                  priceTicketInPoint={priceTicketInPoint}
                />
              </div>

              <div className="right-column">
                <MyTickets 
                  tickets={myTickets} 
                  onClaim={claimTickets} 
                  currentLotteryId={currentLotteryId}
                  selectedLotteryId={selectedLotteryId}
                  isClaiming={isClaimingTickets}
                  claimError={claimTicketsError}
                />
                <PointsSystem />
              </div>
            </div>
          )}
        </div>
      </main>
      
      {/* Invite confirmation dialog */}
      {showConfirmDialog && pendingInviterAddress && (
        <InviteConfirmDialog
          inviterAddress={pendingInviterAddress}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          isProcessing={isProcessing}
        />
      )}
    </div>
  );
}

export default App;
