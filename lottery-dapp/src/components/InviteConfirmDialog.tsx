import "./InviteConfirmDialog.css";

interface InviteConfirmDialogProps {
  inviterAddress: string;
  onConfirm: () => void;
  onCancel: () => void;
  isProcessing?: boolean;
}

export const InviteConfirmDialog = ({ inviterAddress, onConfirm, onCancel, isProcessing = false }: InviteConfirmDialogProps) => {
  const formatAddress = (address: string) => {
    if (address.length < 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="invite-dialog-overlay" onClick={onCancel}>
      <div className="invite-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="invite-dialog-header">
          <h3>Set Inviter</h3>
        </div>
        
        <div className="invite-dialog-content">
          <p className="invite-dialog-message">
            You have been invited to join the lottery. Would you like to set this address as your inviter?
          </p>
          
          <div className="invite-address-display">
            <span className="address-label">Inviter Address:</span>
            <span className="address-value" title={inviterAddress}>
              {formatAddress(inviterAddress)}
            </span>
          </div>
          
          <p className="invite-dialog-warning">
            Note: Once set, the inviter cannot be changed.
          </p>
        </div>
        
        <div className="invite-dialog-actions">
          <button
            className="dialog-button cancel-button"
            onClick={onCancel}
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            className="dialog-button confirm-button"
            onClick={onConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? "Processing..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
};
