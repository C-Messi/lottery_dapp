import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconSparkles } from '../ui/Icons';

interface NumberSelectorProps {
  selected: (number | null)[];
  onSelect: (idx: number, val: number) => void;
  onRandom: () => void;
}

export const NumberSelector = ({ selected, onSelect, onRandom }: NumberSelectorProps) => {
  const { t } = useTranslation();
  const [activeSlot, setActiveSlot] = useState<number>(0);

  const handleNumClick = (num: number) => {
    onSelect(activeSlot, num);
    if (activeSlot < 5) setActiveSlot(activeSlot + 1);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 flex flex-col gap-6">
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-bold text-slate-700 text-lg">{t('buyTickets.yourTicketNumbers')}</h3>
        <button onClick={onRandom} className="text-violet-600 text-sm font-semibold flex items-center gap-1 bg-violet-50 px-3 py-1.5 rounded-full hover:bg-violet-100 transition-colors">
          <IconSparkles className="w-4 h-4" /> {t('buyTickets.generateRandom')}
        </button>
      </div>
      
      <div className="flex justify-between gap-1">
        {selected.map((num, idx) => (
          <button
            key={idx}
            onClick={() => setActiveSlot(idx)}
            className={`w-10 h-12 rounded-xl flex items-center justify-center text-xl font-bold border-2 transition-all duration-200
              ${activeSlot === idx 
                ? 'border-violet-500 bg-violet-50 text-violet-700 -translate-y-1 shadow-md' 
                : num !== null 
                  ? 'border-slate-200 bg-white text-slate-800' 
                  : 'border-slate-100 bg-slate-50 text-slate-300'}`}
          >
            {num !== null ? num : '?'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-5 gap-3">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
          <button
            key={num}
            onClick={() => handleNumClick(num)}
            className="aspect-square rounded-2xl bg-slate-50 hover:bg-slate-100 active:bg-violet-100 active:scale-95 transition-all flex items-center justify-center text-lg font-semibold text-slate-600 shadow-sm border border-slate-100"
          >
            {num}
          </button>
        ))}
      </div>
    </div>
  );
};
