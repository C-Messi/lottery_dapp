import type { Lottery, Ticket } from "../types/lottery";
import { LotteryStatus } from "../types/lottery";

export const mockCurrentLottery: Lottery = {
  status: LotteryStatus.Open,
  startTime: BigInt(Math.floor(Date.now() / 1000) - 86400), // 1 day ago
  endTime: BigInt(Math.floor(Date.now() / 1000) + 86400), // 1 day from now
  priceTicketInPoq: BigInt("1000000000000000000"), // 1 POQ
  discountDivisor: BigInt(3000),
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

export const mockMyTickets: Ticket[] = [
  { ticketId: BigInt(1001), number: 1234567, claimed: false },
  { ticketId: BigInt(1002), number: 2345678, claimed: false },
  { ticketId: BigInt(1003), number: 3456789, claimed: true },
  { ticketId: BigInt(1004), number: 4567890, claimed: false },
  { ticketId: BigInt(1005), number: 5678901, claimed: false },
];

export const mockPastLotteries: Array<Lottery & { lotteryId: number }> = [
  {
    ...mockCurrentLottery,
    lotteryId: 1,
    status: LotteryStatus.Claimable,
    finalNumber: 1234567,
    endTime: BigInt(Math.floor(Date.now() / 1000) - 86400 * 2),
  },
  {
    ...mockCurrentLottery,
    lotteryId: 2,
    status: LotteryStatus.Claimable,
    finalNumber: 2345678,
    endTime: BigInt(Math.floor(Date.now() / 1000) - 86400 * 3),
  },
];

