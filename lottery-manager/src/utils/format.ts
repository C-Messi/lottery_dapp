/**
 * Format POP amount (assuming 18 decimals)
 */
export const formatPoq = (amount: bigint, decimals: number = 18): string => {
  const divisor = BigInt(10 ** decimals);
  const whole = amount / divisor;
  const remainder = amount % divisor;
  const decimalsStr = remainder.toString().padStart(decimals, "0");
  const trimmed = decimalsStr.replace(/\.?0+$/, "");
  return trimmed ? `${whole}.${trimmed}` : whole.toString();
};

/**
 * Format address to show first 6 and last 4 characters
 */
export const formatAddress = (address: string): string => {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

/**
 * Get status text
 */
export const getStatusText = (status: number): string => {
  switch (status) {
    case 0:
      return "Pending";
    case 1:
      return "Open";
    case 2:
      return "Close";
    case 3:
      return "Claimable";
    default:
      return "Unknown";
  }
};

/**
 * Format timestamp to readable date
 */
export const formatDate = (timestamp: bigint): string => {
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleString();
};

/**
 * Parse POP amount to bigint (assuming 18 decimals)
 */
export const parsePoq = (amount: string, decimals: number = 18): bigint => {
  const [whole, decimal = ""] = amount.split(".");
  const wholePart = BigInt(whole || "0");
  const decimalPart = BigInt((decimal.padEnd(decimals, "0").slice(0, decimals) || "0"));
  return wholePart * BigInt(10 ** decimals) + decimalPart;
};

