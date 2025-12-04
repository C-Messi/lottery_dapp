import { useState, useMemo, useEffect } from 'react';
import { usePublicClient } from 'wagmi';
import { formatTicketNumber, formatPoq, calculateBracket } from '../../src/utils/format';
import { useUserTickets, useLotteryInfo } from '../../src/hooks/useLotteryContract';
import { LOTTERY_CONTRACT_ADDRESS, LOTTERY_ABI } from '../../src/contracts/lotteryContract';
import { LotteryStatus } from '../../src/types/lottery';

interface MyTicketsPageProps {
  tickets: Array<{ ticketId: bigint, number: number, claimed: boolean }>;
  roundId: number | undefined;
  selectedLotteryId?: number;
  currentLotteryId?: number;
  onClaim: (lotteryId: number, ticketIds: bigint[], brackets: number[]) => void;
  isClaiming?: boolean;
  claimError?: Error | null;
}

export const MyTicketsPage = ({ 
  tickets, 
  roundId, 
  selectedLotteryId, 
  currentLotteryId,
  onClaim,
  isClaiming,
  claimError
}: MyTicketsPageProps) => {
  const [totalReward, setTotalReward] = useState<bigint | undefined>(undefined);
  const [isCalculating, setIsCalculating] = useState(false);
  const publicClient = usePublicClient();

  // Use selectedLotteryId from props, fallback to currentLotteryId
  const effectiveLotteryId = selectedLotteryId !== undefined ? selectedLotteryId : currentLotteryId;

  // Get tickets for selected lottery
  const { ticketIds, numbers, statuses, isLoading: isLoadingTickets } = useUserTickets(effectiveLotteryId);

  // Get lottery info to get winning number
  const { lottery: selectedLottery } = useLotteryInfo(effectiveLotteryId);

  // Reset total reward when lottery ID changes
  useEffect(() => {
    setTotalReward(undefined);
  }, [effectiveLotteryId]);

  // Convert to display tickets
  const displayTickets = useMemo(() => {
    if (effectiveLotteryId === currentLotteryId) {
      // Use props tickets for current lottery
      return tickets;
    }

    if (!ticketIds || !numbers || !statuses || ticketIds.length === 0) {
      return [];
    }

    return ticketIds.map((ticketId, index) => {
      const ticketIdValue = typeof ticketId === 'bigint' ? ticketId : BigInt(String(ticketId));
      const numberValue = typeof numbers[index] === 'number' ? numbers[index] : Number(numbers[index]);
      return {
        ticketId: ticketIdValue,
        number: numberValue,
        claimed: statuses[index] || false,
      };
    });
  }, [effectiveLotteryId, currentLotteryId, ticketIds, numbers, statuses, tickets]);

  const unclaimedTickets = displayTickets.filter((t) => !t.claimed);

  // Calculate winning tickets (unclaimed tickets with bracket >= 0)
  const unclaimedWinningTickets = useMemo(() => {
    if (!selectedLottery || selectedLottery.finalNumber === 0) {
      return [];
    }

    const winningNumber = selectedLottery.finalNumber;
    return unclaimedTickets.filter((ticket) => {
      const bracket = calculateBracket(ticket.number, winningNumber);
      return bracket >= 0;
    });
  }, [unclaimedTickets, selectedLottery]);

  // Get ticket status
  const getTicketStatus = (ticket: { ticketId: bigint; number: number; claimed: boolean }): { text: string; className: string } => {
    if (ticket.claimed) {
      return { text: 'Claimed', className: 'bg-slate-100 text-slate-500' };
    }

    if (selectedLottery && selectedLottery.status === LotteryStatus.Claimable && selectedLottery.finalNumber > 0) {
      const bracket = calculateBracket(ticket.number, selectedLottery.finalNumber);
      if (bracket < 0) {
        return { text: 'Unlucky', className: 'bg-red-100 text-red-600' };
      } else {
        return { text: 'Claimable', className: 'bg-emerald-100 text-emerald-600' };
      }
    }

    return { text: 'Active', className: 'bg-blue-100 text-blue-600' };
  };

  const handleClaim = () => {
    if (!effectiveLotteryId || !selectedLottery || unclaimedWinningTickets.length === 0) {
      return;
    }

    const winningNumber = selectedLottery.finalNumber;
    if (winningNumber === 0) return;

    const ticketsToClaim: Array<{ ticketId: bigint; bracket: number }> = [];
    for (const ticket of unclaimedWinningTickets) {
      const bracket = calculateBracket(ticket.number, winningNumber);
      if (bracket >= 0) {
        ticketsToClaim.push({ ticketId: ticket.ticketId, bracket });
      }
    }

    if (ticketsToClaim.length === 0) return;

    const ticketIdsToClaim = ticketsToClaim.map((t) => t.ticketId);
    const brackets = ticketsToClaim.map((t) => t.bracket);
    onClaim(effectiveLotteryId, ticketIdsToClaim, brackets);
  };

  const handleCalculateRewards = async () => {
    if (!effectiveLotteryId || !selectedLottery || displayTickets.length === 0 || !publicClient) {
      return;
    }

    setIsCalculating(true);
    setTotalReward(undefined);

    try {
      const winningNumber = selectedLottery.finalNumber;
      if (winningNumber === 0) {
        setTotalReward(BigInt(0));
        setIsCalculating(false);
        return;
      }

      let total = BigInt(0);

      for (const ticket of displayTickets) {
        const bracket = calculateBracket(ticket.number, winningNumber);

        if (bracket >= 0) {
          try {
            const reward = await (publicClient as any).readContract({
              address: LOTTERY_CONTRACT_ADDRESS,
              abi: LOTTERY_ABI,
              functionName: 'viewRewardsForTicketId',
              args: [BigInt(effectiveLotteryId), ticket.ticketId, bracket],
            });

            if (reward) {
              const rewardValue = typeof reward === 'bigint' ? reward : BigInt(String(reward));
              total += rewardValue;
            }
          } catch (error) {
            console.error(`Error calculating reward for ticket ${ticket.ticketId}:`, error);
          }
        }
      }

      setTotalReward(total);
    } catch (error) {
      console.error('Error calculating total rewards:', error);
      setTotalReward(BigInt(0));
    } finally {
      setIsCalculating(false);
    }
  };

  const isLotteryClaimable = selectedLottery && selectedLottery.status === LotteryStatus.Claimable && selectedLottery.finalNumber > 0;

  return (
    <div className="px-4 pb-32 pt-4 space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">My Tickets</h2>
        {unclaimedWinningTickets.length > 0 && (
          <button
            onClick={handleClaim}
            disabled={isClaiming || !effectiveLotteryId || !selectedLottery || selectedLottery.finalNumber === 0}
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-bold text-sm shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isClaiming ? 'Claiming...' : `Claim All (${unclaimedWinningTickets.length})`}
          </button>
        )}
      </div>

      {claimError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-600 text-sm">
          Claim failed: {claimError.message}
        </div>
      )}

      {/* Calculate Rewards Button */}
      {isLotteryClaimable && displayTickets.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <button
            onClick={handleCalculateRewards}
            disabled={isCalculating}
            className="w-full py-3 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl font-bold text-sm shadow-lg disabled:opacity-50"
          >
            {isCalculating ? 'Calculating...' : 'Calculate Rewards'}
          </button>
          {totalReward !== undefined && (
            <div className="mt-3 text-center">
              <span className="text-sm text-slate-500">Total Rewards: </span>
              <span className="text-lg font-bold text-emerald-600">{formatPoq(totalReward)}</span>
            </div>
          )}
        </div>
      )}

      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
        Round #{effectiveLotteryId ?? 'N/A'} ({displayTickets.length} tickets)
      </h3>

      {isLoadingTickets ? (
        <div className="text-center py-12 text-slate-400">Loading tickets...</div>
      ) : displayTickets.length === 0 ? (
        <div className="text-center py-12 text-slate-400">No tickets found</div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {displayTickets.map((t) => {
            const status = getTicketStatus(t);
            return (
              <div
                key={t.ticketId.toString()}
                className={`bg-white rounded-xl p-4 shadow-sm border border-slate-100 ${t.claimed ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400 font-medium w-16">#{t.ticketId.toString().slice(-6)}</span>
                  <div className="flex gap-1.5 flex-1 justify-center">
                    {formatTicketNumber(t.number).split('').map((num, idx) => (
                      <div
                        key={idx}
                        className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-lg text-slate-700"
                      >
                        {num}
                      </div>
                    ))}
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold w-20 text-center ${status.className}`}>
                    {status.text}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
