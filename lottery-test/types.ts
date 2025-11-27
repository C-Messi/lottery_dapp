export type TicketStatus = 'matched' | 'lost' | 'pending';

export interface Ticket {
  id: string;
  roundId: number;
  numbers: number[]; // Array of 6 numbers
  purchaseTime: string;
  isWinner?: boolean;
  matchCount?: number; // How many numbers matched from start
  prize?: string;
}

export type RoundStatus = 'open' | 'close' | 'claimable';

export interface Round {
  id: number;
  endTime: string; // ISO string
  prizePool: number;
  ticketCount: number;
  pricePoq: number;
  pricePoints: number;
  status: RoundStatus;
  winningNumbers?: number[]; // Only if closed/claimable
}

export interface UserState {
  address: string;
  poqBalance: number;
  pointsBalance: number;
  tickets: Ticket[];
  referralCode: string;
  referrer: string | null;
  rebateProgress: {
    current: number; // Current tickets bought towards rebate
    target: number; // Target to trigger rebate
    rewardAmount: number; // Points reward
  };
}

export interface PastRoundStats {
  roundId: number;
  winnerCount: number;
  totalPool: number;
  winningNumbers: number[];
}
