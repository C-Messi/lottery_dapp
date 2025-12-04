import React, { useState, useEffect } from 'react';
import { useAccount, useChains } from 'wagmi';
import { PastRoundStats } from './types';
import { generateHistory } from './services/mockData';
import { useLottery } from './src/hooks/useLottery';
import { useERC20Balance } from './src/hooks/useERC20';
import { usePoints } from './src/hooks/usePoints';
import { useBuyTickets } from './src/hooks/useBuyTickets';
import { useLotteryData } from './src/hooks/useLotteryData';
import { useNotification } from './src/hooks/useNotification';
import { useInviteLink } from './src/hooks/useInviteLink';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { Notification } from './components/layout/Notification';
import { HomePage } from './components/pages/HomePage';
import { HistoryPage } from './components/pages/HistoryPage';
import { RewardsPage } from './components/pages/RewardsPage';
import { MyTicketsPage } from './components/pages/MyTicketsPage';
import { InviteConfirmDialog } from './components/common/InviteConfirmDialog';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [history] = useState<PastRoundStats[]>(generateHistory());
  const [selectedLotteryId, setSelectedLotteryId] = useState<number | undefined>(undefined);
  
  // Get connected chain info for native token symbol
  const { isConnected, chain } = useAccount();
  const chains = useChains();
  
  // Get native token symbol from connected chain
  const nativeSymbol = isConnected && chain ? chain.nativeCurrency?.symbol : '';
  
  // Contract hooks
  const { currentLottery, myTickets, isLoading: isLoadingLottery, buyTickets, claimTickets, currentLotteryId, currentTicketId, isBuyingTickets, isBuyConfirmed, isClaimingTickets, claimTicketsError } = useLottery();
  const { balance: poqBalance, symbol } = useERC20Balance();
  const { pointBalance, priceTicketInPoint, setInviter, isPending: isSettingInviter, inviter, rewardInviterPoint, rewardInviterNumTicket, inviteTicketBalance, remainingTicketsForReward, refetchAll: refetchPoints } = usePoints();
  const { notification, showNotification } = useNotification();
  
  // Invite link handling
  const { showConfirmDialog, pendingInviterAddress, handleConfirm, handleCancel, isProcessing: isProcessingInvite } = useInviteLink();

  // Initialize selectedLotteryId when currentLotteryId is loaded
  useEffect(() => {
    if (currentLotteryId !== undefined && selectedLotteryId === undefined) {
      setSelectedLotteryId(currentLotteryId);
    }
  }, [currentLotteryId, selectedLotteryId]);

  // Convert lottery to Round format
  const { round } = useLotteryData({
    currentLottery,
    currentLotteryId,
    priceTicketInPoint,
  });

  // Buy tickets handler
  const { handleBuy } = useBuyTickets({
    buyTickets,
    currentLotteryId,
    onSuccess: () => {
      showNotification(`Successfully bought tickets!`);
    setActiveTab('mytickets');
    },
    onError: (error) => {
      showNotification(error);
    },
  });

  // Refetch when buy is confirmed
  useEffect(() => {
    if (isBuyConfirmed) {
      // Data will be refetched automatically by hooks
    }
  }, [isBuyConfirmed]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-violet-200">
      <div className="max-w-md mx-auto min-h-screen bg-white sm:shadow-2xl sm:overflow-hidden relative border-x border-slate-100">
        
        <Header poqBalance={poqBalance} symbol={symbol} />

        <main className="relative z-10">
          {activeTab === 'home' && (
            <HomePage 
              round={round} 
              poqBalance={poqBalance}
              pointBalance={pointBalance}
              priceTicketInPoint={priceTicketInPoint}
              onBuy={handleBuy}
              isLoading={isBuyingTickets || isLoadingLottery}
              currentTicketId={currentTicketId}
              currentLotteryId={currentLotteryId}
              selectedLotteryId={selectedLotteryId}
              onLotteryIdChange={setSelectedLotteryId}
              nativeSymbol={nativeSymbol}
            />
          )}
          {activeTab === 'history' && <HistoryPage history={history} />}
          {activeTab === 'rewards' && (
            <RewardsPage 
              pointBalance={pointBalance}
              priceTicketInPoint={priceTicketInPoint}
              setInviter={setInviter}
              isSettingInviter={isSettingInviter}
              inviter={inviter}
              rewardInviterPoint={rewardInviterPoint}
              rewardInviterNumTicket={rewardInviterNumTicket}
              inviteTicketBalance={inviteTicketBalance}
              remainingTicketsForReward={remainingTicketsForReward}
              refetchPoints={refetchPoints}
            />
          )}
          {activeTab === 'mytickets' && (
            <MyTicketsPage 
              tickets={myTickets} 
              roundId={currentLotteryId}
              selectedLotteryId={selectedLotteryId}
              currentLotteryId={currentLotteryId}
              onClaim={claimTickets}
              isClaiming={isClaimingTickets}
              claimError={claimTicketsError}
            />
          )}
        </main>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

        <Notification message={notification} />

        {/* Invite Confirm Dialog */}
        {showConfirmDialog && pendingInviterAddress && (
          <InviteConfirmDialog
            inviterAddress={pendingInviterAddress}
            onConfirm={handleConfirm}
            onCancel={handleCancel}
            isProcessing={isProcessingInvite}
          />
        )}

      </div>
    </div>
  );
};

export default App;