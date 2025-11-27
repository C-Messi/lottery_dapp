import { PastRoundStats } from '../../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface HistoryPageProps {
  history: PastRoundStats[];
}

export const HistoryPage = ({ history }: HistoryPageProps) => {
  // Process data for charts
  const chartData = history.map(h => ({
      name: `#${h.roundId}`,
      Pool: h.totalPool,
      Winners: h.winnerCount
  })).reverse();

  return (
    <div className="px-4 pb-32 space-y-6 pt-4 animate-in fade-in slide-in-from-right-8 duration-500">
       <h2 className="text-2xl font-bold text-slate-800">Round History</h2>
       
       {/* Analytics */}
       <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 h-64">
           <h3 className="text-sm font-bold text-slate-500 mb-4">Prize Pool Trend</h3>
           <ResponsiveContainer width="100%" height="85%">
               <BarChart data={chartData}>
                   <defs>
                       <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1} />
                           <stop offset="100%" stopColor="#c084fc" stopOpacity={0.8} />
                       </linearGradient>
                   </defs>
                   <XAxis 
                     dataKey="name" 
                     tick={{ fill: '#94a3b8', fontSize: 11 }}
                     tickLine={false}
                     axisLine={false}
                   />
                   <YAxis 
                     tick={{ fill: '#94a3b8', fontSize: 11 }}
                     tickLine={false}
                     axisLine={false}
                     tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                   />
                   <Tooltip 
                     contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                     cursor={{fill: '#f1f5f9'}}
                     formatter={(value: number) => [`${value.toLocaleString()} POQ`, 'Prize Pool']}
                   />
                   <Bar dataKey="Pool" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
               </BarChart>
           </ResponsiveContainer>
       </div>

       {/* List */}
       <div className="space-y-3">
           {history.map(round => (
               <div key={round.roundId} className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 flex justify-between items-center">
                   <div>
                       <div className="flex items-center gap-2 mb-1">
                           <span className="text-sm font-bold text-slate-800">Round #{round.roundId}</span>
                           <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Ended</span>
                       </div>
                       <div className="flex gap-1">
                           {round.winningNumbers.map((n, i) => (
                               <span key={i} className="w-5 h-5 rounded-full bg-slate-800 text-white text-[10px] flex items-center justify-center font-bold">
                                   {n}
                               </span>
                           ))}
                       </div>
                   </div>
                   <div className="text-right">
                       <div className="text-xs text-slate-400">Total Pot</div>
                       <div className="text-violet-600 font-bold">{round.totalPool.toLocaleString()}</div>
                   </div>
               </div>
           ))}
       </div>
    </div>
  );
};

