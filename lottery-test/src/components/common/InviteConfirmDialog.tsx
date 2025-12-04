import { useTranslation } from 'react-i18next';

interface InviteConfirmDialogProps {
  inviterAddress: string;
  onConfirm: () => void;
  onCancel: () => void;
  isProcessing?: boolean;
}

export const InviteConfirmDialog = ({ 
  inviterAddress, 
  onConfirm, 
  onCancel, 
  isProcessing = false 
}: InviteConfirmDialogProps) => {
  const { t } = useTranslation();
  
  const formatAddress = (address: string) => {
    if (address.length < 10) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in duration-200"
      onClick={onCancel}
    >
      <div 
        className="bg-white rounded-2xl max-w-sm w-full shadow-2xl animate-in slide-in-from-bottom-4 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-violet-50 to-purple-50 rounded-t-2xl">
          <h3 className="text-lg font-bold text-slate-800 text-center">
            {t('inviteDialog.title')}
          </h3>
        </div>
        
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600 text-center leading-relaxed">
            {t('inviteDialog.message')}
          </p>
          
          <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 flex flex-col items-center gap-2">
            <span className="text-xs text-violet-500 font-semibold uppercase tracking-wider">
              {t('inviteDialog.inviterAddress')}
            </span>
            <span 
              className="text-base font-bold text-violet-700 font-mono"
              title={inviterAddress}
            >
              {formatAddress(inviterAddress)}
            </span>
          </div>
          
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
            <p className="text-xs text-amber-700 text-center leading-relaxed">
              {t('inviteDialog.warning')}
            </p>
          </div>
        </div>
        
        <div className="flex gap-3 p-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
          <button
            className="flex-1 py-3 px-4 bg-white border border-slate-200 text-slate-600 rounded-xl font-semibold text-sm hover:bg-slate-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={onCancel}
            disabled={isProcessing}
          >
            {t('inviteDialog.cancel')}
          </button>
          <button
            className="flex-1 py-3 px-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-xl font-semibold text-sm shadow-lg shadow-violet-200 hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={onConfirm}
            disabled={isProcessing}
          >
            {isProcessing ? t('inviteDialog.processing') : t('inviteDialog.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};
