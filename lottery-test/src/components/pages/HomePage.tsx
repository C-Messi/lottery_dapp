import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Round } from '../../types';
import { formatPoq, getTimeRemaining } from '../../utils/format';
import { IconTicket, IconSparkles, IconPlus, IconMinus } from '../ui/Icons';
import { NumberSelector } from '../common/NumberSelector';
import { CountdownTimer } from '../common/CountdownTimer';
import { LotteryStatus } from '../../types';
import { useLotteryInfo } from '../../hooks/useLotteryContract';

interface HomePageProps {
  round: Round;
  poqBalance: bigint;
  pointBalance: bigint;
  priceTicketInPoint: bigint | undefined;
  onBuy: (nums: number[], count: number, currency: 'poq'|'points') => Promise<void>;
  isLoading: boolean;
  currentTicketId?: bigint;
  currentLotteryId?: number;
  selectedLotteryId?: number;
  onLotteryIdChange?: (lotteryId: number | undefined) => void;
  showPastLottery?: boolean;
  onShowPastLotteryChange?: (show: boolean) => void;
  nativeSymbol?: string;
}

const formatFinalNumber = (finalNumber: number): string => {
  const numberStr = finalNumber.toString().padStart(7, "0");
  const lastSix = numberStr.slice(1);
  const reversed = lastSix.split("").reverse().join("");
  return reversed;
};

const getStatusTextKey = (status: number | undefined): string => {
  if (status === undefined) return 'status.pending';
  switch (status) {
    case LotteryStatus.Pending: return 'status.pending';
    case LotteryStatus.Open: return 'status.open';
    case LotteryStatus.Close: return 'status.close';
    case LotteryStatus.Claimable: return 'status.claimable';
    default: return 'status.pending';
  }
};

const getStatusColor = (status: number | undefined): string => {
  if (status === undefined) return 'bg-slate-400';
  switch (status) {
    case LotteryStatus.Pending: return 'bg-yellow-400';
    case LotteryStatus.Open: return 'bg-emerald-400';
    case LotteryStatus.Close: return 'bg-red-400';
    case LotteryStatus.Claimable: return 'bg-blue-400';
    default: return 'bg-slate-400';
  }
};

