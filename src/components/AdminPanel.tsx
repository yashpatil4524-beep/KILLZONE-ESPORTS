import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { useAppStore } from '../store';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Upload, BellRing, Activity, ShieldCheck, CheckCircle2, ShieldAlert, FileText, Trash2, ServerCrash, Power } from 'lucide-react';
import { useSoundEffects } from '../hooks/useSoundEffects';
import Leaderboard from './Leaderboard';
import CommsSurveillance from './CommsSurveillance';
import SquadComms from './SquadComms';
import AboutSection from './AboutSection';
import AdminSecurity from './AdminSecurity';

export default function AdminPanel() {
  const { 
    registeredUsers,
    complaints, 
    updateComplaintStatus, 
    setUserAgreementUrl,
    userAgreementUrl,
    userAgreementDate,
    addNotification,
    announcePlayerOfDay,
    maintenanceMode,
    setMaintenanceMode,
    banUser,
    timeoutUser,
    unbanUser,
    adminDeleteAccount,
    activeTab
  } = useAppStore();
  const { playSound } = useSoundEffects();
  
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterTime, setFilterTime] = useState<string>('all-time');
  const [playerOfDayId, setPlayerOfDayId] = useState('');
  const [playerOfDayName, setPlayerOfDayName] = useState('');
  const [playerOfDayKills, setPlayerOfDayKills] = useState('');
  const [showPotdSuggestions, setShowPotdSuggestions] = useState(false);
  
  const [manageUserSearch, setManageUserSearch] = useState('');
  const [banReason, setBanReason] = useState('');
  const [timeoutDuration, setTimeoutDuration] = useState('30');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeUsers = registeredUsers.length;
  const pendingComplaints = complaints.filter(c => c.status === 'pending').length;

  const realActivityData = React.useMemo(() => {
    // Generate data for the last 6 days + today
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      
      // Count complaints created on this day
      const count = complaints.filter(c => {
        const cDate = new Date(c.createdAt);
        return cDate.getDate() === d.getDate() && cDate.getMonth() === d.getMonth() && cDate.getFullYear() === d.getFullYear();
      }).length;
      
      data.push({ time: dateStr, activeUsers: count });
    }
    return data;
  }, [complaints]);

  const filteredComplaints = complaints.filter(c => {
    if (filterStatus !== 'all' && c.status !== filterStatus) return false;
    
    if (filterTime === 'past-year') {
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      if (new Date(c.createdAt) < oneYearAgo) return false;
    }
    
    return true;
  });

  const matchedUsers = React.useMemo(() => {
    if (!playerOfDayId.trim()) return [];
    const search = playerOfDayId.toLowerCase();
    return registeredUsers.filter(u => 
      u.role === 'user' && 
      (u.username.toLowerCase().includes(search) || (u.ign && u.ign.toLowerCase().includes(search)))
    );
  }, [playerOfDayId, registeredUsers]);

  const handlePotdIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPlayerOfDayId(val);
    setShowPotdSuggestions(true);
    const user = registeredUsers.find(u => u.username === val || u.id === val);
    if (user) {
      setPlayerOfDayName(user.ign || user.username);
    }
  };

  const handleAnnouncePlayerOfDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (playerOfDayId && playerOfDayName) {
      playSound('success');
      const killsNum = parseInt(playerOfDayKills, 10) || 0;
      announcePlayerOfDay(playerOfDayId, playerOfDayName, killsNum);
      setPlayerOfDayId('');
      setPlayerOfDayName('');
      setPlayerOfDayKills('');
      setShowPotdSuggestions(false);
    }
  };

  const handleSendNotification = (e: React.FormEvent) => {
    e.preventDefault();
    if (notifTitle && notifMsg) {
      playSound('success');
      addNotification(notifTitle, notifMsg);
      setNotifTitle('');
      setNotifMsg('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        playSound('success');
        setUserAgreementUrl(url);
        addNotification('📄 Protocol Updated', 'A new combat protocol document has been uploaded by command.', 'all');
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  const playHover = () => playSound('hover');
  const playClick = () => playSound('click');

  return (
    <div className="space-y-8">
      {activeTab === 'comms_surveillance' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <CommsSurveillance />
        </motion.div>
      )}

      {(activeTab === 'dashboard' || !activeTab) && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-6 rounded-2xl border border-kz-border flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-zinc-400 font-mono uppercase tracking-wider mb-1">Active Operatives</p>
            <h2 className="text-4xl font-black uppercase text-white">{activeUsers}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-kz-primary/10 border border-kz-primary flex items-center justify-center text-kz-primary">
            <Users className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-2xl border border-kz-border flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-zinc-400 font-mono uppercase tracking-wider mb-1">Pending Reports</p>
            <h2 className="text-4xl font-black uppercase text-white">{pendingComplaints}</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-yellow-500/10 border border-yellow-500/50 flex items-center justify-center text-yellow-500">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel p-6 rounded-2xl border border-kz-border flex items-center justify-between"
        >
          <div>
            <p className="text-xs text-zinc-400 font-mono uppercase tracking-wider mb-1">Server Status</p>
            <h2 className="text-2xl font-black uppercase text-green-500">OPTIMAL</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-500/10 border border-green-500/50 flex items-center justify-center text-green-500">
            <Activity className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Analytics Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-kz-border"
        >
          <div className="mb-6">
            <h2 className="text-xl font-black tracking-tighter uppercase">Reports Activity (7 Days)</h2>
            <p className="text-xs text-zinc-500 font-mono mt-1">Historical report patterns</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={realActivityData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                <XAxis dataKey="time" stroke="#555" tick={{ fill: '#555', fontSize: 12, fontFamily: 'monospace' }} />
                <YAxis stroke="#555" tick={{ fill: '#555', fontSize: 12, fontFamily: 'monospace' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0c', borderColor: '#D4AF37', borderRadius: '8px' }}
                  itemStyle={{ color: '#D4AF37', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="activeUsers" stroke="#D4AF37" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Command Center Tools */}
        <div className="space-y-6">
          {/* File Upload */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-panel p-6 rounded-2xl border border-kz-border"
          >
            <h3 className="text-sm font-black tracking-tighter uppercase mb-4 flex items-center">
              <Upload className="w-4 h-4 mr-2 text-kz-primary" />
              Update Protocol (PDF)
            </h3>
            
            <div 
              onClick={() => { if (!userAgreementUrl) { playClick(); fileInputRef.current?.click(); } }}
              onMouseEnter={playHover}
              className={`border-2 ${userAgreementUrl ? 'border-solid border-kz-primary' : 'border-dashed border-zinc-700 hover:border-kz-primary'} rounded-xl p-8 text-center transition-colors bg-black/30 group ${!userAgreementUrl ? 'cursor-pointer' : ''}`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="application/pdf"
                onChange={handleFileUpload}
              />
              
              {userAgreementUrl ? (
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-kz-primary/20 rounded-full flex items-center justify-center mb-3">
                    <FileText className="w-6 h-6 text-kz-primary" />
                  </div>
                  <span className="text-sm font-bold text-white mb-1">Protocol Active</span>
                  {userAgreementDate && (
                    <span className="text-[10px] text-zinc-500 font-mono mb-4">
                      {new Date(userAgreementDate).toLocaleDateString()}
                    </span>
                  )}
                  <div className="flex space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playClick();
                        fileInputRef.current?.click();
                      }}
                      className="px-3 py-1.5 text-[10px] font-mono bg-zinc-800 hover:bg-zinc-700 text-white rounded transition-colors uppercase"
                    >
                      Replace
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playClick();
                        setUserAgreementUrl(null, null);
                        addNotification('📄 Protocol Removed', 'The combat protocol document has been removed.', 'all');
                      }}
                      className="px-3 py-1.5 text-[10px] font-mono bg-red-900/50 hover:bg-red-900 text-white border border-red-500/50 rounded transition-colors uppercase flex items-center"
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      Delete
                    </button>
                  </div>
                </div>
              ) : uploadSuccess ? (
                <div className="flex flex-col items-center text-green-500">
                  <CheckCircle2 className="w-8 h-8 mb-2" />
                  <span className="text-xs font-mono uppercase">Protocol Updated</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-zinc-500 group-hover:text-kz-primary transition-colors">
                  <Upload className="w-8 h-8 mb-2" />
                  <span className="text-xs font-mono uppercase">Click to browse PDF</span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Server Controls */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45 }}
            className={`glass-panel p-6 rounded-2xl border ${maintenanceMode ? 'border-red-500/50 bg-red-900/10' : 'border-kz-border'}`}
          >
            <h3 className="text-sm font-black tracking-tighter uppercase mb-4 flex items-center text-white">
              <ServerCrash className={`w-4 h-4 mr-2 ${maintenanceMode ? 'text-red-500' : 'text-kz-primary'}`} />
              Server Controls
            </h3>
            
            <div className="flex flex-col space-y-3">
              <div className="flex items-center justify-between bg-black/40 p-3 rounded-lg border border-zinc-800">
                <div>
                  <div className="text-sm font-bold text-white uppercase tracking-wider">Maintenance Mode</div>
                  <div className="text-xs font-mono text-zinc-500">Block all user logins</div>
                </div>
                <button
                  onClick={() => {
                    playClick();
                    setMaintenanceMode(!maintenanceMode);
                    if (!maintenanceMode) {
                      addNotification('⚠️ SYSTEM OFFLINE', 'Server is entering maintenance mode. All access restricted.', 'all');
                    } else {
                      addNotification('🟢 SYSTEM ONLINE', 'Maintenance complete. Server is now operational.', 'all');
                    }
                  }}
                  className={`px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider font-bold transition-colors flex items-center ${maintenanceMode ? 'bg-zinc-800 text-white hover:bg-zinc-700' : 'bg-red-900/50 text-red-500 hover:bg-red-900 hover:text-white border border-red-500/30'}`}
                >
                  <Power className="w-4 h-4 mr-2" />
                  {maintenanceMode ? 'Restart Server' : 'Shut Down'}
                </button>
              </div>
            </div>
          </motion.div>

          {/* Broadcast Notification */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-panel p-6 rounded-2xl border border-kz-border neon-border relative overflow-hidden"
          >
            <h3 className="text-sm font-black tracking-tighter uppercase mb-4 flex items-center text-white">
              <BellRing className="w-4 h-4 mr-2 text-kz-primary" />
              Global Comms Broadcast
            </h3>
            <form onSubmit={handleSendNotification} className="space-y-3 relative z-10">
              <input 
                type="text" 
                placeholder="Alert Title" 
                value={notifTitle}
                onChange={e => setNotifTitle(e.target.value)}
                className="w-full bg-black/60 border border-kz-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-kz-primary"
                required
              />
              <textarea 
                placeholder="Transmission message..." 
                value={notifMsg}
                onChange={e => setNotifMsg(e.target.value)}
                className="w-full bg-black/60 border border-kz-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-kz-primary resize-none h-20"
                required
              />
              <button 
                type="submit" 
                onMouseEnter={playHover}
                className="w-full bg-kz-primary hover:bg-[#E5C158] text-black font-black uppercase text-xs py-2 rounded transition-colors tracking-widest"
              >
                Transmit Alert
              </button>
            </form>
          </motion.div>
          {/* Player of the Day Broadcast */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55 }}
            className="glass-panel p-6 rounded-2xl border border-kz-border neon-border relative overflow-hidden"
          >
            <h3 className="text-sm font-black tracking-tighter uppercase mb-4 flex items-center text-white">
              <ShieldAlert className="w-4 h-4 mr-2 text-yellow-400" />
              Announce Player of the Day
            </h3>
            <form onSubmit={handleAnnouncePlayerOfDay} className="space-y-4 relative z-10">
              <div className="relative">
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Operative UID</label>
                <input 
                  type="text"
                  placeholder="Enter UID..."
                  value={playerOfDayId}
                  onChange={handlePotdIdChange}
                  onFocus={() => setShowPotdSuggestions(true)}
                  className="w-full bg-black/60 border border-kz-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-kz-primary font-mono"
                  required
                />
                
                {/* Auto-listed active operatives suggestion dropdown */}
                {showPotdSuggestions && matchedUsers.length > 0 && (
                  <div className="absolute left-0 right-0 mt-1 bg-zinc-950 border border-kz-border rounded-lg shadow-2xl z-50 max-h-48 overflow-y-auto divide-y divide-zinc-800/60">
                    <div className="flex items-center justify-between px-3 py-1.5 bg-black/80 border-b border-kz-border/30">
                      <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">Select Registered Operative</span>
                      <button 
                        type="button" 
                        onClick={() => setShowPotdSuggestions(false)}
                        className="text-[10px] text-zinc-400 hover:text-white font-mono hover:underline"
                      >
                        [Close]
                      </button>
                    </div>
                    {matchedUsers.map((user) => (
                      <button
                        key={user.id}
                        type="button"
                        onClick={() => {
                          setPlayerOfDayId(user.username);
                          setPlayerOfDayName(user.ign || user.username);
                          setShowPotdSuggestions(false);
                          playClick();
                        }}
                        className="w-full text-left px-3 py-2 hover:bg-kz-primary/10 transition-colors flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-2">
                          <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-[10px] text-zinc-400 shrink-0">
                            {(user.ign || user.username).substring(0, 1).toUpperCase()}
                          </div>
                          <span className="text-sm font-bold text-white">{user.ign || user.username}</span>
                        </div>
                        <span className="text-xs font-mono text-zinc-500">UID: {user.username}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Player Name</label>
                <input 
                  type="text"
                  placeholder="Player Name (Auto-filled if registered)"
                  value={playerOfDayName}
                  onChange={(e) => setPlayerOfDayName(e.target.value)}
                  className="w-full bg-black/60 border border-kz-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-kz-primary font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider mb-1">Combat Kills</label>
                <input 
                  type="number"
                  placeholder="Enter Kills achieved..."
                  value={playerOfDayKills}
                  onChange={(e) => setPlayerOfDayKills(e.target.value)}
                  className="w-full bg-black/60 border border-kz-border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-kz-primary font-mono"
                  required
                  min="0"
                />
              </div>

              <button 
                type="submit" 
                onMouseEnter={playHover}
                className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-black uppercase text-xs py-2.5 rounded transition-colors tracking-widest mt-2"
              >
                Announce POTD
              </button>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Operative Management (Ban / Timeout) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.58 }}
        className="glass-panel p-6 rounded-2xl border border-kz-border border-red-500/20"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
          <h3 className="text-lg font-black tracking-tighter uppercase text-red-400 flex items-center">
            <ShieldAlert className="w-5 h-5 mr-2" />
            Operative Access Management
          </h3>
          <input 
            type="text" 
            placeholder="Search Operative UID..."
            value={manageUserSearch}
            onChange={(e) => setManageUserSearch(e.target.value)}
            className="w-full md:w-64 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-red-500 font-mono text-sm"
          />
        </div>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-zinc-500 font-mono text-xs uppercase tracking-wider border-b border-zinc-800">
                <th className="pb-3 px-4">UID / Name</th>
                <th className="pb-3 px-4">Status</th>
                <th className="pb-3 px-4 w-1/3">Reason</th>
                <th className="pb-3 px-4">Duration</th>
                <th className="pb-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {registeredUsers
                .filter(u => u.role === 'user' && (manageUserSearch === '' || u.username.includes(manageUserSearch) || u.ign?.toLowerCase().includes(manageUserSearch.toLowerCase())))
                .reduce((unique, item) => unique.find(u => u.username === item.username) ? unique : [...unique, item], [] as typeof registeredUsers)
                .map(user => (
                <tr key={user.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-bold text-white">{user.ign || user.username}</p>
                    <p className="text-xs text-zinc-500 font-mono">{user.username}</p>
                  </td>
                  <td className="py-3 px-4">
                    {user.banned ? (
                      <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-red-500/20 text-red-500 border border-red-500/30">Banned</span>
                    ) : user.timeoutUntil && new Date(user.timeoutUntil) > new Date() ? (
                      <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-yellow-500/20 text-yellow-500 border border-yellow-500/30">Timeout</span>
                    ) : (
                      <span className="text-[10px] uppercase font-mono px-2 py-1 rounded bg-green-500/20 text-green-500 border border-green-500/30">Active</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <input 
                      type="text" 
                      placeholder="Reason for action..."
                      defaultValue={user.banReason || ''}
                      onChange={(e) => setBanReason(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-red-500"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <select
                      onChange={(e) => setTimeoutDuration(e.target.value)}
                      className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-yellow-500 cursor-pointer"
                    >
                      <option value="30">30 Seconds</option>
                      <option value="300">5 Minutes</option>
                      <option value="3600">1 Hour</option>
                      <option value="86400">1 Day</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right flex justify-end space-x-2">
                    {user.banned || (user.timeoutUntil && new Date(user.timeoutUntil) > new Date()) ? (
                      <button
                        onClick={() => { playClick(); unbanUser(user.id); addNotification('Access Restored', `Operative ${user.username} access restored.`, 'user', user.id); }}
                        onMouseEnter={playHover}
                        className="px-3 py-1 bg-green-900/50 hover:bg-green-900 text-white border border-green-500/50 rounded text-xs font-mono uppercase transition-colors"
                      >
                        Unban
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => { playClick(); timeoutUser(user.id, parseInt(timeoutDuration, 10), banReason || 'Temporary Restriction'); addNotification('Operative Timeout', `Operative ${user.username} has been timed out.`, 'user', user.id); }}
                          onMouseEnter={playHover}
                          className="px-3 py-1 bg-yellow-900/50 hover:bg-yellow-900 text-white border border-yellow-500/50 rounded text-xs font-mono uppercase transition-colors"
                        >
                          Timeout
                        </button>
                        <button
                          onClick={() => { playClick(); banUser(user.id, banReason || 'Violation of rules'); addNotification('Operative Banned', `Operative ${user.username} has been permanently banned.`, 'user', user.id); }}
                          onMouseEnter={playHover}
                          className="px-3 py-1 bg-red-900/50 hover:bg-red-900 text-white border border-red-500/50 rounded text-xs font-mono uppercase transition-colors"
                        >
                          Ban
                        </button>
                      </>
                    )}
                    <button
                      onClick={() => { 
                        playClick(); 
                        if (confirm(`Are you sure you want to completely delete ${user.username}'s account?`)) {
                          adminDeleteAccount(user.id); 
                        }
                      }}
                      onMouseEnter={playHover}
                      className="px-3 py-1 bg-red-950 hover:bg-red-900 text-white border border-red-700/50 rounded text-xs font-mono uppercase transition-colors ml-2"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Complaints List (Admin View) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-panel p-6 rounded-2xl border border-kz-border"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 space-y-4 md:space-y-0">
          <h3 className="text-lg font-black tracking-tighter uppercase">Operative Anomaly Reports</h3>
          
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <select 
              value={filterTime}
              onChange={(e) => { playClick(); setFilterTime(e.target.value); }}
              onMouseEnter={playHover}
              className="bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs rounded-lg px-3 py-2 outline-none focus:border-kz-primary font-mono cursor-pointer"
            >
              <option value="all-time">All Time (No Expiry)</option>
              <option value="past-year">Past 1 Year</option>
            </select>
            
            <div className="flex rounded-lg overflow-hidden border border-zinc-700">
              {['all', 'pending', 'reviewed', 'resolved'].map(status => (
                <button
                  key={status}
                  onClick={() => { playClick(); setFilterStatus(status); }}
                  onMouseEnter={playHover}
                  className={`text-[10px] uppercase font-mono px-3 py-2 transition-colors ${
                    filterStatus === status 
                      ? 'bg-kz-primary text-black font-bold' 
                      : 'bg-zinc-900 text-zinc-500 hover:text-white hover:bg-zinc-800'
                  }`}
                >
                  {status === 'reviewed' ? 'in progress' : status}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-zinc-500 font-mono text-xs uppercase tracking-wider border-b border-zinc-800">
                <th className="pb-3 px-4">Operative</th>
                <th className="pb-3 px-4">Subject</th>
                <th className="pb-3 px-4">Date</th>
                <th className="pb-3 px-4">Status</th>
                <th className="pb-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-500 font-mono text-sm border-b-0">
                    No reports match this criteria.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map(complaint => (
                  <tr key={complaint.id} className="hover:bg-white/5 transition-colors group">
                  <td className="py-4 px-4 font-bold text-white">{complaint.username}</td>
                  <td className="py-4 px-4 text-zinc-300">{complaint.subject}</td>
                  <td className="py-4 px-4 text-zinc-500 font-mono text-xs">{new Date(complaint.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 px-4">
                    <span className={`text-[10px] uppercase font-mono px-2 py-1 rounded ${
                      complaint.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/30' :
                      complaint.status === 'reviewed' ? 'bg-blue-500/20 text-blue-500 border border-blue-500/30' : 
                      'bg-green-500/20 text-green-500 border border-green-500/30'
                    }`}>
                      {complaint.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <select 
                      className="bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs rounded px-2 py-1 outline-none focus:border-kz-primary font-mono cursor-pointer"
                      value={complaint.status}
                      onMouseEnter={playHover}
                      onChange={(e) => {
                        playClick();
                        updateComplaintStatus(complaint.id, e.target.value as any);
                      }}
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Leaderboard Panel (Admin View) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="h-[500px]"
      >
        <Leaderboard />
      </motion.div>
      </>)}

      {activeTab === 'about' && (
        <AboutSection />
      )}

      {activeTab === 'security' && (
        <AdminSecurity />
      )}
    </div>
  );
}
