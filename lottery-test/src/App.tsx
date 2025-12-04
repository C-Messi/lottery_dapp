import React, { useState, useEffect } from 'react';
import { useAccount, useChains, useBalance } from 'wagmi';
import { PastRoundStats } from './types';
import { generateHistory } from './data/mockData';
import { useLottery } from './hooks/useLottery';

import { usePoints } from './hooks/usePoints';
import { useBuyTickets } from './hooks/useBuyTickets';
import { useLotteryData } from './hooks/useLotteryData';
import { useNotification } from './hooks/useNotification';
import { useInviteLink } from './hooks/useInviteLink';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { Notification } from './components/layout/Notification';
import { HomePage } from './components/pages/HomePage';
// import { HistoryPage } from './components/pages/HistoryPage'; // Temporarily disabled - Coming soon
import { RewardsPage } from './components/pages/RewardsPage';
import { MyTicketsPage } from './components/pages/MyTicketsPage';
import { InviteConfirmDialog } from './components/common/InviteConfirmDialog';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [history] = useState<PastRoundStats[]>(generateHistory());
  const [selectedLotteryId, setSelectedLotteryId] = useState<number | undefined>(undefined);
  const [showPastLottery, setShowPastLottery] = useState(false);
  
  const { isConnected, chain, address } = useAccount();
  const chains = useChains();
  
  const nativeSymbol = isConnected && chain ? chain.nativeCurrency?.symbol : '';
  
  // Get native token balance (ETH, etc.)
  const { data: nativeBalanceData } = useBalance({
    address: address,
  });
  const nativeBalance = nativeBalanceData?.value ?? BigInt(0);
  
  const { currentLottery, myTickets, isLoading: isLoadingLottery, buyTickets, claimTickets, currentLotteryId, currentTicketId, isBuyingTickets, isBuyConfirmed, isClaimingTickets, claimTicketsError } = useLottery();
  const { pointBalance, priceTicketInPoint, setInviter, isPending: isSettingInviter, inviter, rewardInviterPoint, rewardInviterNumTicket, inviteTicketBalance, remainingTicketsForReward, refetchAll: refetchPoints } = usePoints();
  const { notification, showNotification } = useNotification();
  
  const { showConfirmDialog, pendingInviterAddress, handleConfirm, handleCancel, isProcessing: isProcessingInvite } = useInviteLink();

  useEffect(() => {
    if (currentLotteryId !== undefined && selectedLotteryId === undefined) {
      setSelectedLotteryId(currentLotteryId);
    }
  }, [currentLotteryId, selectedLotteryId]);

  const { round } = useLotteryData({
    currentLottery,
    currentLotteryId,
    priceTicketInPoint,
  });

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

  useEffect(() => {
    if (isBuyConfirmed) {
      // Data will be refetched automatically by hooks
    }
  }, [isBuyConfirmed]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-violet-200">
      <div className="max-w-md mx-auto min-h-screen bg-white sm:shadow-2xl sm:overflow-hidden relative border-x border-slate-100">
        
        <Header poqBalance={nativeBalance} symbol={nativeSymbol} />

        <main className="relative z-10">
          {activeTab === 'home' && (
            <HomePage 
              round={round} 
              poqBalance={nativeBalance}
              pointBalance={pointBalance}
              priceTicketInPoint={priceTicketInPoint}
              onBuy={handleBuy}
              isLoading={isBuyingTickets || isLoadingLottery}
              currentTicketId={currentTicketId}
              currentLotteryId={currentLotteryId}
              selectedLotteryId={selectedLotteryId}
              onLotteryIdChange={setSelectedLotteryId}
              showPastLottery={showPastLottery}
              onShowPastLotteryChange={setShowPastLottery}
              nativeSymbol={nativeSymbol}
            />
          )}
          {/* History page temporarily disabled - Coming soon */}
          {/* {activeTab === 'history' && <HistoryPage history={history} />} */}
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
              nativeSymbol={nativeSymbol}
            />
          )}
        </main>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

        <Notification message={notification} />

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
