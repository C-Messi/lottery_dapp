import { useState } from "react";
import { useTranslation } from "react-i18next";
import { usePoints } from "../hooks/usePoints";
import { useAccount } from "wagmi";
import { formatAddress } from "../utils/format";
import "./PointsSystem.css";

export const PointsSystem = () => {
  const { t } = useTranslation();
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
      setErrorMessage(t("pointsSystem.errors.enterAddress"));
      return;
    }

    if (!inviterAddress.startsWith("0x") || inviterAddress.length !== 42) {
      setErrorMessage(t("pointsSystem.errors.invalidFormat"));
      return;
    }

    if (inviterAddress.toLowerCase() === address?.toLowerCase()) {
      setErrorMessage(t("pointsSystem.errors.cannotSetSelf"));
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
      const errorMsg = err instanceof Error ? err.message : t("pointsSystem.errors.failedToSet");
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
      setErrorMessage(t("pointsSystem.errors.failedToCopy"));
    }
  };

  return (
    <div className="points-system">
      <h3>{t("pointsSystem.title")}</h3>
      
      <div className="points-info">
        <div className="points-balance">
          <div className="points-label">{t("pointsSystem.yourPointsBalance")}</div>
          <div className="points-value">{pointBalance.toString()}</div>
        </div>

        <div className="points-params">
          <div className="param-item">
            <span className="param-label">{t("pointsSystem.pointsPerTicket")}</span>
            <span className="param-value">
              {priceTicketInPoint !== undefined ? priceTicketInPoint.toString() : t("pointsSystem.loading")}
            </span>
          </div>
          <div className="param-item">
            <span className="param-label">{t("pointsSystem.rewardPerReferral")}</span>
            <span className="param-value">
              {rewardInviterPoint !== undefined ? rewardInviterPoint.toString() : t("pointsSystem.loading")}
            </span>
          </div>
          <div className="param-item">
            <span className="param-label">{t("pointsSystem.ticketsForReward")}</span>
            <span className="param-value">
              {rewardInviterNumTicket !== undefined ? rewardInviterNumTicket.toString() : t("pointsSystem.loading")}
            </span>
          </div>
          <div className="param-item">
            <span className="param-label">{t("pointsSystem.yourInviteTickets")}</span>
            <span className="param-value">
              {inviteTicketBalance !== undefined ? inviteTicketBalance.toString() : t("pointsSystem.loading")}
            </span>
          </div>
          <div className="param-item">
            <span className="param-label">{t("pointsSystem.remainingForReward")}</span>
            <span className="param-value">
              {remainingTicketsForReward !== undefined ? remainingTicketsForReward.toString() : t("pointsSystem.loading")}
            </span>
          </div>
        </div>
      </div>

      <div className="inviter-section">
        <h4>{t("pointsSystem.inviter")}</h4>
        
        {/* My Invite Link Section */}
        {address && (
          <div className="my-invite-link">
            <div className="invite-link-label">{t("pointsSystem.myInviteLink")}</div>
            <div className="invite-link-container">
              <div className="invite-link-display">
                {`${window.location.origin}${window.location.pathname}?InviteAddress=${address}`}
              </div>
              <button 
                className="copy-link-button"
                onClick={handleCopyInviteLink}
                title={t("pointsSystem.copyInviteLink")}
              >
                {copySuccess ? "✓" : "📋"}
              </button>
            </div>
            {copySuccess && (
              <div className="copy-success-message">
                {t("pointsSystem.linkCopied")}
              </div>
            )}
          </div>
        )}
        
        {hasInviter ? (
          <div className="inviter-display">
            <div className="inviter-label">{t("pointsSystem.yourInviter")}</div>
            <div className="inviter-address">{formatAddress(inviter)}</div>
            <div className="inviter-note">{t("pointsSystem.inviterAlreadySet")}</div>
          </div>
        ) : (
          <div className="inviter-setup">
            <div className="form-group">
              <label>{t("pointsSystem.setInviterAddress")}</label>
              <input
                type="text"
                value={inviterAddress}
                onChange={(e) => setInviterAddress(e.target.value)}
                placeholder="0x..."
                disabled={isPending || isConfirming}
              />
              <small>{t("pointsSystem.enterInviterAddress")}</small>
            </div>
            <button
              onClick={handleSetInviter}
              disabled={isPending || isConfirming || !inviterAddress}
              className="set-inviter-button"
            >
              {isPending || isConfirming ? t("pointsSystem.processing") : t("pointsSystem.setInviter")}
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
          {t("pointsSystem.inviterSetSuccess")}
        </div>
      )}

      <button className="refresh-button" onClick={refetchAll}>
        {t("pointsSystem.refresh")}
      </button>
    </div>
  );
};

