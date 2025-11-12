import { useReadContract, useWriteContract, useAccount, useWaitForTransactionReceipt } from "wagmi";
import { ERC20_CONTRACT_ADDRESS, ERC20_ABI } from "../contracts/erc20Contract";
import { baseSepolia } from "wagmi/chains";

// Hook to get ERC20 token balance
export const useERC20Balance = () => {
  const { address } = useAccount();

  const { data: balance, isLoading, error, refetch } = useReadContract({
    address: ERC20_CONTRACT_ADDRESS,
    abi: ERC20_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: baseSepolia.id,
    query: {
      enabled: !!address,
    },
  });

  const { data: decimals } = useReadContract({
    address: ERC20_CONTRACT_ADDRESS,
    abi: ERC20_ABI,
    functionName: "decimals",
    chainId: baseSepolia.id,
  });

  const { data: symbol } = useReadContract({
    address: ERC20_CONTRACT_ADDRESS,
    abi: ERC20_ABI,
    functionName: "symbol",
    chainId: baseSepolia.id,
  });

  return {
    balance: balance || BigInt(0),
    decimals: decimals || 18,
    symbol: symbol || "TOKEN",
    isLoading,
    error,
    refetch,
  };
};

// Hook to check allowance
export const useERC20Allowance = (spender: string | undefined) => {
  const { address } = useAccount();

  const { data: allowance, isLoading, error, refetch } = useReadContract({
    address: ERC20_CONTRACT_ADDRESS,
    abi: ERC20_ABI,
    functionName: "allowance",
    args: address && spender ? [address, spender] : undefined,
    chainId: baseSepolia.id,
    query: {
      enabled: !!address && !!spender,
    },
  });

  return {
    allowance: allowance || BigInt(0),
    isLoading,
    error,
    refetch,
  };
};

// Hook to approve ERC20 tokens
export const useERC20Approve = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransactionReceipt({
    hash,
  });

  const approve = async (spender: string, amount: bigint) => {
    return writeContract({
      address: ERC20_CONTRACT_ADDRESS,
      abi: ERC20_ABI,
      functionName: "approve",
      args: [spender, amount],
      chainId: baseSepolia.id,
    });
  };

  return {
    approve,
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error,
  };
};

