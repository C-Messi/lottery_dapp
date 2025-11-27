import { useMemo } from 'react';
import { Round } from '../../types';
import { LotteryStatus } from '../types/lottery';
import type { Lottery } from '../types/lottery';

interface UseLotteryDataProps {
  currentLottery: Lottery | undefined;
  currentLotteryId: number | undefined;
  priceTicketInPoint: bigint | undefined;
}

export const useLotteryData = ({
  currentLottery,
  currentLotteryId,
  priceTicketInPoint,
}: UseLotteryDataProps) => {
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
    
    // Determine status
    let status: 'open' | 'close' | 'claimable' = 'close';
    if (currentLottery.status === LotteryStatus.Open) {
      status = 'open';
    } else if (currentLottery.status === LotteryStatus.Claimable) {
      status = 'claimable';
    }
    
    return {
      id: currentLotteryId,
      endTime: new Date(Number(currentLottery.endTime) * 1000).toISOString(),
      prizePool: Number(currentLottery.amountCollectedInPoq) / 1e18,
      ticketCount: Number(currentLottery.firstTicketIdNextLottery - currentLottery.firstTicketId),
      pricePoq: Number(currentLottery.priceTicketInPoq) / 1e18,
      pricePoints: priceTicketInPoint ? Number(priceTicketInPoint) : 0,
      status,
      priceTicketInPoq: currentLottery.priceTicketInPoq,
      amountCollectedInPoq: currentLottery.amountCollectedInPoq,
      firstTicketId: currentLottery.firstTicketId,
      firstTicketIdNextLottery: currentLottery.firstTicketIdNextLottery,
      finalNumber: currentLottery.finalNumber,
      lotteryStatus: currentLottery.status,
    };
  }, [currentLottery, currentLotteryId, priceTicketInPoint]);

  return { round };
};

