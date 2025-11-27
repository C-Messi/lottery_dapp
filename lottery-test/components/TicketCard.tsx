import React from 'react';
import { Ticket } from '../types';
import { IconTrophy } from './ui/Icons';

interface TicketCardProps {
  ticket: Ticket;
  winningNumbers?: number[];
}

const TicketCard: React.FC<TicketCardProps> = ({ ticket, winningNumbers }) => {
  // Logic to determine color of each ball based on match
  const getBallStatus = (num: number, index: number) => {
    if (!winningNumbers) return 'neutral';
    
    // In this lottery, matches must be sequential from the start (left to right)
    // If index 0 matches, we check 1. If 0 doesn't match, nothing else matters for the grand prize logic usually,
    // but visually we might just show exact position matches or strict sequential matches.
    // Let's assume strict sequential matching for highlighting "Active" wins.
    
    // Check if all previous numbers matched
    let previousMatched = true;
    for(let i = 0; i < index; i++) {
        if (ticket.numbers[i] !== winningNumbers[i]) {
            previousMatched = false;
            break;
        }
    }

    if (previousMatched && num === winningNumbers[index]) {
        return 'matched';
    }
    return 'unmatched';
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex flex-col gap-3 relative overflow-hidden">
      <div className="flex justify-between items-center text-xs text-slate-400 font-medium">
        <span>#{ticket.id.slice(-6).toUpperCase()}</span>
        <span>{new Date(ticket.purchaseTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
      </div>

      <div className="flex justify-between items-center gap-1">
        {ticket.numbers.map((num, idx) => {
          const status = getBallStatus(num, idx);
          let bgClass = 'bg-slate-100 text-slate-500';
          if (status === 'matched') bgClass = 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-md scale-110';
          // If we have winning numbers but it didn't match, dim it
          if (winningNumbers && status === 'unmatched') bgClass = 'bg-slate-50 text-slate-300';

          return (
            <div 
              key={idx} 
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 ${bgClass}`}
            >
              {num}
            </div>
          );
        })}
      </div>

      {winningNumbers && ticket.matchCount && ticket.matchCount > 0 && (
         <div className="absolute top-0 right-0 bg-yellow-400 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg shadow-sm flex items-center gap-1">
             <IconTrophy className="w-3 h-3" />
             WINNER
         </div>
      )}
    </div>
  );
};

export default TicketCard;