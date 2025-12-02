import { useState } from "react";
import { usePoints } from "../hooks/usePoints";
import { useAccount } from "wagmi";
import { formatAddress } from "../utils/format";
import "./PointsSystem.css";

export const PointsSystem = () => {
  const { address } = useAccount();
  const {
    pointBalance,
    inviter,
    priceTicketInPoint,
    rewardInviterPoint,
    rewardInviterNumTicket,
    inviteTicketBalance,
    remainingTicketsForReward,
    setInviter,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    refetchAll,
  } = usePoints();

  const [inviterAddress, setInviterAddress] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const handleSetInviter = async () => {
    if (!inviterAddress) {
      setErrorMessage("Please enter an inviter address");
      return;
    }

    if (!inviterAddress.startsWith("0x") || inviterAddress.length !== 42) {
      setErrorMessage("Invalid address format. Must start with 0x and be 42 characters long.");
      return;
    }

    if (inviterAddress.toLowerCase() === address?.toLowerCase()) {
      setErrorMessage("You cannot set yourself as inviter");
      return;
    }

    setErrorMessage(null);
    try {
      await setInviter(inviterAddress as `0x${string}`);
      setInviterAddress("");
      setTimeout(() => {
        refetchAll();
      }, 2000);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to set inviter";
      setErrorMessage(errorMsg);
    }
  };

  const hasInviter = inviter && inviter !== "0x0000000000000000000000000000000000000000";

  const handleCopyInviteLink = async () => {
    if (!address) return;
    
    const baseUrl = window.location.origin + window.location.pathname;
    const inviteLink = `${baseUrl}?InviteAddress=${address}`;
    
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error("Failed to copy invite link:", err);
      setErrorMessage("Failed to copy invite link");
    }
  };

  return (
    <div className="points-system">
      <h3>Points System</h3>
      
      <div className="points-info">
        <div className="points-balance">
          <div className="points-label">Your Points Balance</div>
          <div className="points-value">{pointBalance.toString()}</div>
        </div>

        <div className="points-params">
          <div className="param-item">
            <span className="param-label">Points per Ticket:</span>
            <span className="param-value">
              {priceTicketInPoint !== undefined ? priceTicketInPoint.toString() : "Loading..."}
            </span>
          </div>
          <div className="param-item">
            <span className="param-label">Reward per Referral:</span>
            <span className="param-value">
              {rewardInviterPoint !== undefined ? rewardInviterPoint.toString() : "Loading..."}
            </span>
          </div>
          <div className="param-item">
            <span className="param-label">Tickets for Reward:</span>
            <span className="param-value">
              {rewardInviterNumTicket !== undefined ? rewardInviterNumTicket.toString() : "Loading..."}
            </span>
          </div>
          <div className="param-item">
            <span className="param-label">Your Invite Tickets:</span>
            <span className="param-value">
              {inviteTicketBalance !== undefined ? inviteTicketBalance.toString() : "Loading..."}
            </span>
          </div>
          <div className="param-item">
            <span className="param-label">Remaining for Reward:</span>
            <span className="param-value">
              {remainingTicketsForReward !== undefined ? remainingTicketsForReward.toString() : "Loading..."}
            </span>
          </div>
        </div>
      </div>

      <div className="inviter-section">
        <h4>Inviter</h4>
        
        {/* My Invite Link Section */}
        {address && (
          <div className="my-invite-link">
            <div className="invite-link-label">My Invite Link</div>
            <div className="invite-link-container">
              <div className="invite-link-display">
                {`${window.location.origin}${window.location.pathname}?InviteAddress=${address}`}
              </div>
              <button 
                className="copy-link-button"
                onClick={handleCopyInviteLink}
                title="Copy Invite Link"
              >
                {copySuccess ? "✓" : "📋"}
              </button>
            </div>
            {copySuccess && (
              <div className="copy-success-message">
                Link copied to clipboard!
              </div>
            )}
          </div>
        )}
        
        {hasInviter ? (
          <div className="inviter-display">
            <div className="inviter-label">Your Inviter:</div>
            <div className="inviter-address">{formatAddress(inviter)}</div>
            <div className="inviter-note">✓ Inviter already set</div>
          </div>
        ) : (
          <div className="inviter-setup">
            <div className="form-group">
              <label>Set Inviter Address:</label>
              <input
                type="text"
                value={inviterAddress}
                onChange={(e) => setInviterAddress(e.target.value)}
                placeholder="0x..."
                disabled={isPending || isConfirming}
              />
              <small>Enter the address of the user who invited you</small>
            </div>
            <button
              onClick={handleSetInviter}
              disabled={isPending || isConfirming || !inviterAddress}
              className="set-inviter-button"
            >
              {isPending || isConfirming ? "Processing..." : "Set Inviter"}
            </button>
          </div>
        )}
      </div>

      {(error || errorMessage) && (
        <div className="error-message">
          {error?.message || errorMessage}
        </div>
      )}

      {isConfirmed && (
        <div className="success-message">
          Inviter set successfully!
        </div>
      )}

      <button className="refresh-button" onClick={refetchAll}>
        Refresh
      </button>
    </div>
  );
};

