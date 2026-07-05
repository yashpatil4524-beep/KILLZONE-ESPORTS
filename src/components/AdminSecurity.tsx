import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAppStore } from '../store';
import { useSoundEffects } from '../hooks/useSoundEffects';
import { Shield, Save, Eye, EyeOff } from 'lucide-react';

export default function AdminSecurity() {
  const { adminCredentials, updateAdminCredentials, addNotification } = useAppStore();
  const { playSound } = useSoundEffects();
  
  const [username, setUsername] = useState(adminCredentials?.username || '');
  const [password, setPassword] = useState(adminCredentials?.password || '');
  const [showPassword, setShowPassword] = useState(false);
  
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && password.trim()) {
      playSound('success');
      updateAdminCredentials(username, password);
      addNotification('Security Updated', 'Admin credentials have been updated successfully.', 'admin');
    } else {
      playSound('error');
    }
  };

  const playHover = () => playSound('hover');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center space-x-3 mb-6">
        <Shield className="w-8 h-8 text-kz-primary" />
        <h2 className="text-2xl font-black uppercase tracking-tighter">Admin Security</h2>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 border border-kz-border rounded-xl"
      >
        <p className="text-sm text-zinc-400 mb-6 font-mono">
          Update the central command credentials used to access this admin panel. These credentials are required for future logins.
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Admin Username (ID)</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-black/50 border border-zinc-800 rounded px-4 py-3 text-white font-mono focus:border-kz-primary focus:outline-none transition-colors"
              placeholder="Enter admin ID"
              required
            />
          </div>
          
          <div>
            <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Admin Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/50 border border-zinc-800 rounded px-4 py-3 text-white font-mono focus:border-kz-primary focus:outline-none transition-colors"
                placeholder="Enter admin password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          
          <div className="pt-4">
            <button
              type="submit"
              onMouseEnter={playHover}
              className="flex items-center space-x-2 bg-kz-primary text-black px-6 py-3 rounded font-bold uppercase tracking-wider hover:bg-yellow-500 transition-colors"
            >
              <Save className="w-5 h-5" />
              <span>Save Credentials</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