export const HomePage = ({ 
  round, 
  poqBalance,
  pointBalance,
  priceTicketInPoint,
  onBuy,
  isLoading,
  currentTicketId,
  currentLotteryId,
  selectedLotteryId,
  onLotteryIdChange,
  showPastLottery = false,
  onShowPastLotteryChange,
  nativeSymbol = ''
}: HomePageProps) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'manual' | 'bulk'>('manual');
  const [manualNumbers, setManualNumbers] = useState<(number|null)[]>([null, null, null, null, null, null]);
  const [bulkCount, setBulkCount] = useState(1);
  const [currency, setCurrency] = useState<'poq' | 'points'>('poq');

  const effectiveSelectedLotteryId = selectedLotteryId !== undefined ? selectedLotteryId : currentLotteryId;
  const { lottery: pastLottery } = useLotteryInfo(
    showPastLottery && effectiveSelectedLotteryId !== undefined && effectiveSelectedLotteryId !== currentLotteryId 
      ? effectiveSelectedLotteryId 
      : undefined
  );

  const isPastLottery = showPastLottery && pastLottery !== undefined;
  const displayLotteryId = showPastLottery && effectiveSelectedLotteryId !== currentLotteryId ? effectiveSelectedLotteryId : round.id;

  const pastLotteryIds: number[] = [];
  if (currentLotteryId !== undefined && currentLotteryId > 0) {
    for (let i = 0; i < currentLotteryId; i++) {
      pastLotteryIds.push(i);
    }
  }

  const handleTogglePastLottery = () => {
    if (!showPastLottery) {
      if (currentLotteryId !== undefined && currentLotteryId > 0) {
        const newLotteryId = currentLotteryId - 1;
        if (onLotteryIdChange) onLotteryIdChange(newLotteryId);
      }
    } else {
      if (onLotteryIdChange && currentLotteryId !== undefined) onLotteryIdChange(currentLotteryId);
    }
    if (onShowPastLotteryChange) onShowPastLotteryChange(!showPastLottery);
  };

  const handlePastLotteryChange = (lotteryId: number) => {
    if (onLotteryIdChange) onLotteryIdChange(lotteryId);
  };

  const handleManualBuy = async () => {
    if (manualNumbers.includes(null)) return;
    await onBuy(manualNumbers as number[], 1, currency);
    setManualNumbers([null, null, null, null, null, null]);
  };

  const handleBulkBuy = async () => {
    await onBuy([], bulkCount, currency);
  };

  const pricePoq = round.priceTicketInPoq ? Number(round.priceTicketInPoq) / 1e18 : 0;
  const pricePoints = priceTicketInPoint ? Number(priceTicketInPoint) : 0;
  const price = currency === 'poq' ? pricePoq : pricePoints;
  const totalCost = mode === 'manual' ? price : price * bulkCount;
  const poqBalanceNum = Number(poqBalance) / 1e18;
  const pointBalanceNum = Number(pointBalance);
  const canAfford = currency === 'poq' ? poqBalanceNum >= totalCost : pointBalanceNum >= totalCost;

  const displayPrizePool = isPastLottery && pastLottery ? pastLottery.amountCollectedInPoq : round.amountCollectedInPoq;
  const displayPriceTicket = isPastLottery && pastLottery ? pastLottery.priceTicketInPoq : round.priceTicketInPoq;
  const displayStatus = isPastLottery && pastLottery ? pastLottery.status : round.lotteryStatus;
  const displayEndTime = isPastLottery && pastLottery ? pastLottery.endTime : (round.firstTicketIdNextLottery && round.firstTicketId ? BigInt(Math.floor(new Date(round.endTime).getTime() / 1000)) : BigInt(0));
  const displayFinalNumber = isPastLottery && pastLottery ? pastLottery.finalNumber : round.finalNumber;

  let totalTickets = 0;
  if (isPastLottery && pastLottery) {
    if (pastLottery.firstTicketIdNextLottery != null && pastLottery.firstTicketId != null) {
      totalTickets = Number(pastLottery.firstTicketIdNextLottery - pastLottery.firstTicketId);
    }
  } else if (round.status === 'claimable' || round.status === 'close') {
    if (round.firstTicketIdNextLottery != null && round.firstTicketId != null) {
      totalTickets = Number(round.firstTicketIdNextLottery - round.firstTicketId);
    }
  } else {
    if (currentTicketId != null && round.firstTicketId != null) {
      totalTickets = Number(currentTicketId - round.firstTicketId);
    }
  }

  const isCurrentLotteryOpen = round.lotteryStatus === LotteryStatus.Open;
  const currentEndTime = round.firstTicketIdNextLottery && round.firstTicketId ? BigInt(Math.floor(new Date(round.endTime).getTime() / 1000)) : BigInt(0);
  const currentTimeRemaining = getTimeRemaining(currentEndTime);
  const isTimeNotEnded = currentTimeRemaining.days > 0 || currentTimeRemaining.hours > 0 || currentTimeRemaining.minutes > 0 || currentTimeRemaining.seconds > 0;
  const canBuyTicket = isCurrentLotteryOpen && isTimeNotEnded;

  const isClaimable = isPastLottery ? (pastLottery?.status === LotteryStatus.Claimable) : (round.status === 'claimable');
  const isFinished = isPastLottery ? (pastLottery?.status === LotteryStatus.Close || pastLottery?.status === LotteryStatus.Claimable) : (round.status === 'close' || round.status === 'claimable');
  // 历史轮次即使 finalNumber 为 0 也显示 "000000"，当前轮次 Open/Close 状态显示 "?"
  const winningNumber = isPastLottery 
    ? formatFinalNumber(displayFinalNumber ?? 0)
    : (displayFinalNumber !== undefined && displayFinalNumber !== 0 ? formatFinalNumber(displayFinalNumber) : null);
  const showQuestionMarks = !isPastLottery && !winningNumber && (displayStatus === LotteryStatus.Open || displayStatus === LotteryStatus.Close);

  return (
    <div className="px-4 pb-32 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className={`relative mt-4 rounded-[2rem] p-6 text-white shadow-2xl overflow-hidden ${isPastLottery ? 'bg-gradient-to-br from-slate-600 via-slate-700 to-slate-800 shadow-slate-200' : 'bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 shadow-violet-200'}`}>
        <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
        <div className="relative z-10 flex flex-col items-center gap-4">
            <div className="flex items-center justify-between w-full">
              <button onClick={handleTogglePastLottery} className="text-xs bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 hover:bg-white/20 transition-colors">
                {showPastLottery ? `← ${t('lotteryCard.current')}` : `${t('lotteryCard.past')} →`}
              </button>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                  <span className={`w-2 h-2 rounded-full ${!isPastLottery && round.status === 'open' ? 'bg-emerald-400 animate-pulse' : isClaimable ? 'bg-blue-400' : 'bg-red-400'}`}></span>
                  <span className="text-xs font-semibold uppercase tracking-wider">{t('lotteryCard.round', { id: displayLotteryId })}</span>
                  {displayStatus !== undefined && (
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${getStatusColor(displayStatus)} text-white`}>
                      {t(getStatusTextKey(displayStatus))}
                    </span>
                  )}
              </div>
            </div>

            {showPastLottery && pastLotteryIds.length > 0 && (
              <div className="w-full">
                <select
                  value={effectiveSelectedLotteryId ?? ''}
                  onChange={(e) => handlePastLotteryChange(Number(e.target.value))}
                  className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-3 py-2 text-sm text-white outline-none"
                >
                  {pastLotteryIds.map((id) => (
                    <option key={id} value={id} className="text-slate-800">Round #{id}</option>
                  ))}
                </select>
              </div>
            )}
            
            <div className="text-center">
                <p className={`font-medium mb-1 ${isPastLottery ? 'text-slate-300' : 'text-indigo-100'}`}>{t('lotteryCard.prizePool')}</p>
                <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-md">
                    {displayPrizePool ? formatPoq(displayPrizePool).replace(' POQ', '') : '0'} {nativeSymbol && <span className="text-2xl opacity-80">{nativeSymbol}</span>}
                </h1>
                <p className={`text-sm mt-1 ${isPastLottery ? 'text-slate-400' : 'text-indigo-200'}`}>
                  {t('lotteryCard.ticketPrice')}: {displayPriceTicket ? formatPoq(displayPriceTicket).replace(' POQ', '') : '0'}{nativeSymbol ? ` ${nativeSymbol}` : ''}
                </p>
            </div>

            <div className="w-full h-px bg-gradient-to-r from-transparent via-indigo-400 to-transparent opacity-50 my-1"></div>

            {isPastLottery || isFinished ? (
              <div className="flex flex-col items-center gap-4 w-full">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 w-full">
                  <div className="text-center mb-3">
                    <span className="text-xs text-indigo-200 font-semibold uppercase tracking-wider">{t('lotteryCard.winningNumber')}</span>
                    <div className="flex justify-center gap-2 mt-2">
                      {showQuestionMarks ? (
                        Array.from({ length: 6 }).map((_, idx) => (
                          <div key={idx} className="w-10 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center text-2xl font-bold text-white/50 border-2 border-white/30">
                            ?
                          </div>
                        ))
                      ) : (
                        (winningNumber || '000000').split('').map((digit, idx) => (
                          <div key={idx} className="w-10 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center text-2xl font-bold text-white border-2 border-white/30">
                            {digit}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-white/20">
                    <span className="text-xs text-indigo-200">{t('lotteryCard.totalTickets')}</span>
                    <span className="text-lg font-bold font-mono">{totalTickets.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between w-full px-2">
                <div className="flex flex-col items-start">
                    <span className="text-xs text-indigo-200">{t('lotteryCard.timeRemaining')}</span>
                    {round.firstTicketIdNextLottery && round.firstTicketId ? (
                      <CountdownTimer endTime={BigInt(Math.floor(new Date(round.endTime).getTime() / 1000))} />
                    ) : (
                      <div className="text-xs">--:--:--</div>
                    )}
                </div>
                <div className="h-10 w-px bg-white/20"></div>
                <div className="flex flex-col items-end">
                     <span className="text-xs text-indigo-200">{t('lotteryCard.totalTickets')}</span>
                     <div className="text-2xl font-bold font-mono">{totalTickets > 0 ? totalTickets.toLocaleString() : '0'}</div>
                </div>
              </div>
            )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex p-1 bg-slate-200 rounded-2xl">
            <button onClick={() => setMode('manual')} className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${mode === 'manual' ? 'bg-white shadow-md text-slate-800' : 'text-slate-500'}`}>
                {t('buyTickets.yourTicketNumbers')}
            </button>
            <button onClick={() => setMode('bulk')} className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${mode === 'bulk' ? 'bg-white shadow-md text-slate-800' : 'text-slate-500'}`}>
                {t('buyTickets.generateRandom')}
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
                     <h3 className="font-bold text-slate-800 text-lg">{t('buyTickets.numberOfTickets')}</h3>
                     <p className="text-slate-400 text-sm">{t('buyTickets.clickToGenerate')}</p>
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

        <div className="bg-white rounded-3xl p-5 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] border border-slate-100 sticky bottom-24">
             <div className="flex justify-between items-center mb-4 bg-slate-50 p-2 rounded-xl">
                 <div className="flex gap-2">
                    <button onClick={() => setCurrency('poq')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${currency === 'poq' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500'}`}>
                        {nativeSymbol || 'Token'}
                    </button>
                    <button onClick={() => setCurrency('points')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${currency === 'points' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-500'}`}>
                        {t('buyTickets.points')}
                    </button>
                 </div>
                 <div className="text-right pr-2">
                     <span className="block text-[10px] text-slate-400 font-bold uppercase">{t('buyTickets.totalCost')}</span>
                     <span className="font-bold text-slate-800">{totalCost.toLocaleString()} {currency === 'poq' ? (nativeSymbol || '') : 'PTS'}</span>
                 </div>
             </div>

             <button 
                onClick={mode === 'manual' ? handleManualBuy : handleBulkBuy}
                disabled={isLoading || !canAfford || !canBuyTicket || (mode === 'manual' && manualNumbers.includes(null))}
                className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg shadow-violet-200 transition-all active:scale-95 flex items-center justify-center gap-2
                    ${canAfford && canBuyTicket && !isLoading ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:brightness-110' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}`}
             >
                {isLoading ? t('buyTickets.processing') : !canBuyTicket ? t('buyTickets.onlyWhenOpen') : canAfford ? (
                    <><IconTicket className="w-5 h-5" /> {t('buyTickets.buyMultiple', { count: mode === 'manual' ? 1 : bulkCount })}</>
                ) : currency === 'poq' 
                    ? t('buyTickets.insufficientBalance', { required: totalCost, balance: poqBalanceNum, symbol: nativeSymbol || 'Token' })
                    : t('buyTickets.insufficientPoints', { required: totalCost, balance: pointBalanceNum })}
             </button>
        </div>
      </div>
    </div>
  );
};
