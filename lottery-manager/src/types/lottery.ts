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
  discountDivisor: bigint;
  rewardsBreakdown: bigint[];
  treasuryFee: bigint;
  poqPerBracket: bigint[];
  countWinnersPerBracket: bigint[];
  firstTicketId: bigint;
  firstTicketIdNextLottery: bigint;
  amountCollectedInPoq: bigint;
  finalNumber: number;
}

