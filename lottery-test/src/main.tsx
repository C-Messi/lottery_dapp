import React from 'react';
import ReactDOM from 'react-dom/client';
import { WagmiProvider, http } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  getDefaultConfig,
  RainbowKitProvider,
  darkTheme,
} from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import App from './App';
import './index.css';
import './i18n/config';

const queryClient = new QueryClient();

// To change the chain, update TARGET_CHAIN_ID in src/config/contracts.ts
// and import/add the corresponding chain object here
const wagmiConfig = getDefaultConfig({
  appName: "PoqLottery Test",
  projectId: "YOUR_WALLETCONNECT_PROJECT_ID",
  chains: [baseSepolia],
  transports: {
    [baseSepolia.id]: http(),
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
