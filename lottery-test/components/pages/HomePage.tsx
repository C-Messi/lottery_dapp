import { useState } from 'react';
import { Round } from '../../types';
import { formatPoq } from '../../src/utils/format';
import { IconTicket, IconSparkles, IconPlus, IconMinus } from '../ui/Icons';
import { NumberSelector } from '../common/NumberSelector';
import { CountdownTimer } from '../common/CountdownTimer';
import { LotteryStatus } from '../../src/types/lottery';

interface HomePageProps {
  round: Round;
  poqBalance: bigint;
  pointBalance: bigint;
  priceTicketInPoint: bigint | undefined;
  onBuy: (nums: number[], count: number, currency: 'poq'|'points') => Promise<void>;
  isLoading: boolean;
  currentTicketId?: bigint;
}

/**
 * Format final number for display: remove first digit and reverse the last 6 digits
 * @param finalNumber - The final number from contract (7 digits, 1000000-1999999)
 * @returns Formatted string for display
 */
const formatFinalNumber = (finalNumber: number): string => {
  const numberStr = finalNumber.toString().padStart(7, "0");
  // Get the last 6 digits (indices 1-6), reverse them
  const lastSix = numberStr.slice(1);
  const reversed = lastSix.split("").reverse().join("");
  return reversed;
};

const getStatusText = (status: number | undefined): string => {
  if (status === undefined) return 'Unknown';
  switch (status) {
    case LotteryStatus.Pending:
      return 'Pending';
    case LotteryStatus.Open:
      return 'Open';
    case LotteryStatus.Close:
      return 'Close';
    case LotteryStatus.Claimable:
      return 'Claimable';
    default:
      return 'Unknown';
  }
};

const getStatusColor = (status: number | undefined): string => {
  if (status === undefined) return 'bg-slate-400';
  switch (status) {
    case LotteryStatus.Pending:
      return 'bg-yellow-400';
    case LotteryStatus.Open:
      return 'bg-emerald-400';
    case LotteryStatus.Close:
      return 'bg-red-400';
    case LotteryStatus.Claimable:
      return 'bg-blue-400';
    default:
      return 'bg-slate-400';
  }
};

export const HomePage = ({ 
  round, 
  poqBalance,
  pointBalance,
  priceTicketInPoint,
  onBuy,
  isLoading,
  currentTicketId
}: HomePageProps) => {
  const [mode, setMode] = useState<'manual' | 'bulk'>('manual');
  const [manualNumbers, setManualNumbers] = useState<(number|null)[]>([null, null, null, null, null, null]);
  const [bulkCount, setBulkCount] = useState(1);
  const [currency, setCurrency] = useState<'poq' | 'points'>('poq');

  const handleManualBuy = async () => {
    if (manualNumbers.includes(null)) return;
    await onBuy(manualNumbers as number[], 1, currency);
    setManualNumbers([null, null, null, null, null, null]);
  };

  const handleBulkBuy = async () => {
    await onBuy([], bulkCount, currency);
  };

  const pricePoq = Number(round.priceTicketInPoq) / 1e18;
  const pricePoints = priceTicketInPoint ? Number(priceTicketInPoint) : 0;
  const price = currency === 'poq' ? pricePoq : pricePoints;
  const totalCost = mode === 'manual' ? price : price * bulkCount;
  const poqBalanceNum = Number(poqBalance) / 1e18;
  const pointBalanceNum = Number(pointBalance);
  const canAfford = currency === 'poq' ? poqBalanceNum >= totalCost : pointBalanceNum >= totalCost;

  // Calculate total tickets
  // For current lottery: currentTicketId - firstTicketId
  // For past/claimable lottery: firstTicketIdNextLottery - firstTicketId
  let totalTickets = 0;
  if (round.status === 'claimable' || round.status === 'close') {
    // For finished lottery, use firstTicketIdNextLottery - firstTicketId
    if (round.firstTicketIdNextLottery != null && round.firstTicketId != null) {
      totalTickets = Number(round.firstTicketIdNextLottery - round.firstTicketId);
    }
  } else {
    // For current lottery, use currentTicketId - firstTicketId
    if (currentTicketId != null && round.firstTicketId != null) {
      totalTickets = Number(currentTicketId - round.firstTicketId);
    }
  }

  const isClaimable = round.status === 'claimable';
  const winningNumber = round.finalNumber !== undefined ? formatFinalNumber(round.finalNumber) : null;

  return (
    <div className="px-4 pb-32 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero Card */}
      <div className="relative mt-4 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 rounded-[2rem] p-6 text-white shadow-2xl shadow-violet-200 overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
        <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                <span className={`w-2 h-2 rounded-full ${round.status === 'open' ? 'bg-emerald-400 animate-pulse' : round.status === 'claimable' ? 'bg-blue-400' : 'bg-red-400'}`}></span>
                <span className="text-xs font-semibold uppercase tracking-wider">Round #{round.id}</span>
                {round.lotteryStatus !== undefined && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${getStatusColor(round.lotteryStatus)} text-white`}>
                    {getStatusText(round.lotteryStatus)}
                  </span>
                )}
            </div>
            
            <div className="text-center">
                <p className="text-indigo-100 font-medium mb-1">Prize Pot</p>
                <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-md">
                    {round.amountCollectedInPoq 
                      ? formatPoq(round.amountCollectedInPoq).replace(' POQ', '') 
                      : '0'} <span className="text-2xl opacity-80">POQ</span>
                </h1>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-indigo-400 to-transparent opacity-50 my-1"></div>

            {isClaimable && winningNumber ? (
              // Claimable state: show winning number and total tickets
              <div className="flex flex-col items-center gap-4 w-full">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 w-full">
                  <div className="text-center mb-3">
                    <span className="text-xs text-indigo-200 font-semibold uppercase tracking-wider">Winning Number</span>
                    <div className="flex justify-center gap-2 mt-2">
                      {winningNumber.split('').map((digit, idx) => (
                        <div key={idx} className="w-10 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center text-2xl font-bold text-white border-2 border-white/30">
                          {digit}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/20">
                    <span className="text-xs text-indigo-200">Total Tickets</span>
                    <span className="text-lg font-bold font-mono">{totalTickets.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ) : (
              // Normal state: show countdown and tickets sold
              <div className="flex items-center justify-between w-full px-2">
                <div className="flex flex-col items-start">
                    <span className="text-xs text-indigo-200">Draw In</span>
                    {round.firstTicketIdNextLottery && round.firstTicketId ? (
                      <CountdownTimer endTime={BigInt(Math.floor(new Date(round.endTime).getTime() / 1000))} />
                    ) : (
                      <div className="text-xs">--:--:--</div>
                    )}
                </div>
                <div className="h-10 w-px bg-white/20"></div>
                <div className="flex flex-col items-end">
                     <span className="text-xs text-indigo-200">Tickets Sold</span>
                     <div className="text-2xl font-bold font-mono">
                       {totalTickets > 0 ? totalTickets.toLocaleString() : '0'}
                     </div>
                </div>
              </div>
            )}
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
                disabled={isLoading || !canAfford || (mode === 'manual' && manualNumbers.includes(null))}
                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg shadow-violet-200 transition-all active:scale-95 flex items-center justify-center gap-2
                    ${canAfford && !isLoading ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:brightness-110' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
             >
                {isLoading ? 'Processing...' : canAfford ? (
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

