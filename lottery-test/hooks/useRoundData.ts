import { useMemo } from 'react';
import { Round } from '../types';
import { LotteryStatus } from '../src/types/lottery';
import type { Lottery } from '../src/types/lottery';

interface UseRoundDataProps {
  currentLottery: Lottery | undefined;
  currentLotteryId: number | undefined;
  priceTicketInPoint: bigint | undefined;
}

export const useRoundData = ({ 
  currentLottery, 
  currentLotteryId, 
  priceTicketInPoint 
}: UseRoundDataProps) => {
  const round: Round = useMemo(() => {
    if (!currentLottery || !currentLotteryId) {
      return {
        id: 0,
        endTime: new Date(Date.now() + 86400000).toISOString(),
        prizePool: 0,
        ticketCount: 0,
        pricePoq: 0,
        pricePoints: 0,
        status: 'close' as const,
      };
    }
    
    return {
      id: currentLotteryId,
      endTime: new Date(Number(currentLottery.endTime) * 1000).toISOString(),
      prizePool: Number(currentLottery.amountCollectedInPoq) / 1e18,
      ticketCount: Number(currentLottery.firstTicketIdNextLottery - currentLottery.firstTicketId),
      pricePoq: Number(currentLottery.priceTicketInPoq) / 1e18,
      pricePoints: priceTicketInPoint ? Number(priceTicketInPoint) : 0,
      status: currentLottery.status === LotteryStatus.Open ? 'open' as const : 'close' as const,
      priceTicketInPoq: currentLottery.priceTicketInPoq,
      amountCollectedInPoq: currentLottery.amountCollectedInPoq,
      firstTicketId: currentLottery.firstTicketId,
      firstTicketIdNextLottery: currentLottery.firstTicketIdNextLottery,
    };
  }, [currentLottery, currentLotteryId, priceTicketInPoint]);

  return { round };
};

