import type { Lottery, ContractTicket } from "../types";
import { LotteryStatus } from "../types";

export const mockCurrentLottery: Lottery = {
  status: LotteryStatus.Open,
  startTime: BigInt(Math.floor(Date.now() / 1000) - 86400), // 1 day ago
  endTime: BigInt(Math.floor(Date.now() / 1000) + 86400), // 1 day from now
  priceTicketInPoq: BigInt("1000000000000000000"), // 1 POQ
  rewardsBreakdown: [
    BigInt(200), // 1 matching: 2%
    BigInt(300), // 2 matching: 3%
    BigInt(500), // 3 matching: 5%
    BigInt(1000), // 4 matching: 10%
    BigInt(2000), // 5 matching: 20%
    BigInt(5000), // 6 matching: 50%
  ],
  treasuryFee: BigInt(500), // 5%
  poqPerBracket: [
    BigInt("10000000000000000000"), // 10 POQ
    BigInt("50000000000000000000"), // 50 POQ
    BigInt("100000000000000000000"), // 100 POQ
    BigInt("500000000000000000000"), // 500 POQ
    BigInt("2000000000000000000000"), // 2000 POQ
    BigInt("10000000000000000000000"), // 10000 POQ
  ],
  countWinnersPerBracket: [
    BigInt(10),
    BigInt(5),
    BigInt(3),
    BigInt(2),
    BigInt(1),
    BigInt(0),
  ],
  firstTicketId: BigInt(1000),
  firstTicketIdNextLottery: BigInt(2000),
  amountCollectedInPoq: BigInt("5000000000000000000000"), // 5000 POQ
  finalNumber: 0,
};

export const mockMyTickets: ContractTicket[] = [
  { ticketId: BigInt(1001), number: 1234567, claimed: false },
  { ticketId: BigInt(1002), number: 2345678, claimed: false },
  { ticketId: BigInt(1003), number: 3456789, claimed: true },
  { ticketId: BigInt(1004), number: 4567890, claimed: false },
  { ticketId: BigInt(1005), number: 5678901, claimed: false },
];


import { PastRoundStats } from "../types";

export const generateHistory = (): PastRoundStats[] => {
  return Array.from({ length: 10 }).map((_, i) => ({
    roundId: 401 - i,
    winnerCount: Math.floor(Math.random() * 50) + 1,
    totalPool: Math.floor(Math.random() * 1000000) + 500000,
    winningNumbers: Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)),
  }));
};
