import { ConnectButton } from '@rainbow-me/rainbowkit';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  poqBalance: bigint;
  symbol: string;
}

export const Header = ({ poqBalance, symbol }: HeaderProps) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-50/80 backdrop-blur-md px-4 py-3 flex justify-between items-center max-w-md mx-auto w-full">
      <div className="flex items-center gap-2">
        <img 
          src="/logo2.jpg" 
          alt="Poqlotto Logo" 
          className="w-8 h-8 rounded-lg shadow-md object-cover"
        />
        <span className="font-bold text-xl tracking-tight text-slate-800">Poqlotto</span>
      </div>
      <div className="flex items-center gap-3">
        <LanguageSwitcher />
        <ConnectButton accountStatus="avatar" chainStatus="none" showBalance={true} />
      </div>
    </header>
  );
};
