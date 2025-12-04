import { useState } from 'react';
import { useAccount } from 'wagmi';
import { IconTrophy, IconUsers, IconCopy } from '../ui/Icons';
import { formatAddress } from '../../src/utils/format';

interface RewardsPageProps {
  pointBalance: bigint;
  priceTicketInPoint: bigint | undefined;
  setInviter: (address: `0x${string}`) => Promise<void>;
  isSettingInviter: boolean;
  inviter?: `0x${string}`;
  rewardInviterPoint?: bigint;
  rewardInviterNumTicket?: bigint;
  inviteTicketBalance?: bigint;
  remainingTicketsForReward?: bigint;
  refetchPoints?: () => void;
}

export const RewardsPage = ({ 
  pointBalance, 
  priceTicketInPoint, 
  setInviter, 
  isSettingInviter,
  inviter,
  rewardInviterPoint,
  rewardInviterNumTicket,
  inviteTicketBalance,
  remainingTicketsForReward,
  refetchPoints
}: RewardsPageProps) => {
    const [inviterAddress, setInviterAddress] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [copySuccess, setCopySuccess] = useState(false);
    const { address } = useAccount();

    const hasInviter = inviter && inviter !== '0x0000000000000000000000000000000000000000';

    const handleSetInviter = async () => {
      if (!inviterAddress) {
        setErrorMessage('Please enter an address');
        return;
      }

      if (!inviterAddress.startsWith('0x') || inviterAddress.length !== 42) {
        setErrorMessage('Invalid address format');
        return;
      }

      if (inviterAddress.toLowerCase() === address?.toLowerCase()) {
        setErrorMessage('Cannot set yourself as inviter');
        return;
      }

      setErrorMessage(null);
      try {
        await setInviter(inviterAddress as `0x${string}`);
        setInviterAddress('');
        setTimeout(() => {
          refetchPoints?.();
        }, 2000);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Failed to set inviter';
        setErrorMessage(errorMsg);
      }
    };

    const handleCopyInviteLink = async () => {
      if (!address) return;

      const baseUrl = window.location.origin + window.location.pathname;
      const inviteLink = `${baseUrl}?InviteAddress=${address}`;

      try {
        await navigator.clipboard.writeText(inviteLink);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (err) {
        console.error('Failed to copy invite link:', err);
        setErrorMessage('Failed to copy link');
      }
    };
    
    return (
        <div className="px-4 pb-32 pt-4 space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
            <h2 className="text-2xl font-bold text-slate-800">Rewards & Referrals</h2>

            {/* Points Balance Card */}
            <div className="bg-gradient-to-br from-orange-400 to-pink-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="absolute right-0 top-0 opacity-10 scale-150 transform translate-x-4 -translate-y-4">
                    <IconTrophy size={120} />
                </div>
                
                <h3 className="font-bold text-lg mb-1">Points Balance</h3>
                <p className="text-orange-100 text-sm mb-2">You have {Number(pointBalance).toLocaleString()} points</p>
                {priceTicketInPoint && (
                  <p className="text-orange-100 text-xs">Ticket price: {Number(priceTicketInPoint).toLocaleString()} points</p>
                )}
            </div>

            {/* Points System Parameters */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-3">
                <h3 className="font-bold text-slate-800 mb-4">Points System</h3>
                
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50 rounded-xl p-3">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Points per Ticket</span>
                        <span className="text-lg font-bold text-slate-800">
                            {priceTicketInPoint !== undefined ? Number(priceTicketInPoint).toLocaleString() : '-'}
                        </span>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Reward per Referral</span>
                        <span className="text-lg font-bold text-slate-800">
                            {rewardInviterPoint !== undefined ? Number(rewardInviterPoint).toLocaleString() : '-'}
                        </span>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Tickets for Reward</span>
                        <span className="text-lg font-bold text-slate-800">
                            {rewardInviterNumTicket !== undefined ? Number(rewardInviterNumTicket).toLocaleString() : '-'}
                        </span>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Your Invite Tickets</span>
                        <span className="text-lg font-bold text-slate-800">
                            {inviteTicketBalance !== undefined ? Number(inviteTicketBalance).toLocaleString() : '-'}
                        </span>
                    </div>
                </div>

                {remainingTicketsForReward !== undefined && Number(remainingTicketsForReward) > 0 && (
                    <div className="bg-violet-50 rounded-xl p-3 mt-3">
                        <span className="text-[10px] text-violet-500 uppercase font-bold block">Remaining for Next Reward</span>
                        <span className="text-lg font-bold text-violet-700">
                            {Number(remainingTicketsForReward).toLocaleString()} tickets
                        </span>
                    </div>
                )}
            </div>

            {/* Referral System */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-50 text-blue-500 rounded-full">
                        <IconUsers />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">Invite Friends</h3>
                        <p className="text-xs text-slate-400">Share your invite link to earn rewards</p>
                    </div>
                </div>

                {/* My Invite Link */}
                {address && (
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block mb-2">Your Invite Link</span>
                        <div className="flex items-center gap-2">
                            <div className="flex-1 text-xs text-slate-600 truncate bg-white rounded-lg px-3 py-2 border border-slate-200">
                                {`${window.location.origin}${window.location.pathname}?InviteAddress=${address}`}
                            </div>
                            <button 
                                onClick={handleCopyInviteLink}
                                className="p-2 bg-violet-500 text-white rounded-lg hover:bg-violet-600 transition-colors"
                            >
                                <IconCopy size={16} />
                            </button>
                        </div>
                        {copySuccess && (
                            <p className="text-xs text-emerald-500 mt-2">Link copied!</p>
                        )}
                    </div>
                )}

                {/* Current Inviter or Set Inviter */}
                {hasInviter ? (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                        <span className="text-[10px] text-emerald-500 uppercase font-bold block mb-1">Your Inviter</span>
                        <span className="text-sm font-bold text-emerald-700">{formatAddress(inviter)}</span>
                        <p className="text-xs text-emerald-500 mt-1">Inviter already set</p>
                    </div>
                ) : (
                    <div className="pt-2 border-t border-slate-100">
                        <h4 className="text-sm font-bold text-slate-600 mb-2">Set Referrer</h4>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                placeholder="Enter friend's address (0x...)"
                                value={inviterAddress}
                                onChange={(e) => setInviterAddress(e.target.value)}
                                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-violet-400"
                            />
                            <button 
                                onClick={handleSetInviter}
                                disabled={isSettingInviter || !inviterAddress}
                                className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSettingInviter ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </div>
                )}

                {errorMessage && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-600 text-sm">
                        {errorMessage}
                    </div>
                )}
            </div>

            {/* Refresh Button */}
            <button 
                onClick={refetchPoints}
                className="w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
            >
                Refresh Data
            </button>
        </div>
    );
};
