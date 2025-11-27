import { Ticket } from '../../types';
import { formatTicketNumber } from '../../src/utils/format';
import TicketCard from '../TicketCard';

interface MyTicketsPageProps {
  tickets: Array<{ ticketId: bigint, number: number, claimed: boolean }>;
  roundId: number | undefined;
}

export const MyTicketsPage = ({ tickets, roundId }: MyTicketsPageProps) => {
    // Convert contract tickets to UI format
    const uiTickets: Ticket[] = tickets.map(t => ({
        id: t.ticketId.toString(),
        roundId: roundId || 0,
        numbers: formatTicketNumber(t.number).split('').map(Number),
        purchaseTime: new Date().toISOString(),
        isWinner: false,
        matchCount: 0,
    }));

    const currentRoundTickets = uiTickets.filter(t => t.roundId === (roundId || 0));
    const pastTickets: Ticket[] = []; // Past tickets would need to be fetched separately

    return (
        <div className="px-4 pb-32 pt-4 space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
             <h2 className="text-2xl font-bold text-slate-800">My Tickets</h2>
             
             {currentRoundTickets.length > 0 && (
                 <div>
                     <h3 className="text-sm font-bold text-slate-500 mb-3 uppercase tracking-wider">Current Round #{roundId || 'N/A'}</h3>
                     <div className="grid grid-cols-1 gap-3">
                         {currentRoundTickets.map(t => (
                             <TicketCard key={t.id} ticket={t} />
                         ))}
                     </div>
                 </div>
             )}

             {pastTickets.length > 0 && (
                 <div>
                     <h3 className="text-sm font-bold text-slate-500 mb-3 mt-6 uppercase tracking-wider">Past Rounds</h3>
                     <div className="grid grid-cols-1 gap-3 opacity-80">
                         {pastTickets.map(t => (
                             <TicketCard 
                                key={t.id} 
                                ticket={t} 
                                winningNumbers={[1,2,3,4,5,6]}
                             />
                         ))}
                     </div>
                 </div>
             )}

             {currentRoundTickets.length === 0 && pastTickets.length === 0 && (
                 <div className="text-center py-12 text-slate-400">
                     No tickets found
                 </div>
             )}
        </div>
    );
};

