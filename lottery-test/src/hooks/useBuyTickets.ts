import { useCallback } from 'react';
import { useAccount } from 'wagmi';

interface UseBuyTicketsProps {
  buyTickets: (numbers: number[], isPoint: boolean) => Promise<void>;
  currentLotteryId: number | undefined;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export const useBuyTickets = ({ 
  buyTickets, 
  currentLotteryId, 
  onSuccess, 
  onError 
}: UseBuyTicketsProps) => {
  const { isConnected } = useAccount();

  const handleBuy = useCallback(async (
    numbers: number[], 
    count: number, 
    currency: 'poq' | 'points'
  ) => {
    if (!isConnected || !currentLotteryId) {
      onError?.('Please connect your wallet');
      return;
    }

    try {
      const isPoint = currency === 'points';
      
      // Generate ticket numbers
      const ticketNumbers: number[] = [];
      for (let i = 0; i < count; i++) {
        if (numbers.length === 6) {
          // Manual selection - convert to contract format
          const numStr = '1' + numbers.join('').padEnd(6, '0');
          const reversed = numStr.slice(1).split('').reverse().join('');
          ticketNumbers.push(parseInt('1' + reversed));
        } else {
          // Random generation
          const randomNums = Array.from({length: 6}, () => Math.floor(Math.random() * 10));
          const numStr = '1' + randomNums.join('');
          const reversed = numStr.slice(1).split('').reverse().join('');
          ticketNumbers.push(parseInt('1' + reversed));
        }
      }

      await buyTickets(ticketNumbers, isPoint);
      onSuccess?.();
    } catch (error: any) {
      onError?.(error?.message || 'Failed to buy tickets');
    }
  }, [isConnected, currentLotteryId, buyTickets, onSuccess, onError]);

  return { handleBuy };
};

