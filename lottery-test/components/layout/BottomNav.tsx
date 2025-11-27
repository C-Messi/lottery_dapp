import { 
  IconTicket, IconHistory, IconGift, IconWallet
} from '../ui/Icons';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (t: string) => void;
}

export const BottomNav = ({ activeTab, setActiveTab }: BottomNavProps) => {
  const tabs = [
    { id: 'home', icon: IconTicket, label: 'Play' },
    { id: 'history', icon: IconHistory, label: 'History' },
    { id: 'rewards', icon: IconGift, label: 'Rewards' },
    { id: 'mytickets', icon: IconWallet, label: 'My Tix' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-200 pb-safe pt-2 px-6 shadow-[0_-5px_20px_rgba(0,0,0,0.03)] z-50">
      <div className="flex justify-between items-end max-w-md mx-auto pb-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-violet-600 -translate-y-1' : 'text-slate-400'}`}
            >
              <div className={`p-2 rounded-2xl transition-all ${isActive ? 'bg-violet-50' : 'bg-transparent'}`}>
                <tab.icon className={`w-6 h-6 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              </div>
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

