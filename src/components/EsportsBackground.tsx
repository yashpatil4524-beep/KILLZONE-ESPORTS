import React from 'react';
import { motion } from 'motion/react';
import { Crosshair, Hexagon, Target, Zap } from 'lucide-react';
import { useAppStore } from '../store';

export default function EsportsBackground() {
  const { theme } = useAppStore();
  const opacityMod = theme === 'dark' ? 1 : 1.5;
  const strokeColorClass = theme === 'dark' ? 'text-kz-primary' : 'text-yellow-600';
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Tactical Grid Background */}
      <div 
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
        style={{
          backgroundImage: `linear-gradient(var(--color-kz-border) 1px, transparent 1px), linear-gradient(90deg, var(--color-kz-border) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
          backgroundPosition: 'center center'
        }}
      />
      
      {/* Animated Elements */}
      <motion.div
        animate={{ 
          rotate: 360,
          scale: [1, 1.2, 1],
          opacity: [0.1 * opacityMod, 0.3 * opacityMod, 0.1 * opacityMod]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className={`absolute top-[15%] left-[5%] ${strokeColorClass}`}
      >
        <Crosshair size={150} strokeWidth={0.5} />
      </motion.div>

      <motion.div
        animate={{ 
          rotate: -180,
          y: [0, -30, 0],
          opacity: [0.05 * opacityMod, 0.15 * opacityMod, 0.05 * opacityMod]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute bottom-[10%] left-[20%] ${strokeColorClass}`}
      >
        <Hexagon size={250} strokeWidth={0.5} />
      </motion.div>

      <motion.div
        animate={{ 
          scale: [1, 1.1, 1],
          opacity: [0.05 * opacityMod, 0.2 * opacityMod, 0.05 * opacityMod]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute top-[30%] right-[10%] ${strokeColorClass}`}
      >
        <Target size={200} strokeWidth={0.5} />
      </motion.div>

      {/* Floating Zap/Energy elements */}
      <motion.div
        animate={{ 
          y: [0, -50, 0],
          x: [0, 20, 0],
          opacity: [0, 0.3 * opacityMod, 0]
        }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className={`absolute top-[40%] left-[40%] ${strokeColorClass}`}
      >
        <Zap size={40} strokeWidth={1} />
      </motion.div>
      
      {/* Cyberpunk Scanline / Sweep */}
      <motion.div
        animate={{
          y: ['-100%', '200%'],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="absolute left-0 right-0 h-32 bg-gradient-to-b from-transparent via-kz-primary/5 to-transparent"
      />
      
      {/* Angled Light Sweep */}
      <motion.div
        animate={{
          x: ['-200%', '200%'],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear", repeatDelay: 4 }}
        className="absolute top-0 bottom-0 w-64 bg-gradient-to-r from-transparent via-kz-primary/10 to-transparent skew-x-[-45deg]"
      />
    </div>
  );
}
