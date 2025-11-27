import React, { useState, useEffect } from 'react';
import { PastRoundStats } from './types';
import { generateHistory } from './services/mockData';
import { useLottery } from './src/hooks/useLottery';
import { useERC20Balance } from './src/hooks/useERC20';
import { usePoints } from './src/hooks/usePoints';
import { useBuyTickets } from './src/hooks/useBuyTickets';
import { useLotteryData } from './src/hooks/useLotteryData';
import { useNotification } from './src/hooks/useNotification';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { Notification } from './components/layout/Notification';
import { HomePage } from './components/pages/HomePage';
import { HistoryPage } from './components/pages/HistoryPage';
import { RewardsPage } from './components/pages/RewardsPage';
import { MyTicketsPage } from './components/pages/MyTicketsPage';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [history] = useState<PastRoundStats[]>(generateHistory());
  
  // Contract hooks
  const { currentLottery, myTickets, isLoading: isLoadingLottery, buyTickets, currentLotteryId, currentTicketId, isBuyingTickets, isBuyConfirmed } = useLottery();
  const { balance: poqBalance, symbol } = useERC20Balance();
  const { pointBalance, priceTicketInPoint, setInviter, isPending: isSettingInviter } = usePoints();
  const { notification, showNotification } = useNotification();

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
            />
          )}
          {activeTab === 'history' && <HistoryPage history={history} />}
          {activeTab === 'rewards' && (
            <RewardsPage 
              pointBalance={pointBalance}
              priceTicketInPoint={priceTicketInPoint}
              setInviter={setInviter}
              isSettingInviter={isSettingInviter}
            />
          )}
          {activeTab === 'mytickets' && <MyTicketsPage tickets={myTickets} roundId={currentLotteryId} />}
        </main>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

        <Notification message={notification} />

      </div>
    </div>
  );
};

export default App;