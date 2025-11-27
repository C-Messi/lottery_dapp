import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { LotteryCard } from "./components/LotteryCard";
import { BuyTickets } from "./components/BuyTickets";
import { MyTickets } from "./components/MyTickets";
import { PointsSystem } from "./components/PointsSystem";
import { BottomNav, type TabType } from "./components/BottomNav";
import { LanguageSwitcher } from "./components/LanguageSwitcher";
import { InviteConfirmDialog } from "./components/InviteConfirmDialog";
import { usePoints } from "./hooks/usePoints";
import { useLottery } from "./hooks/useLottery";
import { useInviteLink } from "./hooks/useInviteLink";
import "./App.css";

function App() {
  const { t } = useTranslation();
  const { currentLottery, myTickets, buyTickets, claimTickets, currentLotteryId, currentTicketId, isLoading, isBuyingTickets, isBuyConfirmed, buyTicketsError, isClaimingTickets, claimTicketsError } = useLottery();
  const { pointBalance, priceTicketInPoint, refetchAll: refetchPoints } = usePoints();
  const [selectedLotteryId, setSelectedLotteryId] = useState<number | undefined>(currentLotteryId);
  const [activeTab, setActiveTab] = useState<TabType>("pool");
  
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

  const renderContent = () => {
    switch (activeTab) {
      case "pool":
        return (
          <div className="tab-content">
            <div className="mobile-header">
              <h1>{t("app.title")}</h1>
              <div className="header-actions">
                <LanguageSwitcher />
                <ConnectButton />
              </div>
            </div>
            <LotteryCard 
              lottery={currentLottery} 
              lotteryId={currentLotteryId} 
              currentTicketId={currentTicketId}
              currentLotteryId={currentLotteryId}
              selectedLotteryId={selectedLotteryId}
              onLotteryIdChange={setSelectedLotteryId}
            />
          </div>
        );
      case "buy":
        return (
          <div className="tab-content">
            <div className="mobile-header">
              <h1>{t("buyTickets.title")}</h1>
              <div className="header-actions">
                <LanguageSwitcher />
                <ConnectButton />
              </div>
            </div>
            <BuyTickets 
              lottery={currentLottery} 
              onBuyTickets={buyTickets}
              isBuyingTickets={isBuyingTickets}
              buyTicketsError={buyTicketsError}
              pointBalance={pointBalance}
              priceTicketInPoint={priceTicketInPoint}
            />
          </div>
        );
      case "tickets":
        return (
          <div className="tab-content">
            <div className="mobile-header">
              <h1>{t("myTickets.title")}</h1>
              <div className="header-actions">
                <LanguageSwitcher />
                <ConnectButton />
              </div>
            </div>
            <MyTickets 
              tickets={myTickets} 
              onClaim={claimTickets} 
              currentLotteryId={currentLotteryId}
              selectedLotteryId={selectedLotteryId}
              isClaiming={isClaimingTickets}
              claimError={claimTicketsError}
            />
          </div>
        );
      case "points":
        return (
          <div className="tab-content">
            <div className="mobile-header">
              <h1>{t("pointsSystem.title")}</h1>
              <div className="header-actions">
                <LanguageSwitcher />
                <ConnectButton />
              </div>
            </div>
            <PointsSystem />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="app">
      {isLoading && !currentLotteryId ? (
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>{t("app.loading")}</p>
        </div>
      ) : (
        <>
          <main className="app-main">
            {renderContent()}
          </main>
          <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
        </>
      )}
      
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

