import { ConnectButton } from '@rainbow-me/rainbowkit';

interface HeaderProps {
  poqBalance: bigint;
  symbol: string;
}

export const Header = ({ poqBalance, symbol }: HeaderProps) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-50/80 backdrop-blur-md px-4 py-3 flex justify-between items-center max-w-md mx-auto w-full">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md">
          P
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-800">Poqlotto</span>
      </div>
      <ConnectButton />
    </header>
  );
};

