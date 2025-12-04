import React from 'react';
import ReactDOM from 'react-dom/client';
import { WagmiProvider, http } from "wagmi";
// import { mainnet, baseSepolia, bscTestnet } from "wagmi/chains";
import {  baseSepolia } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  getDefaultConfig,
  RainbowKitProvider,
  darkTheme,
} from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import App from './App';

const queryClient = new QueryClient();

// 这里创建 wagmi + rainbowkit 的配置
// To change the chain, update TARGET_CHAIN_ID in src/config/contracts.ts
// and import/add the corresponding chain object here
const wagmiConfig = getDefaultConfig({
  appName: "PoqLottery Test",
  projectId: "YOUR_WALLETCONNECT_PROJECT_ID", // 在 WalletConnect Cloud 申请
  // chains: [mainnet, baseSepolia, bscTestnet], // Add your target chain here
  chains: [baseSepolia], // Add your target chain here
  transports: {
    // [mainnet.id]: http(),
    [baseSepolia.id]: http(), // Add transport for your target chain here
    // [bscTestnet.id]: http(), // BSC Testnet transport
  },
});

export const config = wagmiConfig;

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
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