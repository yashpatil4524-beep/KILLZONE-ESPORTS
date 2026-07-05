import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Bell, MessageSquare, UserPlus, ShieldAlert, Award } from 'lucide-react';
import { useAppStore } from '../store';
import { useSoundEffects } from '../hooks/useSoundEffects';

interface ActiveToast {
  id: string;
  title: string;
  message: string;
  type: 'message' | 'friend' | 'system' | 'award';
  timestamp: string;
}

export default function NotificationToast() {
  const { notifications, currentUser } = useAppStore();
  const [activeToasts, setActiveToasts] = useState<ActiveToast[]>([]);
  const { playSound } = useSoundEffects();
  
  const prevNotificationsRef = useRef<string[]>([]);
  const isFirstMount = useRef(true);

  // Helper to check if a notification is targeted to the current user
  const isForCurrentUser = (n: any) => {
    if (!currentUser) return false;
    
    // Admin checks
    if (currentUser.role === 'admin') {
      return n.targetRole === 'admin' || n.targetRole === 'all';
    }
    
    // Regular user checks
    return (
      n.targetUserId === currentUser.id ||
      (n.targetRole === 'user' && n.targetUserId === currentUser.id) ||
      n.targetRole === 'all'
    );
  };

  const getNotificationType = (title: string): 'message' | 'friend' | 'system' | 'award' => {
    const t = title.toLowerCase();
    if (t.includes('message') || t.includes('chat') || t.includes('comms')) return 'message';
    if (t.includes('friend') || t.includes('request')) return 'friend';
    if (t.includes('player of the day') || t.includes('🏆') || t.includes('award')) return 'award';
    return 'system';
  };

  useEffect(() => {
    if (!currentUser) {
      setActiveToasts([]);
      return;
    }

    // Keep track of all notification IDs currently present
    const currentIds = notifications.map(n => n.id);

    // Skip the very first sync when the component mounts to prevent old alerts from triggering toasts
    if (isFirstMount.current) {
      prevNotificationsRef.current = currentIds;
      isFirstMount.current = false;
      return;
    }

    // Find any new notifications that weren't in the previous list
    const newNotifs = notifications.filter(
      n => !prevNotificationsRef.current.includes(n.id) && isForCurrentUser(n)
    );

    if (newNotifs.length > 0) {
      // Play a success sound effect for incoming notifications
      playSound('success');

      newNotifs.forEach(n => {
        const type = getNotificationType(n.title);
        const toastId = n.id;

        const newToast: ActiveToast = {
          id: toastId,
          title: n.title,
          message: n.message,
          type,
          timestamp: n.timestamp,
        };

        setActiveToasts(prev => [newToast, ...prev]);

        // Auto remove toast after 5.5 seconds
        setTimeout(() => {
          setActiveToasts(prev => prev.filter(t => t.id !== toastId));
        }, 5500);
      });
    }

    // Update the ref to track current notifications
    prevNotificationsRef.current = currentIds;
  }, [notifications, currentUser]);

  const removeToast = (id: string) => {
    playSound('click');
    setActiveToasts(prev => prev.filter(t => t.id !== id));
  };

  if (activeToasts.length === 0) return null;

  return (
    <div className="fixed top-6 right-6 z-[100] max-w-sm w-full flex flex-col gap-3 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {activeToasts.map((toast) => {
          // Determine styling based on type
          let borderClass = 'border-kz-primary/50 shadow-[0_0_20px_rgba(212,175,55,0.15)]';
          let bgClass = 'bg-zinc-950/95';
          let titleColor = 'text-kz-primary';
          let Icon = Bell;

          if (toast.type === 'message') {
            borderClass = 'border-blue-500/40 shadow-[0_0_20px_rgba(59,130,246,0.15)]';
            titleColor = 'text-blue-400';
            Icon = MessageSquare;
          } else if (toast.type === 'friend') {
            borderClass = 'border-emerald-500/40 shadow-[0_0_20px_rgba(16,185,129,0.15)]';
            titleColor = 'text-emerald-400';
            Icon = UserPlus;
          } else if (toast.type === 'system') {
            borderClass = 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.15)]';
            titleColor = 'text-red-400';
            Icon = ShieldAlert;
          } else if (toast.type === 'award') {
            borderClass = 'border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.25)]';
            titleColor = 'text-amber-400 font-extrabold';
            Icon = Award;
          }

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className={`pointer-events-auto w-full border rounded-xl p-4 flex gap-3 items-start relative overflow-hidden backdrop-blur-md ${bgClass} ${borderClass}`}
            >
              {/* Corner tech lines */}
              <div className="absolute top-0 right-0 w-8 h-[2px] bg-gradient-to-l from-white/20 to-transparent" />
              <div className="absolute bottom-0 left-0 w-8 h-[2px] bg-gradient-to-r from-white/20 to-transparent" />

              <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800">
                <Icon className={`w-5 h-5 ${titleColor}`} />
              </div>

              <div className="flex-1 min-w-0 pr-4">
                <h4 className={`text-xs font-black uppercase tracking-widest mb-1 ${titleColor}`}>
                  {toast.title}
                </h4>
                <p className="text-xs text-zinc-300 font-mono leading-relaxed break-words">
                  {toast.message}
                </p>
              </div>

              <button
                onClick={() => removeToast(toast.id)}
                className="text-zinc-500 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
