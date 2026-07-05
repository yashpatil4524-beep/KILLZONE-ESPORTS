import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAppStore } from '../store';
import { ShieldAlert, Users, MessageSquare, Search } from 'lucide-react';
import { useSoundEffects } from '../hooks/useSoundEffects';

export default function CommsSurveillance() {
  const { chatGroups, registeredUsers } = useAppStore();
  const { playSound } = useSoundEffects();
  const [search, setSearch] = useState('');

  const playHover = () => playSound('hover');
  const playClick = () => playSound('click');

  const filteredGroups = chatGroups.filter(g => 
    g.name?.toLowerCase().includes(search.toLowerCase()) || 
    g.squadCode?.toLowerCase().includes(search.toLowerCase()) ||
    g.participants.some(pid => {
      const u = registeredUsers.find(user => user.id === pid);
      return u && (u.username.toLowerCase().includes(search.toLowerCase()) || u.ign?.toLowerCase().includes(search.toLowerCase()));
    })
  );

  const getParticipantNames = (participantIds: string[]) => {
    return participantIds
      .map(id => {
        const u = registeredUsers.find(user => user.id === id);
        return u ? u.ign || u.username : 'Unknown';
      })
      .join(', ');
  };

  return (
    <div className="glass-panel p-6 rounded-2xl border border-kz-border border-red-500/20">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
        <h3 className="text-lg font-black tracking-tighter uppercase text-red-400 flex items-center">
          <ShieldAlert className="w-5 h-5 mr-2" />
          Comms Surveillance (Admin)
        </h3>
        <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3">
          <Search className="w-4 h-4 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Search Squads / Users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-64 bg-transparent border-none py-2 text-white focus:outline-none focus:border-red-500 font-mono text-sm"
          />
        </div>
      </div>

      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
        {filteredGroups.length === 0 ? (
          <div className="text-center py-8 text-zinc-500 font-mono text-sm border border-dashed border-zinc-800 rounded-lg">
            No comms intercepted.
          </div>
        ) : (
          filteredGroups.map(group => (
            <div key={group.id} className="bg-black/30 border border-zinc-800 rounded-xl overflow-hidden">
              <div className="p-3 bg-red-900/10 border-b border-red-900/30 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  {group.type === 'squad' ? <Users className="w-4 h-4 text-red-400" /> : <MessageSquare className="w-4 h-4 text-red-400" />}
                  <span className="font-bold text-white text-sm uppercase">
                    {group.type === 'squad' ? `Squad: ${group.name || group.squadCode}` : 'Direct Link'}
                  </span>
                </div>
                <div className="text-[10px] text-zinc-500 font-mono">
                  ID: {group.id}
                </div>
              </div>
              <div className="p-3 bg-black/50 border-b border-zinc-800/50">
                <span className="text-[10px] uppercase text-zinc-500 font-mono block mb-1">Participants:</span>
                <span className="text-xs text-zinc-300">{getParticipantNames(group.participants)}</span>
              </div>
              <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                {group.messages.length === 0 ? (
                  <p className="text-xs text-zinc-600 font-mono italic">No messages logged.</p>
                ) : (
                  group.messages.map(msg => {
                    const sender = registeredUsers.find(u => u.id === msg.senderId);
                    return (
                      <div key={msg.id} className="flex flex-col">
                        <div className="flex items-center space-x-2 mb-0.5">
                          <span className="text-red-400 font-bold text-xs uppercase">{sender?.ign || sender?.username || 'Unknown'}</span>
                          <span className="text-[10px] text-zinc-500 font-mono">{new Date(msg.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className={`text-sm font-mono p-2 rounded inline-block w-fit ${msg.deletedForEveryone ? 'text-red-300 bg-red-900/30 line-through' : 'text-zinc-300 bg-zinc-900/50'}`}>
                          {msg.deletedForEveryone ? (msg.originalText || msg.text) : msg.text}
                        </p>
                        {msg.deletedForEveryone && (
                          <span className="text-[10px] text-red-500 font-bold uppercase mt-1 ml-1">Deleted for everyone</span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
