import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconTicket, IconPredict, IconGift, IconWallet } from '../ui/Icons';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (t: string) => void;
}

export const BottomNav = ({ activeTab, setActiveTab }: BottomNavProps) => {
  const { t } = useTranslation();
  const [showComingSoon, setShowComingSoon] = useState(false);
  
  const tabs = [
    { id: 'home', icon: IconTicket, label: t('nav.roundPool'), disabled: false },
    { id: 'mytickets', icon: IconWallet, label: t('nav.myTickets'), disabled: false },
    { id: 'rewards', icon: IconGift, label: t('nav.points'), disabled: false },
    { id: 'predict', icon: IconPredict, label: t('nav.predict'), disabled: true },
  ];

  const handleTabClick = (tabId: string, disabled: boolean) => {
    if (disabled) {
      setShowComingSoon(true);
      setTimeout(() => setShowComingSoon(false), 2000);
    } else {
      setActiveTab(tabId);
    }
  };

  return (
    <>
      {/* Coming Soon Toast */}
      {showComingSoon && (
        <div className="fixed inset-0 flex items-center justify-center z-[100] pointer-events-none">
          <div className="bg-slate-900/90 backdrop-blur text-white text-lg font-semibold py-4 px-8 rounded-full shadow-xl">
            {t('nav.comingSoon')}
          </div>
        </div>
      )}
      
      <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-200 pb-safe pt-2 px-6 shadow-[0_-5px_20px_rgba(0,0,0,0.03)] z-50">
        <div className="flex justify-between items-end max-w-md mx-auto pb-4">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id, tab.disabled)}
                className={`flex flex-col items-center gap-1 transition-all duration-300 ${isActive ? 'text-violet-600 -translate-y-1' : 'text-slate-400'} ${tab.disabled ? 'opacity-50' : ''}`}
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
    </>
  );
};
