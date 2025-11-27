import { Round, Ticket, UserState, PastRoundStats } from '../types';

export const generateMockRound = (): Round => ({
  id: 402,
  endTime: new Date(Date.now() + 1000 * 60 * 60 * 5).toISOString(), // 5 hours from now
  prizePool: 1250000,
  ticketCount: 8432,
  pricePoq: 50,
  pricePoints: 500,
  status: 'open',
});

export const generateMockUser = (): UserState => ({
  address: '0x71C...9A23',
  poqBalance: 24500,
  pointsBalance: 3200,
  tickets: [
    { id: 'tkt_01', roundId: 402, numbers: [1, 5, 2, 9, 3, 0], purchaseTime: new Date(Date.now() - 100000).toISOString() },
    { id: 'tkt_02', roundId: 402, numbers: [0, 4, 4, 1, 8, 2], purchaseTime: new Date(Date.now() - 200000).toISOString() },
    { id: 'tkt_03', roundId: 402, numbers: [9, 1, 2, 3, 4, 5], purchaseTime: new Date(Date.now() - 300000).toISOString() },
  ],
  referralCode: 'LUCKY88',
  referrer: null,
  rebateProgress: {
    current: 7,
    target: 10,
    rewardAmount: 100
  }
});

export const generateHistory = (): PastRoundStats[] => {
    return Array.from({ length: 10 }).map((_, i) => ({
        roundId: 401 - i,
        winnerCount: Math.floor(Math.random() * 50) + 1,
        totalPool: Math.floor(Math.random() * 1000000) + 500000,
        winningNumbers: Array.from({length: 6}, () => Math.floor(Math.random() * 10)),
    }));
};