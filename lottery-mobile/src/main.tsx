import React from "react";
import ReactDOM from "react-dom/client";
import { WagmiProvider, http } from "wagmi";
import { mainnet, baseSepolia, bscTestnet } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  getDefaultConfig,
  RainbowKitProvider,
  darkTheme,
} from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import "./i18n/config";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient();

// 这里创建 wagmi + rainbowkit 的配置
// To change the chain, update TARGET_CHAIN_ID in config/contracts.ts
// and import/add the corresponding chain object here
const wagmiConfig = getDefaultConfig({
  appName: "PoqLottery Mobile",
  projectId: "c46d6dd8bb4b4c2d56e8bf30f8355883", // 在 WalletConnect Cloud 申请
  chains: [mainnet, baseSepolia, bscTestnet], // Add your target chain here
  transports: {
    [mainnet.id]: http(),
    [baseSepolia.id]: http(), // Add transport for your target chain here
    [bscTestnet.id]: http(), // BSC Testnet transport
  },
});

export const config = wagmiConfig;

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider theme={darkTheme()}>
          <App />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
);

