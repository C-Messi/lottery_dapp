import React from "react";
import ReactDOM from "react-dom/client";
import { WagmiProvider, http } from "wagmi";
import { defineChain } from "viem";
// import { mainnet, baseSepolia, bscTestnet } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  getDefaultConfig,
  RainbowKitProvider,
  darkTheme,
} from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import App from "./App";

const queryClient = new QueryClient();

// Monad Testnet 自定义链配置
// export const monadTestnet = defineChain({
//   id: 10143,
//   name: "Monad Testnet",
//   nativeCurrency: {
//     decimals: 18,
//     name: "MON",
//     symbol: "MON",
//   },
//   rpcUrls: {
//     default: {
//       http: ["https://testnet-rpc.monad.xyz"],
//     },
//   },
//   blockExplorers: {
//     default: { name: "Monad Explorer", url: "https://testnet.monadexplorer.com" },
//   },
//   testnet: true,
// });

// PopChain 主网 自定义链配置
export const popChain = defineChain({
  id: 7257,
  name: "PopChain",
  nativeCurrency: {
    decimals: 18,
    name: "POP",
    symbol: "POP",
  },
  rpcUrls: {
    default: {
      http: ["https://rpc.popchain.pro"],
    },
  },
  blockExplorers: {
    default: { name: "PopChain Explorer", url: "https://scan.popchain.ai" },
  },
});

// 这里创建 wagmi + rainbowkit 的配置
// To change the chain, update TARGET_CHAIN_ID in config/contracts.ts
// and import/add the corresponding chain object here
export const config = getDefaultConfig({
  appName: "PoqLottery DApp",
  projectId: "c46d6dd8bb4b4c2d56e8bf30f8355883", // 在 WalletConnect Cloud 申请
  // chains: [mainnet, baseSepolia, bscTestnet, monadTestnet, popChain], // Add your target chain here
  chains: [ popChain ], 
  transports: {
    // [mainnet.id]: http(),
    // [baseSepolia.id]: http(), // Add transport for your target chain here
    // [bscTestnet.id]: http(), // BSC Testnet transport
    // [monadTestnet.id]: http(), // Monad Testnet transport
    [popChain.id]: http(), // PopChain transport
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={darkTheme()}>
          <App />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
);

