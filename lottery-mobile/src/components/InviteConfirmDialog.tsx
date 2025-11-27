import { useTranslation } from "react-i18next";
import "./InviteConfirmDialog.css";

interface InviteConfirmDialogProps {
  inviterAddress: string;
  onConfirm: () => void;
  onCancel: () => void;
  isProcessing?: boolean;
}

export const InviteConfirmDialog = ({ inviterAddress, onConfirm, onCancel, isProcessing = false }: InviteConfirmDialogProps) => {
  const { t } = useTranslation();

  const formatAddress = (address: string) => {
    if (address.length < 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="invite-dialog-overlay" onClick={onCancel}>
      <div className="invite-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="invite-dialog-header">
          <h3>{t("inviteDialog.title")}</h3>
        </div>
        
        <div className="invite-dialog-content">
          <p className="invite-dialog-message">
            {t("inviteDialog.message")}
          </p>
          
          <div className="invite-address-display">
            <span className="address-label">{t("inviteDialog.inviterAddress")}:</span>
            <span className="address-value" title={inviterAddress}>
              {formatAddress(inviterAddress)}
            </span>
          </div>
          
          <p className="invite-dialog-warning">
            {t("inviteDialog.warning")}
          </p>
        </div>
        
        <div className="invite-dialog-actions">
          <button
            className="dialog-button cancel-button"
            onClick={onCancel}
            disabled={isProcessing}
          >
            {t("inviteDialog.cancel")}
          </button>
          <button
            className="dialog-button confirm-button"
            onClick={onConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? t("inviteDialog.processing") : t("inviteDialog.confirm")}
          </button>
        </div>
      </div>
    </div>
  );
};
