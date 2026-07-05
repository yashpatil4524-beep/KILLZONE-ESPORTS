import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAppStore } from '../store';
import { FileText, Send, ShieldAlert, Crosshair, AlertTriangle, User, Camera, Users, UserPlus, Lock, Trash2, MessageSquare, UserMinus, Bell, CheckCircle2 } from 'lucide-react';
import { useSoundEffects } from '../hooks/useSoundEffects';
import Leaderboard from './Leaderboard';
import SquadComms from './SquadComms';
import AboutSection from './AboutSection';

export default function UserDashboard() {
  const { currentUser, registeredUsers, updateProfile, sendFriendRequest, removeFriend, userAgreementUrl, userAgreementDate, addComplaint, complaints, deleteAccount, activeTab, setActiveTab, createChatGroup, chatGroups, notifications, markNotificationRead, markAllNotificationsRead, deleteNotification, acceptFriendRequest, rejectFriendRequest } = useAppStore();
  const { playSound } = useSoundEffects();

  const handleStartDirectMessage = (friendId: string) => {
    playSound('click');
    const existingDm = chatGroups.find(g => 
      g.type === 'direct' && 
      g.participants.includes(currentUser?.id || '') && 
      g.participants.includes(friendId)
    );

    if (!existingDm) {
      createChatGroup('direct', [currentUser?.id || '', friendId]);
    }
    setActiveTab('comms');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  const [editUsername, setEditUsername] = useState(currentUser?.username || '');
  const [editIgn, setEditIgn] = useState(currentUser?.ign || '');
  const [editDp, setEditDp] = useState(currentUser?.dp || '');
  const [editLevel, setEditLevel] = useState<number>(currentUser?.level || 78);
  const [dpError, setDpError] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [friendSearch, setFriendSearch] = useState('');
  
  const [securityQuestion, setSecurityQuestion] = useState(currentUser?.securityQuestion || 'What is your name?');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [securityError, setSecurityError] = useState('');
  const [securitySuccess, setSecuritySuccess] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  const handleDeleteAccount = () => {
    playSound('error');
    deleteAccount();
  };

  const handleUpdateSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (securityAnswer.trim()) {
      playSound('success');
      updateProfile({ securityQuestion, securityAnswer: securityAnswer.trim() });
      setSecuritySuccess('Security question and answer updated!');
      setSecurityError('');
      setSecurityAnswer('');
      setTimeout(() => setSecuritySuccess(''), 3000);
    } else {
      playSound('error');
      setSecurityError('Answer cannot be empty.');
    }
  };

  const handleSubmitComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (subject && description) {
      playSound('success');
      addComplaint(subject, description);
      setSubject('');
      setDescription('');
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    }
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('success');
    updateProfile({ username: editUsername, dp: editDp, ign: editIgn, level: editLevel });
    setIsEditingProfile(false);
  };

  const handleDpUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) { // 1MB limit
        setDpError('Image size must be less than 1MB');
        playSound('error');
        return;
      }
      setDpError('');
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditDp(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddFriend = (friendId: string) => {
    playSound('success');
    sendFriendRequest(friendId);
  };

  const playHover = () => playSound('hover');
  const playClick = () => playSound('click');

  const myComplaints = complaints.filter(c => c.username === currentUser?.username);
  const filteredComplaints = filterStatus === 'all' ? myComplaints : myComplaints.filter(c => c.status === filterStatus);

  const uniqueUsers = registeredUsers.reduce((acc, current) => {
    const x = acc.find(item => item.username === current.username);
    if (!x) {
      return acc.concat([current]);
    } else {
      return acc;
    }
  }, [] as typeof registeredUsers);

  const availableFriends = uniqueUsers.filter(u => 
    u.id !== currentUser?.id && 
    u.role === 'user' && 
    !currentUser?.friends?.includes(u.id) &&
    (friendSearch === '' || u.username.toLowerCase().includes(friendSearch.toLowerCase()))
  );

  return (
    <div className="space-y-8 relative">
      {/* Watermark */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] flex items-center justify-center overflow-hidden z-0">
        <h1 className="text-[20rem] font-black uppercase tracking-tighter whitespace-nowrap rotate-[-15deg]">FREE FIRE MAX</h1>
      </div>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-8 rounded-2xl border border-kz-border relative overflow-hidden z-10"
      >
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/3 -translate-y-1/3">
          <Crosshair className="w-64 h-64 text-kz-primary" />
        </div>
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-kz-primary shrink-0 relative bg-zinc-900 group">
            {currentUser?.dp ? (
              <img src={currentUser.dp} alt={currentUser.username} className="w-full h-full object-cover" />
            ) : (
              <User className="w-12 h-12 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-zinc-500" />
            )}
            <div className="absolute -bottom-2 -right-2 bg-kz-primary text-black text-[10px] font-black px-2 py-1 rounded-full border-2 border-black z-10">
              LVL {currentUser?.level || 78}
            </div>
          </div>
          <div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-1 text-white">
              <span className="text-kz-primary">{currentUser?.ign || currentUser?.username}</span>
            </h1>
            <p className="text-zinc-500 font-mono text-xs uppercase tracking-wider mb-2">UID: {currentUser?.username}</p>
            <p className="text-zinc-400 font-mono tracking-wider max-w-2xl text-sm md:text-base">
              FREE FIRE MAX Operative • Deploying to the Kill Zone. Review protocols and report anomalies.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Tab Switcher Body */}
      <div className="z-10 relative">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Leaderboard Panel */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Leaderboard />
            </motion.div>

            {/* User Agreement Panel */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel rounded-2xl border border-kz-border flex flex-col"
            >
              <div className="p-6 border-b border-kz-border flex items-center space-x-3 bg-black/40 rounded-t-2xl">
                <FileText className="w-6 h-6 text-kz-primary" />
                <h2 className="text-xl font-black uppercase tracking-tighter">Protocol & Agreements</h2>
              </div>
              <div className="p-6 flex-1 flex flex-col items-center justify-center min-h-[300px]">
                {userAgreementUrl ? (
                  <div className="text-center space-y-4 w-full">
                    <div className="w-20 h-20 bg-kz-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-kz-primary shadow-[0_0_15px_rgba(212,175,55,0.3)]">
                      <FileText className="w-10 h-10 text-kz-primary" />
                    </div>
                    <h3 className="text-lg font-bold text-white">Active Combat Protocol Available</h3>
                    
                    {userAgreementDate && (
                      <p className="text-xs font-mono text-zinc-400 mt-2 mb-4">
                        Uploaded on: {new Date(userAgreementDate).toLocaleDateString()} at {new Date(userAgreementDate).toLocaleTimeString()}
                      </p>
                    )}
                    
                    <div className="flex flex-col sm:flex-row gap-3 justify-center mt-4">
                      <a 
                        href={userAgreementUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        onMouseEnter={playHover}
                        onClick={playClick}
                        className="inline-flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-white font-bold font-mono px-6 py-3 rounded-lg uppercase tracking-wider text-sm transition-colors"
                      >
                        View Document
                      </a>
                      <a 
                        href={userAgreementUrl} 
                        download="combat_protocol.pdf"
                        onMouseEnter={playHover}
                        onClick={playClick}
                        className="inline-flex items-center justify-center bg-kz-primary hover:bg-[#E5C158] text-black font-bold font-mono px-6 py-3 rounded-lg uppercase tracking-wider text-sm transition-colors"
                      >
                        Download PDF
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-zinc-500">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="font-mono uppercase tracking-wider text-sm">No protocols currently uploaded by Command.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'profile' && (
          <motion.div 
            id="operative-profile"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="glass-panel rounded-2xl border border-kz-border flex flex-col max-w-3xl mx-auto"
          >
            <div className="p-6 border-b border-kz-border flex items-center justify-between bg-black/40 rounded-t-2xl">
              <div className="flex items-center space-x-3">
                <User className="w-6 h-6 text-kz-primary" />
                <h2 className="text-xl font-black uppercase tracking-tighter">Operative Profile</h2>
              </div>
              <button 
                onClick={() => {
                  setIsEditingProfile(!isEditingProfile);
                  if (!isEditingProfile) {
                    setEditUsername(currentUser?.username || '');
                    setEditIgn(currentUser?.ign || '');
                    setEditLevel(currentUser?.level || 78);
                  }
                }}
                onMouseEnter={playHover}
                className="text-xs font-mono uppercase tracking-widest text-kz-primary hover:text-white transition-colors"
              >
                {isEditingProfile ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
            <div className="p-6 flex-1">
              {isEditingProfile ? (
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Free Fire UID</label>
                    <input 
                      type="text" 
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      required
                      className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all opacity-70 cursor-not-allowed"
                      disabled
                    />
                    <p className="text-[10px] text-zinc-500 font-mono mt-1">UID CANNOT BE CHANGED</p>
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">In-Game Name (IGN)</label>
                    <input 
                      type="text" 
                      value={editIgn}
                      onChange={(e) => setEditIgn(e.target.value)}
                      required
                      className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                      placeholder="Enter new IGN"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Level</label>
                    <input 
                      type="number" 
                      value={editLevel}
                      onChange={(e) => setEditLevel(Math.max(1, Math.min(100, parseInt(e.target.value) || 1)))}
                      min={1}
                      max={100}
                      required
                      className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all font-mono"
                      placeholder="Enter new Level (1-100)"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Avatar Upload (Max 1MB)</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleDpUpload}
                      className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-kz-primary file:text-black hover:file:bg-[#E5C158]"
                    />
                    {dpError && <p className="text-red-500 text-xs mt-2">{dpError}</p>}
                  </div>
                  <button
                    type="submit"
                    onMouseEnter={playHover}
                    className="w-full bg-kz-primary text-black font-black py-3 rounded-lg uppercase tracking-tighter hover:bg-[#E5C158] transition-colors"
                  >
                    Save Profile
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="bg-black/30 p-4 rounded-lg border border-kz-border/50">
                    <p className="text-xs text-zinc-500 font-mono uppercase">Free Fire UID</p>
                    <p className="text-lg text-white font-bold">{currentUser?.username}</p>
                  </div>
                  <div className="bg-black/30 p-4 rounded-lg border border-kz-border/50">
                    <p className="text-xs text-zinc-500 font-mono uppercase">In-Game Name (IGN)</p>
                    <p className="text-lg text-kz-primary font-bold">{currentUser?.ign || currentUser?.username}</p>
                  </div>
                  <div className="bg-black/30 p-4 rounded-lg border border-kz-border/50">
                    <p className="text-xs text-zinc-500 font-mono uppercase">Level</p>
                    <p className="text-lg text-white font-bold">{currentUser?.level}</p>
                  </div>
                  <div className="bg-black/30 p-4 rounded-lg border border-kz-border/50 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-zinc-500 font-mono uppercase">Friends count</p>
                      <p className="text-lg text-white font-bold">{currentUser?.friends?.length || 0}</p>
                    </div>
                    <Users className="w-8 h-8 text-zinc-600" />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'comms' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-5xl mx-auto"
          >
            <SquadComms />
          </motion.div>
        )}

        {activeTab === 'friends' && (
          <motion.div 
            id="add-friends"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel rounded-2xl border border-kz-border flex flex-col max-w-3xl mx-auto"
          >
            <div className="p-6 border-b border-kz-border flex flex-col gap-4 bg-black/40 rounded-t-2xl">
              <div className="flex items-center space-x-3">
                <Users className="w-6 h-6 text-kz-primary" />
                <h2 className="text-xl font-black uppercase tracking-tighter">Friends Network</h2>
              </div>
              
              {currentUser?.friends && currentUser.friends.length > 0 && (
                <div className="mb-4">
                  <h3 className="text-sm font-black uppercase text-kz-primary mb-3">My Squad / Friends</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentUser.friends.map(friendId => {
                      const friend = registeredUsers.find(u => u.id === friendId);
                      if (!friend) return null;
                      return (
                        <div key={friendId} className="bg-black/50 border border-zinc-800 p-3 rounded-lg flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-700 overflow-hidden shrink-0">
                             {friend.dp ? <img src={friend.dp} className="w-full h-full object-cover" /> : <User className="w-5 h-5 m-1.5 text-zinc-500" />}
                          </div>
                          <div className="flex-1 min-w-0">
                             <p className="text-sm font-bold text-white truncate">{friend.ign || friend.username}</p>
                             <p className="text-[10px] text-zinc-500 font-mono">UID: {friend.username}</p>
                          </div>
                          <div className="flex space-x-2">
                            {confirmRemoveId === friend.id ? (
                              <>
                                <button
                                  onClick={() => setConfirmRemoveId(null)}
                                  className="px-2 py-1 bg-zinc-800 text-[10px] uppercase font-bold text-white rounded hover:bg-zinc-700"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => {
                                    playClick();
                                    removeFriend(friend.id);
                                    setConfirmRemoveId(null);
                                  }}
                                  className="px-2 py-1 bg-red-500/20 text-[10px] uppercase font-bold text-red-500 border border-red-500/30 rounded hover:bg-red-500 hover:text-white"
                                >
                                  Remove
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleStartDirectMessage(friend.id)}
                                  onMouseEnter={playHover}
                                  className="p-2 bg-zinc-900 border border-zinc-700 rounded-lg hover:border-kz-primary hover:text-kz-primary text-zinc-400 transition-colors"
                                  title="Direct Message"
                                >
                                  <MessageSquare className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    playClick();
                                    setConfirmRemoveId(friend.id);
                                  }}
                                  onMouseEnter={playHover}
                                  className="p-2 bg-zinc-900 border border-zinc-700 rounded-lg hover:border-red-500 hover:text-red-500 text-zinc-400 transition-colors"
                                  title="Remove Friend"
                                >
                                  <UserMinus className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <h3 className="text-sm font-black uppercase text-kz-primary mt-4">Discover Operatives</h3>
              <input 
                type="text" 
                placeholder="Search by IGN or UID..."
                value={friendSearch}
                onChange={(e) => setFriendSearch(e.target.value)}
                className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all text-sm font-mono"
              />
            </div>
            <div className="p-6 flex-1 max-h-[400px] overflow-y-auto space-y-3">
              {availableFriends.length === 0 ? (
                <div className="text-center text-zinc-500 py-10">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="font-mono uppercase tracking-wider text-sm">{friendSearch ? 'No operatives match your search.' : 'No new operatives found.'}</p>
                </div>
              ) : (
                availableFriends.map(user => (
                  <div key={user.id} className="bg-black/30 border border-kz-border/50 p-4 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-zinc-800 overflow-hidden border border-zinc-700">
                        {user.dp ? (
                          <img src={user.dp} alt={user.username} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-6 h-6 m-2 text-zinc-500" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{user.ign || user.username}</p>
                        <p className="text-[10px] text-zinc-500 font-mono uppercase">UID: {user.username} • LVL {user.level || 78}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddFriend(user.id)}
                      disabled={user.pendingRequests?.includes(currentUser?.id || '')}
                      onMouseEnter={playHover}
                      className="p-2 bg-zinc-900 border border-zinc-700 rounded-lg hover:border-kz-primary hover:text-kz-primary text-zinc-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title={user.pendingRequests?.includes(currentUser?.id || '') ? "Request Sent" : "Send Friend Request"}
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'notifications' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel rounded-2xl border border-kz-border flex flex-col max-w-3xl mx-auto"
          >
            <div className="p-6 border-b border-kz-border flex items-center justify-between bg-black/40 rounded-t-2xl">
              <div className="flex items-center space-x-3">
                <Bell className="w-6 h-6 text-kz-primary" />
                <h2 className="text-xl font-black uppercase tracking-tighter">Notifications</h2>
              </div>
              <button
                onClick={() => { playSound('click'); markAllNotificationsRead(); }}
                className="text-xs text-kz-primary hover:text-white transition-colors font-mono uppercase tracking-wider"
              >
                Mark All Read
              </button>
            </div>
            <div className="p-6 flex-1 space-y-4">
              {(() => {
                const { pendingRequests = [] } = currentUser || {};
                const userNotifications = notifications.filter(n => n.targetRole === 'user' && n.targetUserId === currentUser?.id);
                
                if (pendingRequests.length === 0 && userNotifications.length === 0) {
                  return (
                    <div className="text-center text-zinc-500 py-10">
                      <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="font-mono uppercase tracking-wider text-sm">No new notifications.</p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {pendingRequests.length > 0 && (
                      <div className="mb-6">
                        <h3 className="text-sm font-black uppercase text-kz-primary tracking-widest border-b border-zinc-800 pb-2 mb-3">Friend Requests</h3>
                        {pendingRequests.map(requesterId => {
                          const requester = registeredUsers.find(u => u.id === requesterId);
                          if (!requester) return null;
                          return (
                            <div key={`req-${requesterId}`} className="p-4 mb-3 rounded-lg bg-zinc-900 border border-zinc-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center space-x-3">
                                <UserPlus className="w-5 h-5 text-kz-primary" />
                                <div>
                                  <span className="text-sm font-bold text-white block">{requester.ign || requester.username}</span>
                                  <span className="text-[10px] text-zinc-400 font-mono block">wants to add you as a friend.</span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => { playClick(); acceptFriendRequest(requesterId); }}
                                  onMouseEnter={playHover}
                                  className="px-4 py-2 bg-kz-primary/20 hover:bg-kz-primary text-kz-primary hover:text-black border border-kz-primary/50 text-[10px] font-bold uppercase rounded transition-colors"
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() => { playClick(); rejectFriendRequest(requesterId); }}
                                  onMouseEnter={playHover}
                                  className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/30 text-[10px] font-bold uppercase rounded transition-colors"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                    
                    {userNotifications.length > 0 && (
                      <div>
                        <h3 className="text-sm font-black uppercase text-kz-primary tracking-widest border-b border-zinc-800 pb-2 mb-3">Personal Activity</h3>
                        {userNotifications.map(notif => (
                          <div 
                            key={notif.id} 
                            className={`p-4 mb-2 rounded-lg border transition-colors ${notif.read ? 'bg-black/40 border-transparent' : 'bg-kz-primary/10 border-kz-primary/30'}`}
                          >
                            <div className="flex justify-between items-start">
                              <h4 className={`text-sm font-bold ${notif.read ? 'text-zinc-300' : 'text-white'}`}>{notif.title}</h4>
                              <div className="flex items-center space-x-2">
                                {!notif.read && (
                                  <button 
                                    onClick={() => { playClick(); markNotificationRead(notif.id); }} 
                                    onMouseEnter={playHover}
                                    className="text-kz-primary hover:text-white transition-colors"
                                    title="Mark as Read"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                )}
                                <button 
                                  onClick={() => { playClick(); deleteNotification(notif.id); }} 
                                  onMouseEnter={playHover}
                                  className="text-zinc-500 hover:text-red-500 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            <p className="text-sm text-zinc-400 mt-1">{notif.message}</p>
                            <p className="text-[10px] text-zinc-600 mt-3 font-mono">{new Date(notif.timestamp).toLocaleString()}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </motion.div>
        )}

        {activeTab === 'alerts' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel rounded-2xl border border-kz-border flex flex-col max-w-3xl mx-auto"
          >
            <div className="p-6 border-b border-kz-border flex items-center space-x-3 bg-black/40 rounded-t-2xl">
              <AlertTriangle className="w-6 h-6 text-kz-primary" />
              <h2 className="text-xl font-black uppercase tracking-tighter">System Alerts</h2>
            </div>
            <div className="p-6 flex-1 space-y-4">
              {(() => {
                const adminAlerts = notifications.filter(n => n.targetRole === 'all' || (n.targetRole === currentUser?.role && currentUser?.role !== 'user'));
                
                if (adminAlerts.length === 0) {
                  return (
                    <div className="text-center text-zinc-500 py-10">
                      <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="font-mono uppercase tracking-wider text-sm">No system alerts.</p>
                    </div>
                  );
                }

                return adminAlerts.map(notif => (
                  <div 
                    key={notif.id} 
                    className={`p-4 mb-2 rounded-lg border transition-colors ${notif.read ? 'bg-black/40 border-transparent' : 'bg-red-900/20 border-red-500/30'}`}
                  >
                    <div className="flex justify-between items-start">
                      <h4 className={`text-sm font-bold ${notif.read ? 'text-zinc-300' : 'text-red-400'}`}>{notif.title}</h4>
                      <div className="flex items-center space-x-2">
                        {!notif.read && (
                          <button 
                            onClick={() => { playClick(); markNotificationRead(notif.id); }} 
                            onMouseEnter={playHover}
                            className="text-red-400 hover:text-white transition-colors"
                            title="Mark as Read"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => { playClick(); deleteNotification(notif.id); }} 
                          onMouseEnter={playHover}
                          className="text-zinc-500 hover:text-red-500 transition-colors"
                          title="Delete Alert"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-zinc-400 mt-1">{notif.message}</p>
                    <p className="text-[10px] text-zinc-600 mt-3 font-mono">{new Date(notif.timestamp).toLocaleString()}</p>
                  </div>
                ));
              })()}
            </div>
          </motion.div>
        )}

        {activeTab === 'anomaly' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel rounded-2xl border border-kz-border flex flex-col max-w-3xl mx-auto"
          >
            <div className="p-6 border-b border-kz-border flex items-center space-x-3 bg-black/40 rounded-t-2xl">
              <ShieldAlert className="w-6 h-6 text-kz-primary" />
              <h2 className="text-xl font-black uppercase tracking-tighter">Anomaly Reporting</h2>
            </div>
            <div className="p-6 space-y-6">
              <form onSubmit={handleSubmitComplaint} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Issue Subject</label>
                  <input 
                    type="text" 
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                    className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                    placeholder="E.g. Server Disconnect"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Detailed Report</label>
                  <textarea 
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    rows={3}
                    className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all resize-none"
                    placeholder="Describe the anomaly encountered..."
                  />
                </div>
                <button
                  type="submit"
                  onMouseEnter={playHover}
                  className="w-full bg-zinc-900 border border-zinc-700 hover:border-kz-primary hover:text-kz-primary text-white font-mono py-3 rounded-lg uppercase tracking-wider text-sm transition-colors flex items-center justify-center space-x-2 group"
                >
                  <span>{submitted ? 'Report Transmitted' : 'Submit Report'}</span>
                  <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </form>

              {myComplaints.length > 0 && (
                <div className="mt-8 pt-6 border-t border-kz-border">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 space-y-3 sm:space-y-0">
                    <h3 className="text-sm font-black uppercase tracking-tighter text-zinc-400">Recent Reports</h3>
                    <div className="flex space-x-2">
                      {['all', 'pending', 'reviewed', 'resolved'].map(status => (
                        <button
                          key={status}
                          onClick={() => { playClick(); setFilterStatus(status); }}
                          onMouseEnter={playHover}
                          className={`text-[10px] uppercase font-mono px-3 py-1 rounded transition-colors ${
                            filterStatus === status 
                              ? 'bg-kz-primary text-black font-bold' 
                              : 'bg-zinc-900 text-zinc-500 hover:text-white border border-zinc-800'
                          }`}
                        >
                          {status === 'reviewed' ? 'In Progress' : status}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {filteredComplaints.length === 0 ? (
                    <div className="text-center py-6 text-zinc-500 font-mono text-sm border border-dashed border-zinc-800 rounded-lg">
                      No reports match this status.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                      {filteredComplaints.map(c => (
                        <div key={c.id} className={`p-4 rounded-lg border flex flex-col space-y-2 transition-colors ${
                          c.status === 'resolved' ? 'bg-green-500/5 border-green-500/30' :
                          c.status === 'reviewed' ? 'bg-blue-500/5 border-blue-500/30' :
                          'bg-black/30 border-kz-border/50'
                        }`}>
                          <div className="flex justify-between items-start">
                            <div>
                              <p className={`text-sm font-bold ${c.status === 'resolved' ? 'text-green-400' : 'text-white'}`}>{c.subject}</p>
                              <p className="text-xs text-zinc-500 font-mono mt-1">{new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString()}</p>
                            </div>
                            <span className={`text-[10px] uppercase font-mono px-2 py-1 rounded whitespace-nowrap flex items-center gap-1.5 ${
                              c.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                              c.status === 'reviewed' ? 'bg-blue-500/20 text-blue-500' : 'bg-green-500/20 text-green-500'
                            }`}>
                              {c.status === 'resolved' && (
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                              )}
                              {c.status === 'reviewed' ? 'in progress' : c.status}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 mt-1">{c.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'security' && (
          <motion.div 
            id="account-security"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="glass-panel rounded-2xl border border-kz-border flex flex-col max-w-3xl mx-auto"
          >
            <div className="p-6 border-b border-kz-border flex items-center space-x-3 bg-black/40 rounded-t-2xl">
              <Lock className="w-6 h-6 text-kz-primary" />
              <h2 className="text-xl font-black uppercase tracking-tighter">Account Security</h2>
            </div>
            <div className="p-6 space-y-6">
              {securitySuccess && (
                <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-4 rounded-lg font-mono text-sm text-center">
                  {securitySuccess}
                </div>
              )}
              
              {securityError && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-lg font-mono text-sm text-center mb-4">
                  {securityError}
                </div>
              )}

              <form onSubmit={handleUpdateSecurity} className="space-y-4 max-w-md mx-auto w-full">
                <div>
                  <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Security Question</label>
                  <select
                    value={securityQuestion}
                    onChange={(e) => setSecurityQuestion(e.target.value)}
                    className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all mb-4"
                  >
                    <option value="What is your name?">What is your name?</option>
                    <option value="What is your living state?">What is your living state?</option>
                    <option value="What is your mother's name?">What is your mother's name?</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">New Answer</label>
                  <input 
                    type="text" 
                    value={securityAnswer}
                    onChange={(e) => setSecurityAnswer(e.target.value)}
                    required
                    className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                    placeholder="Enter new answer"
                  />
                </div>
                <button
                  type="submit"
                  onMouseEnter={playHover}
                  className="w-full bg-kz-primary hover:bg-[#E5C158] text-black font-bold font-mono py-3 rounded-lg uppercase tracking-wider text-sm transition-colors"
                >
                  Update Security Info
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {activeTab === 'danger' && (
          <motion.div 
            id="danger-zone"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="glass-panel rounded-2xl border border-red-500/30 flex flex-col overflow-hidden bg-red-900/5 max-w-3xl mx-auto"
          >
            <div className="p-6 border-b border-red-500/20 flex items-center space-x-3 bg-black/40">
              <Trash2 className="w-6 h-6 text-red-500" />
              <h2 className="text-xl font-black uppercase tracking-tighter text-red-500">Danger Zone</h2>
            </div>
            <div className="p-6">
              {!showDeleteConfirm ? (
                <div className="flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
                  <div>
                    <h3 className="text-white font-bold mb-1">Delete Account</h3>
                    <p className="text-xs text-zinc-400 font-mono">Permanently remove your account and all associated data.</p>
                  </div>
                  <button
                    onClick={() => {
                      playSound('click');
                      setShowDeleteConfirm(true);
                    }}
                    className="bg-transparent border border-red-500 text-red-500 hover:bg-red-500 hover:text-white px-6 py-2 rounded-lg font-mono text-sm uppercase tracking-wider transition-colors shrink-0"
                  >
                    Delete Account
                  </button>
                </div>
              ) : (
                <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-6 text-center space-y-4">
                  <h3 className="text-red-500 font-bold text-lg uppercase tracking-wider">Are you absolutely sure?</h3>
                  <p className="text-sm text-zinc-300">This action cannot be undone. This will permanently delete your account, stats, and remove your data from our servers.</p>
                  
                  <div className="flex flex-col sm:flex-row justify-center space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
                    <button
                      onClick={() => {
                        playSound('click');
                        setShowDeleteConfirm(false);
                      }}
                      className="bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-2 rounded-lg font-mono text-sm uppercase tracking-wider transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleDeleteAccount}
                      className="bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-lg font-mono text-sm uppercase tracking-wider transition-colors shadow-[0_0_15px_rgba(220,38,38,0.5)]"
                    >
                      Yes, Delete My Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'about' && (
          <AboutSection />
        )}
      </div>
    </div>
  );
}
