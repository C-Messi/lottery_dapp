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

