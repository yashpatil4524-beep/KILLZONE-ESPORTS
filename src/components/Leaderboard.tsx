import React from 'react';
import { useAppStore } from '../store';
import { Trophy, Star } from 'lucide-react';

export default function Leaderboard() {
  const { registeredUsers, currentUser } = useAppStore();

  // Sort users based on kills
  const sortedUsers = [...registeredUsers]
    .filter(u => u.role === 'user' && u.potdDate)
    .sort((a, b) => (b.kills || 0) - (a.kills || 0));

  return (
    <div className="glass-panel rounded-2xl border border-kz-border flex flex-col h-full">
      <div className="p-6 border-b border-kz-border flex flex-col gap-4 bg-black/40 rounded-t-2xl">
        <div className="flex items-center space-x-3">
          <Trophy className="w-6 h-6 text-kz-primary" />
          <h2 className="text-xl font-black uppercase tracking-tighter">Player of the Day Leaderboard</h2>
        </div>
        <p className="text-xs text-zinc-500 font-mono uppercase tracking-wider">
          Rankings based on total kills achieved today.
        </p>
      </div>
      <div className="p-0 flex-1 max-h-[400px] overflow-y-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/60 border-b border-kz-border sticky top-0 z-10">
            <tr>
              <th className="py-3 px-4 font-mono text-xs text-kz-primary uppercase tracking-wider">Rank</th>
              <th className="py-3 px-4 font-mono text-xs text-kz-primary uppercase tracking-wider">Operative</th>
              <th className="py-3 px-4 font-mono text-xs text-kz-primary uppercase tracking-wider">Date</th>
              <th className="py-3 px-4 font-mono text-xs text-kz-primary uppercase tracking-wider text-right">Kills</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {sortedUsers.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-zinc-500 font-mono text-sm border-b-0">
                  No operatives ranked yet.
                </td>
              </tr>
            ) : (
              sortedUsers.map((user, index) => (
                <tr 
                  key={user.id} 
                  className={`transition-colors group ${user.id === currentUser?.id ? 'bg-kz-primary/10' : 'hover:bg-white/5'}`}
                >
                  <td className="py-4 px-4 font-bold">
                    <div className="flex items-center justify-center w-6 h-6 rounded bg-black/50 border border-zinc-700 text-zinc-400 font-mono text-xs">
                      {index + 1}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-zinc-800 overflow-hidden border border-zinc-700 shrink-0">
                        {user.dp ? (
                          <img src={user.dp} alt={user.username} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-zinc-500 text-xs font-bold bg-zinc-900">
                            {user.username.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-white flex items-center gap-2">
                          {user.ign || user.username}
                          {index === 0 && <Star className="w-3 h-3 text-yellow-400" />}
                        </div>
                        <div className="text-[10px] text-zinc-500 font-mono uppercase">UID: {user.username}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-xs font-mono text-zinc-400">
                    {user.potdDate ? new Date(user.potdDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-bold text-kz-primary">
                    {user.kills || 0}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
