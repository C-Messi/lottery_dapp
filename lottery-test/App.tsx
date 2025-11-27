import React, { useState, useEffect, useCallback } from 'react';
import { 
  IconTicket, IconHistory, IconGift, IconWallet, 
  IconClock, IconSparkles, IconUsers, IconCopy, 
  IconCheck, IconClose, IconPlus, IconMinus, IconSwap, IconTrophy 
} from './components/ui/Icons';
import TicketCard from './components/TicketCard';
import { Round, UserState, Ticket, PastRoundStats } from './types';
import { generateMockRound, generateMockUser, generateHistory } from './services/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// --- Sub-components defined here for single-file constraints but logically separated ---

const BottomNav = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const tabs = [
    { id: 'home', icon: IconTicket, label: 'Play' },
    { id: 'history', icon: IconHistory, label: 'History' },
    { id: 'rewards', icon: IconGift, label: 'Rewards' },
    { id: 'mytickets', icon: IconWallet, label: 'My Tix' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-200 pb-safe pt-2 px-6 shadow-[0_-5px_20px_rgba(0,0,0,0.03)] z-50">
      <div className="flex justify-between items-end max-w-md mx-auto pb-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-violet-600 -translate-y-1' : 'text-slate-400'}`}
            >
              <div className={`p-2 rounded-2xl transition-all ${isActive ? 'bg-violet-50' : 'bg-transparent'}`}>
                <tab.icon className={`w-6 h-6 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              </div>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Header = ({ user }: { user: UserState }) => (
  <header className="sticky top-0 z-40 bg-slate-50/80 backdrop-blur-md px-4 py-3 flex justify-between items-center max-w-md mx-auto w-full">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md">
        P
      </div>
      <span className="font-bold text-xl tracking-tight text-slate-800">Poqlotto</span>
    </div>
    <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
      <div className="flex flex-col items-end leading-none">
        <span className="text-[10px] text-slate-400 font-semibold">BALANCE</span>
        <span className="text-xs font-bold text-slate-700">{user.poqBalance.toLocaleString()} POQ</span>
      </div>
    </div>
  </header>
);

const NumberSelector = ({ selected, onSelect, onRandom }: { selected: (number | null)[], onSelect: (idx: number, val: number) => void, onRandom: () => void }) => {
  const [activeSlot, setActiveSlot] = useState<number>(0);

  const handleNumClick = (num: number) => {
    onSelect(activeSlot, num);
    if (activeSlot < 5) setActiveSlot(activeSlot + 1);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 flex flex-col gap-6">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-slate-700 text-lg">Pick Your Numbers</h3>
        <button onClick={onRandom} className="text-violet-600 text-sm font-semibold flex items-center gap-1 bg-violet-50 px-3 py-1.5 rounded-full hover:bg-violet-100 transition-colors">
          <IconSparkles className="w-4 h-4" /> Random
        </button>
      </div>
      
      {/* Slots */}
      <div className="flex justify-between gap-1">
        {selected.map((num, idx) => (
          <button
            key={idx}
            onClick={() => setActiveSlot(idx)}
            className={`w-10 h-12 rounded-xl flex items-center justify-center text-xl font-bold border-2 transition-all duration-200
              ${activeSlot === idx 
                ? 'border-violet-500 bg-violet-50 text-violet-700 -translate-y-1 shadow-md' 
                : num !== null 
                  ? 'border-slate-200 bg-white text-slate-800' 
                  : 'border-slate-100 bg-slate-50 text-slate-300'}`}
          >
            {num !== null ? num : '?'}
          </button>
        ))}
      </div>

      {/* Numpad */}
      <div className="grid grid-cols-5 gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
          <button
            key={num}
            onClick={() => handleNumClick(num)}
            className="aspect-square rounded-2xl bg-slate-50 hover:bg-slate-100 active:bg-violet-100 active:scale-95 transition-all flex items-center justify-center text-lg font-semibold text-slate-600 shadow-sm border border-slate-100"
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
};

const CountdownTimer = ({ targetDate }: { targetDate: string }) => {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const distance = target - now;

      if (distance < 0) {
        setTimeLeft({ h: 0, m: 0, s: 0 });
      } else {
        setTimeLeft({
          h: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          m: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          s: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div className="flex gap-2 text-center">
      {['h', 'm', 's'].map((unit, i) => (
        <div key={unit} className="flex flex-col items-center">
          <div className="bg-slate-900 text-white w-10 h-10 rounded-lg flex items-center justify-center font-mono font-bold text-lg shadow-lg">
            {/* @ts-ignore */}
            {String(timeLeft[unit]).padStart(2, '0')}
          </div>
          <span className="text-[10px] text-slate-400 font-medium uppercase mt-1">{unit}</span>
        </div>
      ))}
    </div>
  );
};

// --- Page Components ---

const HomePage = ({ 
  round, 
  user, 
  onBuy 
}: { 
  round: Round, 
  user: UserState, 
  onBuy: (nums: number[], count: number, currency: 'poq'|'points') => void 
}) => {
  const [mode, setMode] = useState<'manual' | 'bulk'>('manual');
  const [manualNumbers, setManualNumbers] = useState<(number|null)[]>([null, null, null, null, null, null]);
  const [bulkCount, setBulkCount] = useState(1);
  const [currency, setCurrency] = useState<'poq' | 'points'>('poq');

  const handleManualBuy = () => {
    if (manualNumbers.includes(null)) return; // Validation
    // @ts-ignore
    onBuy(manualNumbers as number[], 1, currency);
    setManualNumbers([null, null, null, null, null, null]); // Reset
  };

  const handleBulkBuy = () => {
    onBuy([], bulkCount, currency);
  };

  const price = currency === 'poq' ? round.pricePoq : round.pricePoints;
  const totalCost = mode === 'manual' ? price : price * bulkCount;
  const canAfford = currency === 'poq' ? user.poqBalance >= totalCost : user.pointsBalance >= totalCost;

  return (
    <div className="px-4 pb-32 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero Card */}
      <div className="relative mt-4 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 rounded-[2rem] p-6 text-white shadow-2xl shadow-violet-200 overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
        <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                <span className={`w-2 h-2 rounded-full ${round.status === 'open' ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`}></span>
                <span className="text-xs font-semibold uppercase tracking-wider">Round #{round.id}</span>
            </div>
            
            <div className="text-center">
                <p className="text-indigo-100 font-medium mb-1">Prize Pot</p>
                <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-md">
                    {round.prizePool.toLocaleString()} <span className="text-2xl opacity-80">POQ</span>
                </h1>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-indigo-400 to-transparent opacity-50 my-1"></div>

            <div className="flex items-center justify-between w-full px-2">
                <div className="flex flex-col items-start">
                    <span className="text-xs text-indigo-200">Draw In</span>
                    <CountdownTimer targetDate={round.endTime} />
                </div>
                <div className="h-10 w-px bg-white/20"></div>
                <div className="flex flex-col items-end">
                     <span className="text-xs text-indigo-200">Tickets Sold</span>
                     <div className="text-2xl font-bold font-mono">{round.ticketCount.toLocaleString()}</div>
                </div>
            </div>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        <div className="flex p-1 bg-slate-200 rounded-2xl">
            <button 
                onClick={() => setMode('manual')}
                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${mode === 'manual' ? 'bg-white shadow-md text-slate-800' : 'text-slate-500'}`}
            >
                Pick Numbers
            </button>
            <button 
                onClick={() => setMode('bulk')}
                className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${mode === 'bulk' ? 'bg-white shadow-md text-slate-800' : 'text-slate-500'}`}
            >
                Lucky Dip
            </button>
        </div>

        {mode === 'manual' ? (
            <NumberSelector 
                selected={manualNumbers} 
                onSelect={(idx, val) => {
                    const newArr = [...manualNumbers];
                    newArr[idx] = val;
                    setManualNumbers(newArr);
                }}
                onRandom={() => {
                   setManualNumbers(Array.from({length: 6}, () => Math.floor(Math.random() * 10)));
                }}
            />
        ) : (
            <div className="bg-white rounded-3xl p-8 shadow-lg border border-slate-100 flex flex-col items-center gap-6">
                 <div className="w-20 h-20 bg-violet-50 rounded-full flex items-center justify-center mb-2">
                     <IconSparkles className="w-10 h-10 text-violet-500" />
                 </div>
                 <div className="text-center">
                     <h3 className="font-bold text-slate-800 text-lg">Bulk Purchase</h3>
                     <p className="text-slate-400 text-sm">Let fate decide your winning numbers</p>
                 </div>
                 <div className="flex items-center gap-6">
                     <button onClick={() => setBulkCount(Math.max(1, bulkCount - 1))} className="w-12 h-12 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-400 hover:border-violet-500 hover:text-violet-500 transition-colors">
                        <IconMinus />
                     </button>
                     <span className="text-3xl font-bold text-slate-800 w-12 text-center">{bulkCount}</span>
                     <button onClick={() => setBulkCount(Math.min(100, bulkCount + 1))} className="w-12 h-12 rounded-full border-2 border-slate-200 flex items-center justify-center text-slate-400 hover:border-violet-500 hover:text-violet-500 transition-colors">
                        <IconPlus />
                     </button>
                 </div>
            </div>
        )}

        {/* Payment & Checkout */}
        <div className="bg-white rounded-3xl p-5 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] border border-slate-100 sticky bottom-24">
             <div className="flex justify-between items-center mb-4 bg-slate-50 p-2 rounded-xl">
                 <div className="flex gap-2">
                    <button onClick={() => setCurrency('poq')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${currency === 'poq' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500'}`}>
                        Pay with POQ
                    </button>
                    <button onClick={() => setCurrency('points')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${currency === 'points' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-500'}`}>
                        Pay with PTS
                    </button>
                 </div>
                 <div className="text-right pr-2">
                     <span className="block text-[10px] text-slate-400 font-bold uppercase">Cost</span>
                     <span className="font-bold text-slate-800">{totalCost.toLocaleString()} {currency === 'poq' ? 'POQ' : 'PTS'}</span>
                 </div>
             </div>

             <button 
                onClick={mode === 'manual' ? handleManualBuy : handleBulkBuy}
                disabled={!canAfford || (mode === 'manual' && manualNumbers.includes(null))}
                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg shadow-violet-200 transition-all active:scale-95 flex items-center justify-center gap-2
                    ${canAfford ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:brightness-110' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
             >
                {canAfford ? (
                    <>
                     <IconTicket className="w-5 h-5" /> Buy {mode === 'manual' ? '1' : bulkCount} Ticket{bulkCount > 1 ? 's' : ''}
                    </>
                ) : 'Insufficient Balance'}
             </button>
        </div>
      </div>
    </div>
  );
};

const HistoryPage = ({ history }: { history: PastRoundStats[] }) => {
  // Process data for charts
  const chartData = history.map(h => ({
      name: `#${h.roundId}`,
      Pool: h.totalPool,
      Winners: h.winnerCount
  })).reverse();

  return (
    <div className="px-4 pb-32 space-y-6 pt-4 animate-in fade-in slide-in-from-right-8 duration-500">
       <h2 className="text-2xl font-bold text-slate-800">Round History</h2>
       
       {/* Analytics */}
       <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 h-64">
           <h3 className="text-sm font-bold text-slate-500 mb-4">Prize Pool Trend</h3>
           <ResponsiveContainer width="100%" height="85%">
               <BarChart data={chartData}>
                   <defs>
                       <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1} />
                           <stop offset="100%" stopColor="#c084fc" stopOpacity={0.8} />
                       </linearGradient>
                   </defs>
                   <XAxis 
                     dataKey="name" 
                     tick={{ fill: '#94a3b8', fontSize: 11 }}
                     tickLine={false}
                     axisLine={false}
                   />
                   <YAxis 
                     tick={{ fill: '#94a3b8', fontSize: 11 }}
                     tickLine={false}
                     axisLine={false}
                     tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                   />
                   <Tooltip 
                     contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                     cursor={{fill: '#f1f5f9'}}
                     formatter={(value: number) => [`${value.toLocaleString()} POQ`, 'Prize Pool']}
                   />
                   <Bar dataKey="Pool" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
               </BarChart>
           </ResponsiveContainer>
       </div>

       {/* List */}
       <div className="space-y-3">
           {history.map(round => (
               <div key={round.roundId} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex justify-between items-center">
                   <div>
                       <div className="flex items-center gap-2 mb-1">
                           <span className="text-sm font-bold text-slate-800">Round #{round.roundId}</span>
                           <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Ended</span>
                       </div>
                       <div className="flex gap-1">
                           {round.winningNumbers.map((n, i) => (
                               <span key={i} className="w-5 h-5 rounded-full bg-slate-800 text-white text-[10px] flex items-center justify-center font-bold">
                                   {n}
                               </span>
                           ))}
                       </div>
                   </div>
                   <div className="text-right">
                       <div className="text-xs text-slate-400">Total Pot</div>
                       <div className="text-violet-600 font-bold">{round.totalPool.toLocaleString()}</div>
                   </div>
               </div>
           ))}
       </div>
    </div>
  );
};

const RewardsPage = ({ user, setUser }: { user: UserState, setUser: any }) => {
    const progressPercent = (user.rebateProgress.current / user.rebateProgress.target) * 100;
    
    return (
        <div className="px-4 pb-32 pt-4 space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
            <h2 className="text-2xl font-bold text-slate-800">Rewards & Referrals</h2>

            {/* Rebate Card */}
            <div className="bg-gradient-to-br from-orange-400 to-pink-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="absolute right-0 top-0 opacity-10 scale-150 transform translate-x-4 -translate-y-4">
                    <IconTrophy size={120} />
                </div>
                
                <h3 className="font-bold text-lg mb-1">Loyalty Rebate</h3>
                <p className="text-orange-100 text-sm mb-6 max-w-[70%]">Buy {user.rebateProgress.target} tickets to earn {user.rebateProgress.rewardAmount} free points!</p>
                
                <div className="relative h-4 bg-black/20 rounded-full overflow-hidden mb-2">
                    <div 
                        className="absolute left-0 top-0 bottom-0 bg-white transition-all duration-1000 ease-out"
                        style={{ width: `${progressPercent}%` }}
                    ></div>
                </div>
                <div className="flex justify-between text-xs font-semibold tracking-wide">
                    <span>{user.rebateProgress.current} tickets</span>
                    <span>Goal: {user.rebateProgress.target}</span>
                </div>
            </div>

            {/* Referral System */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-50 text-blue-500 rounded-full">
                        <IconUsers />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">Invite Friends</h3>
                        <p className="text-xs text-slate-400">Earn 5% of their winnings forever.</p>
                    </div>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex justify-between items-center">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Your Code</span>
                        <span className="text-lg font-bold text-slate-800 tracking-widest">{user.referralCode}</span>
                    </div>
                    <button className="text-violet-600 hover:bg-violet-50 p-2 rounded-lg transition-colors">
                        <IconCopy size={20} />
                    </button>
                </div>

                <div className="pt-2 border-t border-slate-100">
                     <h4 className="text-sm font-bold text-slate-600 mb-2">Set Referrer</h4>
                     <div className="flex gap-2">
                         <input 
                            type="text" 
                            placeholder="Enter friend's address"
                            defaultValue={user.referrer || ''}
                            disabled={!!user.referrer}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-violet-400"
                         />
                         {!user.referrer && (
                             <button className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold">
                                 Save
                             </button>
                         )}
                     </div>
                </div>
            </div>
        </div>
    )
}

const MyTicketsPage = ({ tickets, roundId }: { tickets: Ticket[], roundId: number }) => {
    const currentRoundTickets = tickets.filter(t => t.roundId === roundId);
    const pastTickets = tickets.filter(t => t.roundId !== roundId);

    return (
        <div className="px-4 pb-32 pt-4 space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
             <h2 className="text-2xl font-bold text-slate-800">My Tickets</h2>
             
             {currentRoundTickets.length > 0 && (
                 <div>
                     <h3 className="text-sm font-bold text-slate-500 mb-3 uppercase tracking-wider">Current Round #{roundId}</h3>
                     <div className="grid grid-cols-1 gap-3">
                         {currentRoundTickets.map(t => (
                             <TicketCard key={t.id} ticket={t} />
                         ))}
                     </div>
                 </div>
             )}

             {pastTickets.length > 0 && (
                 <div>
                     <h3 className="text-sm font-bold text-slate-500 mb-3 mt-6 uppercase tracking-wider">Past Rounds</h3>
                     <div className="grid grid-cols-1 gap-3 opacity-80">
                         {pastTickets.map(t => (
                             <TicketCard 
                                key={t.id} 
                                ticket={t} 
                                winningNumbers={[1,2,3,4,5,6]} // Simulating winning numbers for visual demo
                             />
                         ))}
                     </div>
                 </div>
             )}
        </div>
    )
}

// --- Main App Component ---

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState<UserState>(generateMockUser());
  const [round, setRound] = useState<Round>(generateMockRound());
  const [history] = useState<PastRoundStats[]>(generateHistory());
  const [notification, setNotification] = useState<string | null>(null);

  // Mock buying logic
  const handleBuy = (numbers: number[], count: number, currency: 'poq'|'points') => {
    const price = currency === 'poq' ? round.pricePoq : round.pricePoints;
    const total = price * count;

    // Validation handled in UI but double checked here
    if ((currency === 'poq' && user.poqBalance < total) || (currency === 'points' && user.pointsBalance < total)) {
        return;
    }

    // Generate tickets
    const newTickets: Ticket[] = [];
    for(let i=0; i<count; i++) {
        newTickets.push({
            id: `new_${Date.now()}_${i}`,
            roundId: round.id,
            numbers: numbers.length === 6 ? numbers : Array.from({length: 6}, () => Math.floor(Math.random() * 10)),
            purchaseTime: new Date().toISOString()
        });
    }

    // Update State
    setUser(prev => ({
        ...prev,
        poqBalance: currency === 'poq' ? prev.poqBalance - total : prev.poqBalance,
        pointsBalance: currency === 'points' ? prev.pointsBalance - total : prev.pointsBalance,
        tickets: [...newTickets, ...prev.tickets],
        rebateProgress: {
            ...prev.rebateProgress,
            current: prev.rebateProgress.current + count
        }
    }));
    
    setRound(prev => ({
        ...prev,
        prizePool: prev.prizePool + (total * 0.8), // 80% to pool logic
        ticketCount: prev.ticketCount + count
    }));

    showNotification(`Successfully bought ${count} ticket(s)!`);
    setActiveTab('mytickets');
  };

  const showNotification = (msg: string) => {
      setNotification(msg);
      setTimeout(() => setNotification(null), 3000);
  }

  // Handle Rebate Logic Effect
  useEffect(() => {
    if (user.rebateProgress.current >= user.rebateProgress.target) {
        showNotification(`Rebate Unlocked! +${user.rebateProgress.rewardAmount} Points`);
        setUser(prev => ({
            ...prev,
            pointsBalance: prev.pointsBalance + prev.rebateProgress.rewardAmount,
            rebateProgress: {
                current: prev.rebateProgress.current - prev.rebateProgress.target,
                target: prev.rebateProgress.target,
                rewardAmount: prev.rebateProgress.rewardAmount
            }
        }));
    }
  }, [user.rebateProgress.current]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-violet-200">
      <div className="max-w-md mx-auto min-h-screen bg-white sm:shadow-2xl sm:overflow-hidden relative border-x border-slate-100">
        
        <Header user={user} />

        <main className="relative z-10">
          {activeTab === 'home' && <HomePage round={round} user={user} onBuy={handleBuy} />}
          {activeTab === 'history' && <HistoryPage history={history} />}
          {activeTab === 'rewards' && <RewardsPage user={user} setUser={setUser} />}
          {activeTab === 'mytickets' && <MyTicketsPage tickets={user.tickets} roundId={round.id} />}
        </main>

        <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Floating Notification */}
        <div className={`fixed top-20 left-1/2 -translate-x-1/2 max-w-xs w-full px-4 transition-all duration-500 z-50 ${notification ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
             <div className="bg-slate-900/90 backdrop-blur text-white text-sm font-semibold py-3 px-4 rounded-xl shadow-xl flex items-center justify-center gap-2">
                 <IconCheck className="text-emerald-400 w-4 h-4" />
                 {notification}
             </div>
        </div>

      </div>
    </div>
  );
};

export default App;