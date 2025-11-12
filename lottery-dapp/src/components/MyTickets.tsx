import type { Ticket } from "../types/lottery";
import { formatTicketNumber } from "../utils/format";
import "./MyTickets.css";

interface MyTicketsProps {
  tickets: Ticket[];
  onClaim: (ticketIds: bigint[]) => void;
}

export const MyTickets = ({ tickets, onClaim }: MyTicketsProps) => {
  const unclaimedTickets = tickets.filter((t) => !t.claimed);

  const handleClaim = () => {
    const ticketIds = unclaimedTickets.map((t) => t.ticketId);
    if (ticketIds.length > 0) {
      onClaim(ticketIds);
    }
  };

  if (tickets.length === 0) {
    return (
      <div className="my-tickets">
        <h3>My Tickets</h3>
        <div className="empty-tickets">
          <p>You don't have any tickets yet.</p>
          <p>Buy tickets to participate in the lottery!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-tickets">
      <div className="my-tickets-header">
        <h3>My Tickets ({tickets.length})</h3>
        {unclaimedTickets.length > 0 && (
          <button className="claim-button" onClick={handleClaim}>
            Claim All ({unclaimedTickets.length})
          </button>
        )}
      </div>

      <div className="tickets-grid">
        {tickets.map((ticket) => (
          <div
            key={ticket.ticketId.toString()}
            className={`ticket-card ${ticket.claimed ? "claimed" : ""}`}
          >
            <div className="ticket-id">#{ticket.ticketId.toString()}</div>
            <div className="ticket-number">{formatTicketNumber(ticket.number)}</div>
            <div className={`ticket-status ${ticket.claimed ? "claimed" : "active"}`}>
              {ticket.claimed ? "Claimed" : "Active"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

