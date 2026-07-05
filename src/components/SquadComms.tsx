import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '../store';
import { MessageSquare, Users, Plus, Hash, Send, AlertTriangle, Trash2, LogOut } from 'lucide-react';
import { useSoundEffects } from '../hooks/useSoundEffects';

export default function SquadComms() {
  const { currentUser, registeredUsers, chatGroups, createChatGroup, joinSquadByCode, sendMessage, clearChat, leaveChatGroup, deleteMessage, deleteChatGroup } = useAppStore();
  const { playSound } = useSoundEffects();
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [squadJoinCode, setSquadJoinCode] = useState('');
  const [newSquadName, setNewSquadName] = useState('');
  const [messageText, setMessageText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [dismissedWarnings, setDismissedWarnings] = useState<string[]>([]);
  const [deletingMsgId, setDeletingMsgId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'delete' | 'leave' | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const playHover = () => playSound('hover');
  const playClick = () => playSound('click');

  const myGroups = chatGroups.filter(g => g.participants.includes(currentUser?.id || ''));
  const activeGroup = myGroups.find(g => g.id === activeGroupId) || myGroups[0];

  useEffect(() => {
    if (activeGroup && !activeGroupId) {
      setActiveGroupId(activeGroup.id);
    }
  }, [activeGroup, activeGroupId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeGroup?.messages]);

  const handleCreateSquad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSquadName.trim() || !currentUser) return;
    
    playClick();
    const groupId = createChatGroup('squad', [currentUser.id], newSquadName);
    setNewSquadName('');
    setActiveGroupId(groupId);
  };

  const handleJoinSquad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!squadJoinCode.trim() || !currentUser) return;
    
    playClick();
    const result = joinSquadByCode(squadJoinCode.toUpperCase(), currentUser.id);
    if (result.success && result.groupId) {
      setSquadJoinCode('');
      setErrorMsg('');
      setActiveGroupId(result.groupId);
    } else {
      playSound('error');
      setErrorMsg(result.error || 'Failed to join squad.');
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeGroup || !currentUser) return;

    sendMessage(activeGroup.id, currentUser.id, messageText);
    setMessageText('');
  };

  const getParticipantNames = (participantIds: string[]) => {
    return participantIds
      .filter(id => id !== currentUser?.id)
      .map(id => {
        const u = registeredUsers.find(user => user.id === id);
        return u ? u.ign || u.username : 'Unknown';
      })
      .join(', ') || 'No others';
  };

  const startDirectMessage = (friendId: string) => {
    // Check if DM already exists
    const existingDm = chatGroups.find(g => 
      g.type === 'direct' && 
      g.participants.includes(currentUser?.id || '') && 
      g.participants.includes(friendId)
    );

    if (existingDm) {
      setActiveGroupId(existingDm.id);
    } else {
      const newGroupId = createChatGroup('direct', [currentUser?.id || '', friendId]);
      setActiveGroupId(newGroupId);
    }
  };

  const formatDateLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString();
  };

  return (
    <div className="flex flex-col md:flex-row h-[70vh] glass-panel rounded-2xl border border-kz-border overflow-hidden bg-black/40 shadow-2xl">
      {/* Sidebar */}
      <div className="w-full md:w-80 border-r border-kz-border flex flex-col bg-zinc-950">
        <div className="p-4 border-b border-kz-border flex items-center space-x-2 bg-kz-primary/10">
          <MessageSquare className="w-5 h-5 text-kz-primary" />
          <h2 className="text-lg font-black uppercase tracking-tighter text-kz-primary">Comms Log</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {myGroups.map(group => {
            const isSquad = group.type === 'squad';
            const isActive = activeGroup?.id === group.id;
            return (
              <div 
                key={group.id}
                onClick={() => { playClick(); setActiveGroupId(group.id); }}
                onMouseEnter={playHover}
                className={`p-4 border-b border-zinc-800/50 cursor-pointer transition-colors ${isActive ? 'bg-kz-primary/10 border-l-2 border-l-kz-primary' : 'hover:bg-white/5 border-l-2 border-l-transparent'}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isSquad ? 'bg-blue-900/30 text-blue-500' : 'bg-green-900/30 text-green-500'}`}>
                    {isSquad ? <Users className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">
                      {isSquad ? group.name || 'Squad Chat' : getParticipantNames(group.participants)}
                    </h4>
                    <p className="text-xs text-zinc-500 font-mono truncate">
                      {(() => {
                        const visibleMessages = group.messages.filter(msg => {
                          if (!currentUser) return false;
                          if (group.type === 'squad') {
                            const joinedAt = group.participantJoinedAt?.[currentUser.id];
                            if (joinedAt && new Date(msg.timestamp) < new Date(joinedAt)) return false;
                          }
                          const clearedAt = group.clearedAt?.[currentUser.id];
                          if (clearedAt && new Date(msg.timestamp) <= new Date(clearedAt)) return false;
                          return true;
                        });
                        return visibleMessages.length > 0 ? visibleMessages[visibleMessages.length - 1].text : 'No messages yet';
                      })()}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Join / Create Squad Actions */}
        <div className="p-4 border-t border-kz-border bg-black/50 space-y-4">
          <form onSubmit={handleCreateSquad} className="flex space-x-2">
            <input 
              type="text" 
              placeholder="Squad Name" 
              value={newSquadName}
              onChange={(e) => setNewSquadName(e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-3 text-xs text-white focus:outline-none focus:border-kz-primary"
            />
            <button 
              type="submit"
              className="bg-kz-primary hover:bg-[#E5C158] text-black px-3 py-1.5 rounded font-bold uppercase text-[10px] tracking-wider transition-colors"
            >
              Create
            </button>
          </form>

          <form onSubmit={handleJoinSquad} className="flex space-x-2">
            <input 
              type="text" 
              placeholder="Squad Code" 
              value={squadJoinCode}
              onChange={(e) => setSquadJoinCode(e.target.value)}
              className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-3 text-xs text-white focus:outline-none focus:border-kz-primary"
            />
            <button 
              type="submit"
              className="bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-1.5 rounded font-bold uppercase text-[10px] tracking-wider transition-colors border border-zinc-700"
            >
              Join
            </button>
          </form>
          {errorMsg && (
            <div className="flex items-center space-x-1 text-red-500 text-[10px] uppercase font-mono">
              <AlertTriangle className="w-3 h-3" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-zinc-950 relative">
        {activeGroup ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-zinc-800/80 bg-black/60 flex justify-between items-center z-10 backdrop-blur-sm">
              <div>
                <h3 className="font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                  <span>{activeGroup.type === 'squad' ? activeGroup.name || 'Squad Chat' : getParticipantNames(activeGroup.participants)}</span>
                  {activeGroup.type === 'squad' && (
                    <span className="bg-zinc-800 px-2 py-0.5 rounded text-[10px] text-zinc-400 font-mono">
                      {activeGroup.participants.length} {activeGroup.participants.length === 1 ? 'member' : 'members'}
                    </span>
                  )}
                </h3>
                <p className="text-[10px] text-zinc-500 font-mono">
                  {activeGroup.type === 'squad' ? (
                    <>Secure Squad Channel • Created by {registeredUsers.find(u => u.id === activeGroup.createdBy)?.ign || registeredUsers.find(u => u.id === activeGroup.createdBy)?.username || 'Legacy Creator'}</>
                  ) : 'Encrypted Direct Link'}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                {activeGroup.type === 'squad' && activeGroup.squadCode && (
                  <div className="flex items-center space-x-2 bg-kz-primary/10 px-3 py-1.5 rounded-lg border border-kz-primary/30 text-kz-primary hover:bg-kz-primary/20 transition-colors" title="Share this code with friends">
                    <Hash className="w-4 h-4" />
                    <span className="font-mono text-sm tracking-widest font-bold">{activeGroup.squadCode}</span>
                  </div>
                )}
                
                {activeGroup.type === 'squad' && (
                  <>
                    {confirmAction === 'delete' ? (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setConfirmAction(null)}
                          className="px-2 py-1 bg-zinc-800 text-[10px] uppercase font-bold text-white rounded hover:bg-zinc-700"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            playClick();
                            deleteChatGroup(activeGroup.id);
                            setActiveGroupId(null);
                            setConfirmAction(null);
                          }}
                          className="px-2 py-1 bg-red-500 text-[10px] uppercase font-bold text-white rounded hover:bg-red-600 flex items-center space-x-1"
                        >
                           <Trash2 className="w-3 h-3" />
                           <span>Confirm</span>
                        </button>
                      </div>
                    ) : confirmAction === 'leave' ? (
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setConfirmAction(null)}
                          className="px-2 py-1 bg-zinc-800 text-[10px] uppercase font-bold text-white rounded hover:bg-zinc-700"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => {
                            playClick();
                            leaveChatGroup(activeGroup.id, currentUser?.id || '');
                            setActiveGroupId(null);
                            setConfirmAction(null);
                          }}
                          className="px-2 py-1 bg-red-500/20 text-[10px] uppercase font-bold text-red-500 border border-red-500/30 rounded hover:bg-red-500 hover:text-white flex items-center space-x-1"
                        >
                           <LogOut className="w-3 h-3" />
                           <span>Confirm</span>
                        </button>
                      </div>
                    ) : (
                      <>
                        {(!activeGroup.createdBy || activeGroup.createdBy === currentUser?.id) ? (
                          <button
                            onClick={() => {
                              playClick();
                              setConfirmAction('delete');
                            }}
                            onMouseEnter={playHover}
                            className="p-2 text-red-500/80 hover:text-white hover:bg-red-500/20 rounded-lg transition-colors border border-transparent hover:border-red-500/30 flex items-center space-x-1"
                            title="Delete Squad Comms Group"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                            <span className="text-[10px] uppercase font-bold tracking-wider hidden md:inline">Delete Squad</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              playClick();
                              setConfirmAction('leave');
                            }}
                            onMouseEnter={playHover}
                            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-700/20 rounded-lg transition-colors border border-transparent hover:border-zinc-700 flex items-center space-x-1"
                            title="Leave Squad"
                          >
                            <LogOut className="w-4 h-4 text-zinc-400" />
                            <span className="text-[10px] uppercase font-bold tracking-wider hidden md:inline">Leave Squad</span>
                          </button>
                        )}
                      </>
                    )}
                  </>
                )}

                <button
                  onClick={() => {
                    playClick();
                    if (currentUser) clearChat(activeGroup.id, currentUser.id);
                  }}
                  onMouseEnter={playHover}
                  className="p-2 text-zinc-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/30"
                  title="Clear Chat History"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Non-friend warning */}
            {(() => {
              if (!currentUser) return null;
              if (dismissedWarnings.includes(activeGroup.id)) return null;
              
              const nonFriends = activeGroup.participants.filter(pid => 
                pid !== currentUser.id && !currentUser.friends?.includes(pid)
              );
              
              if (nonFriends.length === 0) return null;
              
              const nonFriendNames = nonFriends.map(pid => {
                const u = registeredUsers.find(u => u.id === pid);
                return u?.ign || u?.username || 'Unknown';
              }).join(', ');

              return (
                <div className="bg-red-900/20 border-b border-red-500/30 p-3 z-10 flex flex-col md:flex-row md:items-center justify-between gap-3 backdrop-blur-md">
                  <div className="flex items-start space-x-2 text-red-400">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <p className="text-xs">
                      <strong className="font-bold uppercase tracking-wider">Warning:</strong> {nonFriendNames} {nonFriends.length === 1 ? 'is' : 'are'} not in your friend list.
                    </p>
                  </div>
                  <div className="flex space-x-2 self-end md:self-auto shrink-0">
                    <button
                      onClick={() => { playClick(); setDismissedWarnings([...dismissedWarnings, activeGroup.id]); }}
                      onMouseEnter={playHover}
                      className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-600 rounded text-[10px] font-bold uppercase transition-colors"
                    >
                      Continue
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {(() => {
                let lastDateStr = '';
                const visibleMessages = activeGroup.messages.filter(msg => {
                  if (!currentUser) return false;
                  
                  if (activeGroup.type === 'squad') {
                    const joinedAt = activeGroup.participantJoinedAt?.[currentUser.id];
                    if (joinedAt && new Date(msg.timestamp) < new Date(joinedAt)) return false;
                  }
                  
                  const clearedAt = activeGroup.clearedAt?.[currentUser.id];
                  if (clearedAt && new Date(msg.timestamp) <= new Date(clearedAt)) return false;

                  if (msg.deletedForUsers?.includes(currentUser.id)) return false;
                  
                  return true;
                });

                return visibleMessages.map((msg, i) => {
                  const isMe = msg.senderId === currentUser?.id;
                  const sender = registeredUsers.find(u => u.id === msg.senderId);
                  const senderName = isMe ? 'You' : (sender?.ign || sender?.username || 'Unknown');
                  const msgDate = formatDateLabel(msg.timestamp);
                  const showDate = msgDate !== lastDateStr;
                  if (showDate) lastDateStr = msgDate;

                  const canDeleteForEveryone = isMe && (new Date().getTime() - new Date(msg.timestamp).getTime() < 5 * 60 * 1000) && !msg.deletedForEveryone && msg.senderId !== 'system';

                  return (
                    <React.Fragment key={msg.id || i}>
                      {showDate && (
                        <div className="flex justify-center my-4">
                          <span className="bg-zinc-900 border border-zinc-700 text-zinc-400 text-[10px] font-bold uppercase px-3 py-1 rounded-full shadow-lg">
                            {msgDate}
                          </span>
                        </div>
                      )}
                      <div className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}>
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-[10px] text-zinc-500 font-mono">
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider ${isMe ? 'text-kz-primary' : 'text-zinc-400'}`}>
                            {senderName}
                          </span>
                        </div>
                        <div className={`flex items-center space-x-2 ${isMe ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
                          <div 
                            className={`max-w-[80%] px-4 py-2 rounded-xl text-sm relative ${
                              msg.deletedForEveryone 
                                ? 'bg-zinc-900 border border-zinc-800 text-zinc-500 italic'
                                : isMe 
                                  ? 'bg-kz-primary text-black rounded-tr-none font-medium' 
                                  : 'bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-tl-none'
                            }`}
                          >
                            {msg.text}
                          </div>
                          
                          {/* Message Actions */}
                          {currentUser && msg.senderId !== 'system' && !msg.deletedForEveryone && (
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex">
                              <button
                                onClick={() => setDeletingMsgId(deletingMsgId === msg.id ? null : msg.id)}
                                onMouseEnter={playHover}
                                className="p-1.5 text-zinc-500 hover:text-red-500 bg-zinc-900 border border-zinc-800 rounded hover:border-red-500/50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        
                        {/* Delete Menu */}
                        {deletingMsgId === msg.id && currentUser && (
                          <div className={`mt-1 bg-zinc-900 border border-zinc-700 rounded shadow-lg p-1.5 flex flex-col gap-1 z-20 w-40 ${isMe ? 'items-end' : 'items-start'}`}>
                            {canDeleteForEveryone && (
                              <button
                                onClick={() => { playClick(); deleteMessage(activeGroup.id, msg.id, true, currentUser.id); setDeletingMsgId(null); }}
                                className="w-full text-left px-2 py-1.5 text-[10px] uppercase font-bold text-red-400 hover:bg-zinc-800 rounded transition-colors"
                              >
                                Delete for Everyone
                              </button>
                            )}
                            <button
                              onClick={() => { playClick(); deleteMessage(activeGroup.id, msg.id, false, currentUser.id); setDeletingMsgId(null); }}
                              className="w-full text-left px-2 py-1.5 text-[10px] uppercase font-bold text-zinc-300 hover:bg-zinc-800 rounded transition-colors"
                            >
                              Delete for Me
                            </button>
                            <button
                              onClick={() => setDeletingMsgId(null)}
                              className="w-full text-left px-2 py-1.5 text-[10px] uppercase font-bold text-zinc-500 hover:bg-zinc-800 rounded transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </React.Fragment>
                  );
                });
              })()}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <div className="p-4 border-t border-zinc-800 bg-black/50 z-10">
              <form onSubmit={handleSendMessage} className="flex space-x-3">
                <input
                  type="text"
                  placeholder="Transmit message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all font-mono"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim()}
                  className="bg-kz-primary hover:bg-[#E5C158] disabled:opacity-50 disabled:hover:bg-kz-primary text-black px-4 py-2 rounded-lg font-black uppercase text-xs tracking-wider transition-colors flex items-center justify-center shrink-0"
                >
                  <Send className="w-4 h-4 md:mr-2" />
                  <span className="hidden md:inline">Send</span>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8 text-center">
            <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
            <h3 className="text-xl font-black uppercase tracking-widest text-zinc-600 mb-2">No Active Comms</h3>
            <p className="font-mono text-sm max-w-md">Create a squad, join with a code, or establish a direct link from the friends tab.</p>
          </div>
        )}
      </div>
    </div>
  );
}
