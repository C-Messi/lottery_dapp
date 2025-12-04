export type TicketStatus = 'matched' | 'lost' | 'pending';

export interface Ticket {
  id: string;
  roundId: number;
  numbers: number[];
  purchaseTime: string;
  isWinner?: boolean;
  matchCount?: number;
  prize?: string;
}

export type RoundStatus = 'open' | 'close' | 'claimable';

export interface Round {
  id: number;
  endTime: string;
  prizePool: number;
  ticketCount: number;
  pricePoq: number;
  pricePoints: number;
  status: RoundStatus;
  winningNumbers?: number[];
  priceTicketInPoq?: bigint;
  amountCollectedInPoq?: bigint;
  firstTicketId?: bigint;
  firstTicketIdNextLottery?: bigint;
  finalNumber?: number;
  lotteryStatus?: number;
}

export interface UserState {
  address: string;
  poqBalance: number;
  pointsBalance: number;
  tickets: Ticket[];
  referralCode: string;
  referrer: string | null;
  rebateProgress: {
    current: number;
    target: number;
    rewardAmount: number;
  };
}

export interface PastRoundStats {
  roundId: number;
  winnerCount: number;
  totalPool: number;
  winningNumbers: number[];
}

export type LotteryStatus = 0 | 1 | 2 | 3;

export const LotteryStatus = {
  Pending: 0 as const,
  Open: 1 as const,
  Close: 2 as const,
  Claimable: 3 as const,
} as const;

export interface Lottery {
  status: LotteryStatus;
  startTime: bigint;
  endTime: bigint;
  priceTicketInPoq: bigint;
  rewardsBreakdown: bigint[];
  treasuryFee: bigint;
  poqPerBracket: bigint[];
  countWinnersPerBracket: bigint[];
  firstTicketId: bigint;
  firstTicketIdNextLottery: bigint;
  amountCollectedInPoq: bigint;
  finalNumber: number;
}

export interface ContractTicket {
  ticketId: bigint;
  number: number;
  claimed: boolean;
}

export interface UserTicketInfo {
  ticketIds: bigint[];
  numbers: number[];
  statuses: boolean[];
}
