import { useState } from 'react';
import { useAccount } from 'wagmi';
import { IconTrophy, IconUsers, IconCopy } from '../ui/Icons';

interface RewardsPageProps {
  pointBalance: bigint;
  priceTicketInPoint: bigint | undefined;
  setInviter: (address: `0x${string}`) => Promise<void>;
  isSettingInviter: boolean;
}

export const RewardsPage = ({ 
  pointBalance, 
  priceTicketInPoint, 
  setInviter, 
  isSettingInviter 
}: RewardsPageProps) => {
    const [inviterAddress, setInviterAddress] = useState('');
    const { address } = useAccount();
    
    const handleSetInviter = async () => {
      if (!inviterAddress || !inviterAddress.startsWith('0x')) {
        return;
      }
      try {
        await setInviter(inviterAddress as `0x${string}`);
      } catch (error) {
        console.error('Failed to set inviter:', error);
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

            {/* Referral System */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-50 text-blue-500 rounded-full">
                        <IconUsers />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">Invite Friends</h3>
                        <p className="text-xs text-slate-400">Set your inviter address</p>
                    </div>
                </div>

                {address && (
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex justify-between items-center">
                      <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400 uppercase font-bold">Your Address</span>
                          <span className="text-sm font-bold text-slate-800">{address.slice(0, 6)}...{address.slice(-4)}</span>
                      </div>
                      <button className="text-violet-600 hover:bg-violet-50 p-2 rounded-lg transition-colors">
                          <IconCopy size={20} />
                      </button>
                  </div>
                )}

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
            </div>
        </div>
    );
};

