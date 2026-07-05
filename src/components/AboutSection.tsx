import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAppStore } from '../store';
import { Info, Edit, Save, X, ExternalLink } from 'lucide-react';
import { useSoundEffects } from '../hooks/useSoundEffects';

export default function AboutSection() {
  const { aboutInfo, setAboutInfo, currentUser } = useAppStore();
  const { playSound } = useSoundEffects();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(aboutInfo);

  const playHover = () => playSound('hover');
  const playClick = () => playSound('click');

  const handleSave = () => {
    playClick();
    setAboutInfo(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    playClick();
    setFormData(aboutInfo);
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="glass-panel p-6 rounded-2xl border border-kz-border">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <Info className="w-6 h-6 text-kz-primary" />
            <h2 className="text-xl font-black uppercase tracking-tighter">About {aboutInfo.guildName || 'Kill Zone Esports'}</h2>
          </div>
          {currentUser?.role === 'admin' && !isEditing && (
            <button
              onClick={() => {
                playClick();
                setIsEditing(true);
              }}
              onMouseEnter={playHover}
              className="flex items-center space-x-2 bg-kz-primary/10 hover:bg-kz-primary/20 text-kz-primary px-4 py-2 rounded-lg font-bold transition-colors"
            >
              <Edit className="w-4 h-4" />
              <span>Edit</span>
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Guild Name</label>
              <input
                type="text"
                value={formData.guildName}
                onChange={(e) => setFormData({ ...formData, guildName: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white font-mono text-sm focus:border-kz-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white font-mono text-sm focus:border-kz-primary outline-none h-24 resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">WhatsApp Group Link</label>
              <input
                type="url"
                value={formData.whatsappLink}
                onChange={(e) => setFormData({ ...formData, whatsappLink: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white font-mono text-sm focus:border-kz-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Instagram Link</label>
              <input
                type="url"
                value={formData.instagramLink}
                onChange={(e) => setFormData({ ...formData, instagramLink: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white font-mono text-sm focus:border-kz-primary outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Free Fire Info</label>
              <input
                type="text"
                value={formData.freeFireInfo}
                onChange={(e) => setFormData({ ...formData, freeFireInfo: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white font-mono text-sm focus:border-kz-primary outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Manager User ID</label>
                <input
                  type="text"
                  value={formData.managerId}
                  onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white font-mono text-sm focus:border-kz-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-zinc-500 uppercase mb-1">Owner User ID</label>
                <input
                  type="text"
                  value={formData.ownerId}
                  onChange={(e) => setFormData({ ...formData, ownerId: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-white font-mono text-sm focus:border-kz-primary outline-none"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={handleSave}
                onMouseEnter={playHover}
                className="flex-1 bg-kz-primary text-black font-bold py-2 rounded-lg hover:bg-yellow-500 transition-colors flex justify-center items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
              <button
                onClick={handleCancel}
                onMouseEnter={playHover}
                className="flex-1 bg-zinc-800 text-white font-bold py-2 rounded-lg hover:bg-zinc-700 transition-colors flex justify-center items-center space-x-2"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-4 bg-zinc-900/50 rounded-lg border border-zinc-800/50">
              <p className="text-zinc-300 whitespace-pre-wrap">{aboutInfo.description}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aboutInfo.whatsappLink && (
                <a 
                  href={aboutInfo.whatsappLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 bg-zinc-900/50 hover:bg-zinc-800/50 rounded-lg border border-zinc-800 transition-colors group"
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-green-400 group-hover:text-green-300">WhatsApp Group</span>
                    <span className="text-xs text-zinc-500 font-mono">Join the community</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-green-400" />
                </a>
              )}
              
              {aboutInfo.instagramLink && (
                <a 
                  href={aboutInfo.instagramLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 bg-zinc-900/50 hover:bg-zinc-800/50 rounded-lg border border-zinc-800 transition-colors group"
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-pink-400 group-hover:text-pink-300">Instagram</span>
                    <span className="text-xs text-zinc-500 font-mono">Follow for updates</span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-pink-400" />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-zinc-900/30 rounded-lg border border-zinc-800/30">
                <p className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Free Fire Info</p>
                <p className="font-mono text-sm text-zinc-300">{aboutInfo.freeFireInfo || 'Not specified'}</p>
              </div>
              <div className="p-4 bg-zinc-900/30 rounded-lg border border-zinc-800/30">
                <p className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Manager User ID</p>
                <p className="font-mono text-sm text-kz-primary">{aboutInfo.managerId || 'Not specified'}</p>
              </div>
              <div className="p-4 bg-zinc-900/30 rounded-lg border border-zinc-800/30">
                <p className="text-[10px] uppercase text-zinc-500 font-bold mb-1">Owner User ID</p>
                <p className="font-mono text-sm text-kz-primary">{aboutInfo.ownerId || 'Not specified'}</p>
              </div>
            </div>
            
            <div className="pt-6 mt-6 border-t border-zinc-800/50">
              <h3 className="text-sm font-black uppercase tracking-tighter text-kz-primary mb-4 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-kz-primary animate-pulse" />
                <span>Visual Intel</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative group overflow-hidden rounded-xl border border-zinc-800 aspect-video col-span-1 md:col-span-2">
                  <img 
                    src="https://quintessential-amethyst-h2iq45bz.edgeone.dev/ff%204.png" 
                    alt="Esports Stadium" 
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-4">
                    <span className="font-mono text-xs text-white uppercase tracking-widest bg-black/50 px-2 py-1 rounded backdrop-blur-sm border border-white/10">Global Championship Stage</span>
                  </div>
                </div>

                <div className="relative group overflow-hidden rounded-xl border border-zinc-800 aspect-video">
                  <img 
                    src="https://rational-coral-mu20zay0.edgeone.dev/ff%201.png" 
                    alt="Team Kill Zone" 
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-4">
                    <span className="font-mono text-xs text-white uppercase tracking-widest bg-black/50 px-2 py-1 rounded backdrop-blur-sm border border-white/10">Kill Zone Operatives</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="relative group overflow-hidden rounded-xl border border-zinc-800 aspect-[16/7]">
                    <img 
                      src="https://subjective-fuchsia-g7o0naby.edgeone.dev/ff%202.png" 
                      alt="Bermuda Map" 
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
                      <span className="font-mono text-[10px] text-white uppercase tracking-widest bg-black/50 px-2 py-1 rounded backdrop-blur-sm border border-white/10">Bermuda Tactical</span>
                    </div>
                  </div>

                  <div className="relative group overflow-hidden rounded-xl border border-zinc-800 aspect-[16/7]">
                    <img 
                      src="https://purring-teal-wwbhxrbq.edgeone.dev/ff%203.png" 
                      alt="Map Region Selection" 
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
                      <span className="font-mono text-[10px] text-white uppercase tracking-widest bg-black/50 px-2 py-1 rounded backdrop-blur-sm border border-white/10">Global Overviews</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
