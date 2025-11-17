import { LotteryStatus } from "../types/lottery";

export const formatAddress = (address: string): string => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatPoq = (amount: bigint): string => {
  const divisor = BigInt("1000000000000000000"); // 1e18
  const whole = amount / divisor;
  const remainder = amount % divisor;
  const decimals = Number(remainder) / Number(divisor);
  return `${whole.toString()}.${decimals.toFixed(3).slice(2)} POQ`;
};

export const formatTicketNumber = (number: number): string => {
  // Convert to string and pad to 7 digits
  const numberStr = number.toString().padStart(7, "0");
  // Get the last 6 digits, reverse them, and display
  const lastSix = numberStr.slice(1); // Get digits 2-7 (indices 1-6)
  const reversed = lastSix.split("").reverse().join("");
  return reversed;
};

export const getStatusText = (status: LotteryStatus): string => {
  switch (status) {
    case LotteryStatus.Pending:
      return "Pending";
    case LotteryStatus.Open:
      return "Open";
    case LotteryStatus.Close:
      return "Close";
    case LotteryStatus.Claimable:
      return "Claimable";
    default:
      return "Unknown";
  }
};

export const getTimeRemaining = (endTime: bigint): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} => {
  const now = BigInt(Math.floor(Date.now() / 1000));
  const remaining = Number(endTime - now);
  
  if (remaining <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;

  return { days, hours, minutes, seconds };
};

/**
 * Calculate the bracket (number of matching digits from the front)
 * @param ticketNumber - The ticket number as displayed to user (7 digits, 1000000-1999999)
 * @param winningNumber - The winning number (7 digits, 1000000-1999999)
 * @returns The bracket (0-5), where:
 *   - 0 means 1 digit match
 *   - 1 means 2 digits match
 *   - 2 means 3 digits match
 *   - 3 means 4 digits match
 *   - 4 means 5 digits match
 *   - 5 means 6 digits match
 *   Returns -1 if no match
 * 
 * Note: This calculates matching from front to back in the user-displayed format.
 * Since the contract stores numbers in reversed format (last 6 digits reversed),
 * and the contract matches from the end, we need to:
 * 1. Convert to contract format (remove first digit, reverse last 6)
 * 2. Match from the end in contract format (which equals front-to-back in user format)
 * 3. Convert to contract bracket format (0-5 for 1-6 matches)
 */
export const calculateBracket = (ticketNumber: number, winningNumber: number): number => {
  // Convert to string and pad to 7 digits
  const ticketStr = ticketNumber.toString().padStart(7, "0");
  const winningStr = winningNumber.toString().padStart(7, "0");
  
  // Get the last 6 digits (indices 1-6) - these are the digits that matter for matching
  // User sees: 1234567 -> last 6: 234567
  const ticketLastSix = ticketStr.slice(1); // Get digits 2-7 (indices 1-6)
  const winningLastSix = winningStr.slice(1);
  
  // Reverse to match contract storage format
  // Contract stores: 234567 -> 765432
  const ticketReversed = ticketLastSix.split("").reverse().join("");
  const winningReversed = winningLastSix.split("").reverse().join("");
  
  // Count matching digits from the front (position 0) in reversed format
  // This corresponds to front-to-back matching in the user-displayed format
  // Example: 
  //   User sees: 1234567 vs 1234999
  //   Last 6:    234567 vs 234999
  //   Reversed:  765432 vs 999432
  //   Match from front: positions 0,1,2 match (digits 7,6,5) -> 3 matches
  //   In user view: positions 1,2,3 match (digits 2,3,4) -> front-to-back match = 3
  let matchCount = 0;
  for (let i = 0; i < 6; i++) {
    if (ticketReversed[i] === winningReversed[i]) {
      matchCount++;
    } else {
      break;
    }
  }
  
  // Convert to contract bracket format: 0-5 for 1-6 matches
  // matchCount 0 -> bracket -1 (no match)
  // matchCount 1 -> bracket 0 (1 digit match)
  // matchCount 2 -> bracket 1 (2 digits match)
  // ...
  // matchCount 6 -> bracket 5 (6 digits match)
  return matchCount > 0 ? matchCount - 1 : -1;
};

