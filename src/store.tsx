import React, { createContext, useContext, useState, ReactNode, useEffect, useRef } from 'react';
import { User, Complaint, AppNotification, ChatGroup, ChatMessage, AboutInfo } from './types';
import { db } from './firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

function sanitizeForFirestore(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null) return null;
  if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);
  if (typeof obj === 'object') {
    const newObj: any = {};
    for (const key in obj) {
      if (obj[key] !== undefined) {
        newObj[key] = sanitizeForFirestore(obj[key]);
      }
    }
    return newObj;
  }
  return obj;
}

function useFirestoreState<T>(docId: string, initialValue: T, localStorageKey?: string) {
  const [state, setState] = useState<T>(() => {
    if (localStorageKey) {
      const saved = localStorage.getItem(localStorageKey);
      if (saved !== null) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          return saved as unknown as T;
        }
      }
    }
    return initialValue;
  });
  const isInitialized = useRef(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'appState', docId), (docSnap) => {
      let firestoreData = docSnap.exists() ? docSnap.data().value : null;
      
      if (localStorageKey) {
        const saved = localStorage.getItem(localStorageKey);
        if (saved !== null) {
          let parsedVal = saved;
          try {
            parsedVal = JSON.parse(saved);
          } catch(e) {}

          // Migration logic: If Firestore is empty, initialize with local data
          if (firestoreData === null) {
            setDoc(doc(db, 'appState', docId), { value: sanitizeForFirestore(parsedVal) }).catch(console.error);
            firestoreData = parsedVal;
          }
        }
      }

      if (firestoreData !== null) {
        setState(firestoreData);
        if (localStorageKey) {
          localStorage.setItem(localStorageKey, JSON.stringify(firestoreData));
        }
      }
      isInitialized.current = true;
    }, (error) => {
      console.error(`Error fetching appState/${docId}:`, error);
      // Fallback to local storage if available on error
      if (localStorageKey) {
        const saved = localStorage.getItem(localStorageKey);
        if (saved !== null) {
          try {
            setState(JSON.parse(saved));
          } catch(e) {}
        }
      }
    });
    return unsub;
  }, [docId, localStorageKey]);

  const setFirestoreState = (newValue: T | ((prev: T) => T)) => {
    setState((prev) => {
      const valueToSave = typeof newValue === 'function' ? (newValue as any)(prev) : newValue;
      if (isInitialized.current) {
        setDoc(doc(db, 'appState', docId), { value: sanitizeForFirestore(valueToSave) }).catch(console.error);
        if (localStorageKey) {
          localStorage.setItem(localStorageKey, JSON.stringify(valueToSave));
        }
      }
      return valueToSave;
    });
  };

  return [state, setFirestoreState] as const;
}

interface AppContextType {
  currentUser: User | null;
  registeredUsers: User[];
  register: (username: string, password?: string, email?: string, securityQuestion?: string, securityAnswer?: string, ign?: string) => void;
  resetPassword: (email: string, newPassword: string) => boolean;
  login: (username: string, role: 'user' | 'admin', password?: string) => { success: boolean; error?: string };
  logout: () => void;
  deleteAccount: () => void;
  adminDeleteAccount: (userId: string) => void;
  updateProfile: (updates: Partial<User>) => void;
  addFriend: (friendId: string) => void;
  sendFriendRequest: (toUserId: string) => void;
  acceptFriendRequest: (fromUserId: string) => void;
  rejectFriendRequest: (fromUserId: string) => void;
  removeFriend: (friendId: string) => void;
  complaints: Complaint[];
  addComplaint: (subject: string, description: string) => void;
  updateComplaintStatus: (id: string, status: 'pending' | 'reviewed' | 'resolved') => void;
  notifications: AppNotification[];
  addNotification: (title: string, message: string, targetRole?: 'user' | 'admin' | 'all', targetUserId?: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  userAgreementUrl: string | null;
  userAgreementDate: string | null;
  setUserAgreementUrl: (url: string | null, date?: string | null) => void;
  playerOfDay: User | null;
  announcePlayerOfDay: (userId: string, customName?: string, kills?: number) => void;
  maintenanceMode: boolean;
  setMaintenanceMode: (status: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  banUser: (userId: string, reason: string) => void;
  timeoutUser: (userId: string, durationSeconds: number, reason: string) => void;
  unbanUser: (userId: string) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  chatGroups: ChatGroup[];
  createChatGroup: (type: 'direct' | 'squad', participants: string[], name?: string) => string;
  deleteChatGroup: (groupId: string) => void;
  joinSquadByCode: (squadCode: string, userId: string) => { success: boolean; error?: string; groupId?: string };
  sendMessage: (groupId: string, senderId: string, text: string) => void;
  deleteMessage: (groupId: string, messageId: string, forEveryone: boolean, userId: string) => void;
  clearChat: (groupId: string, userId: string) => void;
  leaveChatGroup: (groupId: string, userId: string) => void;
  aboutInfo: AboutInfo;
  setAboutInfo: (info: AboutInfo) => void;
  adminCredentials: { username?: string; password?: string };
  updateAdminCredentials: (username?: string, password?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialComplaints: Complaint[] = [
  { id: '1', userId: 'u1', username: 'ShadowNinja', subject: 'Login Issue', description: 'Sometimes I get logged out automatically during matches.', status: 'pending', createdAt: new Date().toISOString() },
  { id: '2', userId: 'u2', username: 'HeadshotKing', subject: 'Tournament Registration', description: 'The registration button for the weekend tournament is not working.', status: 'reviewed', createdAt: new Date(Date.now() - 86400000).toISOString() },
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('kz_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [registeredUsers, setRegisteredUsers] = useFirestoreState<User[]>('registeredUsers', [], 'kz_registeredUsers');
  const [complaints, setComplaints] = useFirestoreState<Complaint[]>('complaints', initialComplaints, 'kz_complaints');
  const [notifications, setNotifications] = useFirestoreState<AppNotification[]>('notifications', [
    { id: 'n1', title: 'System Update', message: 'Welcome to Kill Zone Esports dashboard v2.0!', timestamp: new Date().toISOString(), read: false, targetRole: 'all' }
  ], 'kz_notifications');
  
  const [userAgreementUrl, setUserAgreementUrlInternal] = useFirestoreState<string | null>('userAgreementUrl', null, 'kz_agreement');
  const [userAgreementDate, setUserAgreementDate] = useFirestoreState<string | null>('userAgreementDate', null, 'kz_agreement_date');

  const setUserAgreementUrl = (url: string | null, date?: string | null) => {
    setUserAgreementUrlInternal(url);
    if (url === null) {
      setUserAgreementDate(null);
    } else {
      const currentDate = date || new Date().toISOString();
      setUserAgreementDate(currentDate);
    }
  };

  const [playerOfDay, setPlayerOfDay] = useFirestoreState<User | null>('playerOfDay', null, 'kz_playerOfDay');
  const [maintenanceMode, setMaintenanceMode] = useFirestoreState<boolean>('maintenanceMode', false, 'kz_maintenance');
  const [aboutInfo, setAboutInfo] = useFirestoreState<AboutInfo>('aboutInfo', {
    whatsappLink: '',
    instagramLink: '',
    guildName: 'Kill Zone Esports',
    freeFireInfo: '',
    managerId: '',
    ownerId: '',
    description: 'Welcome to Kill Zone Esports.'
  }, 'kz_aboutInfo');
  const [adminCredentials, setAdminCredentials] = useFirestoreState('adminCredentials', { username: 'YASHPATIL4524', password: '9723454191' }, 'kz_adminCredentials');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem('kz_theme') as 'dark' | 'light') || 'dark';
  });
  const [chatGroups, setChatGroups] = useFirestoreState<ChatGroup[]>('chatGroups', [], 'kz_chatGroups');

  useEffect(() => {
    localStorage.setItem('kz_theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('kz_currentUser', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('kz_currentUser');
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && registeredUsers.length > 0) {
      const latestUser = registeredUsers.find(u => u.id === currentUser.id);
      if (latestUser) {
        if (JSON.stringify(latestUser) !== JSON.stringify(currentUser)) {
          setCurrentUser(latestUser);
        }
      }
    }
  }, [registeredUsers, currentUser]);

  const register = (username: string, password?: string, email?: string, securityQuestion?: string, securityAnswer?: string, ign?: string) => {
    if (registeredUsers.some(u => u.username === username)) {
      return;
    }

    const newUser: User = {
      id: Math.random().toString(36).substring(7),
      username,
      password,
      email,
      securityQuestion,
      securityAnswer,
      role: 'user',
      ign: ign ? ign.trim() : username.toUpperCase(),
      level: 78,
      lastLogin: new Date().toISOString(),
      friends: [],
      pendingRequests: [],
      score: Math.floor(Math.random() * 10000),
      kills: Math.floor(Math.random() * 500)
    };
    setRegisteredUsers(prev => [...prev, newUser]);
  };

  const resetPassword = (email: string, newPassword: string): boolean => {
    let success = false;
    setRegisteredUsers(prev => {
      const userIndex = prev.findIndex(u => u.email === email);
      if (userIndex !== -1) {
        success = true;
        const updatedUsers = [...prev];
        updatedUsers[userIndex] = { ...updatedUsers[userIndex], password: newPassword };
        return updatedUsers;
      }
      return prev;
    });
    return success;
  };

  const login = (username: string, role: 'user' | 'admin', password?: string): { success: boolean; error?: string } => {
    setActiveTab('dashboard');
    if (role === 'admin') {
      setCurrentUser({
        id: 'admin1',
        username,
        role,
        ign: 'ADMIN',
        level: 100,
        lastLogin: new Date().toISOString()
      });
      setTimeout(() => {
        addNotification('Login Successful', `Welcome back to the combat zone, ${username}.`, 'admin', 'admin1');
      }, 1500);
      return { success: true };
    }

    const user = registeredUsers.find(u => u.username === username && u.password === password);
    if (user) {
      if (user.banned) {
        return { success: false, error: `Account banned. Reason: ${user.banReason || 'Violation of terms.'}` };
      }
      if (user.timeoutUntil && new Date(user.timeoutUntil) > new Date()) {
        const remainingSeconds = Math.ceil((new Date(user.timeoutUntil).getTime() - new Date().getTime()) / 1000);
        return { success: false, error: `Account timeout for ${remainingSeconds}s. Reason: ${user.banReason || 'Temporary restriction.'}` };
      }

      const updatedUser = { ...user, lastLogin: new Date().toISOString() };
      setCurrentUser(updatedUser);
      setRegisteredUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
      setTimeout(() => {
        addNotification('Login Successful', `Welcome back to the combat zone, ${username}.`, 'user', user.id);
      }, 1500);
      return { success: true };
    }
    return { success: false, error: 'User not registered or invalid credentials. Please register first.' };
  };

  const logout = () => {
    setActiveTab('dashboard');
    setCurrentUser(null);
  };

  const deleteAccount = () => {
    if (!currentUser) return;
    setActiveTab('dashboard');
    const idToDelete = currentUser.id;
    setCurrentUser(null);
    setRegisteredUsers(prev => prev.filter(u => u.id !== idToDelete));
  };

  const adminDeleteAccount = (userId: string) => {
    setRegisteredUsers(prev => prev.filter(u => u.id !== userId));
  };

  const updateProfile = (updates: Partial<User>) => {
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...updates };
    setCurrentUser(updatedUser);
    setRegisteredUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const addFriend = (friendId: string) => {
    if (!currentUser) return;
    if (currentUser.friends?.includes(friendId)) return;
    
    const newFriends = [...(currentUser.friends || []), friendId];
    updateProfile({ friends: newFriends });
  };

  const sendFriendRequest = (toUserId: string) => {
    if (!currentUser) return;
    setRegisteredUsers(prev => {
      const toUser = prev.find(u => u.id === toUserId);
      if (!toUser || toUser.friends?.includes(currentUser.id) || toUser.pendingRequests?.includes(currentUser.id)) return prev;
      const newPendingRequests = [...(toUser.pendingRequests || []), currentUser.id];
      return prev.map(u => u.id === toUserId ? { ...u, pendingRequests: newPendingRequests } : u);
    });
    addNotification('Friend Request', `${currentUser.ign || currentUser.username} sent you a friend request.`, 'user', toUserId);
  };

  const acceptFriendRequest = (fromUserId: string) => {
    if (!currentUser) return;
    
    const myNewFriends = [...(currentUser.friends || []), fromUserId];
    const myNewPending = (currentUser.pendingRequests || []).filter(id => id !== fromUserId);
    const updatedMe = { ...currentUser, friends: myNewFriends, pendingRequests: myNewPending };
    
    setCurrentUser(updatedMe);
    setRegisteredUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) return updatedMe;
      if (u.id === fromUserId) {
        return { ...u, friends: [...(u.friends || []), currentUser.id] };
      }
      return u;
    }));
    addNotification('Request Accepted', `${currentUser.ign || currentUser.username} accepted your friend request.`, 'user', fromUserId);
  };

  const rejectFriendRequest = (fromUserId: string) => {
    if (!currentUser) return;
    const myNewPending = (currentUser.pendingRequests || []).filter(id => id !== fromUserId);
    updateProfile({ pendingRequests: myNewPending });
  };

  const removeFriend = (friendId: string) => {
    if (!currentUser) return;
    
    const myNewFriends = (currentUser.friends || []).filter(id => id !== friendId);
    const updatedMe = { ...currentUser, friends: myNewFriends };
    
    setCurrentUser(updatedMe);
    setRegisteredUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) return updatedMe;
      if (u.id === friendId) {
        return { ...u, friends: (u.friends || []).filter(id => id !== currentUser.id) };
      }
      return u;
    }));

    addNotification('Friend Removed', `${currentUser.ign || currentUser.username} removed you from their friends list.`, 'user', friendId);
    
    // Notify in any common squads that the user has been removed from friends
    chatGroups.forEach(group => {
      if (group.type === 'squad' && group.participants.includes(currentUser.id) && group.participants.includes(friendId)) {
        // Send a system message in the chat
        const newMessage: ChatMessage = {
          id: Math.random().toString(36).substring(7),
          senderId: 'system',
          text: `Warning: ${currentUser.ign || currentUser.username} and ${registeredUsers.find(u => u.id === friendId)?.ign || 'a player'} are no longer friends.`,
          timestamp: new Date().toISOString()
        };
        setChatGroups(prevGroups => prevGroups.map(g => g.id === group.id ? { ...g, messages: [...g.messages, newMessage] } : g));
      }
    });
  };

  const addComplaint = (subject: string, description: string) => {
    if (!currentUser) return;
    const newComplaint: Complaint = {
      id: Math.random().toString(36).substring(7),
      userId: currentUser.id,
      username: currentUser.username,
      subject,
      description,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    setComplaints([newComplaint, ...complaints]);
    addNotification('New Report Submitted', `Operative ${currentUser.username} submitted a report: ${subject}`, 'admin');
  };

  const updateComplaintStatus = (id: string, status: 'pending' | 'reviewed' | 'resolved') => {
    const complaint = complaints.find(c => c.id === id);
    setComplaints(complaints.map(c => c.id === id ? { ...c, status } : c));
    if (complaint && status !== complaint.status) {
      addNotification('Report Status Updated', `Your report "${complaint.subject}" is now ${status}.`, 'user', complaint.userId);
    }
  };

  const addNotification = (title: string, message: string, targetRole: 'user' | 'admin' | 'all' = 'all', targetUserId?: string) => {
    const newNotif: AppNotification = {
      id: Math.random().toString(36).substring(7),
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      targetRole,
      targetUserId
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    if (currentUser) {
       setNotifications(prev => prev.map(n => {
           if ((n.targetRole === 'all' || n.targetRole === currentUser.role || n.targetUserId === currentUser.id) && !n.read) {
               return { ...n, read: true };
           }
           return n;
       }));
    }
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const announcePlayerOfDay = (userId: string, customName?: string, kills?: number) => {
    let user = registeredUsers.find(u => u.id === userId || u.username === userId);
    
    if (!user && customName) {
      user = {
        id: userId,
        username: customName,
        role: 'user',
        ign: customName.toUpperCase(),
        level: 0,
        lastLogin: new Date().toISOString(),
        friends: [],
        score: 0,
        kills: kills !== undefined ? kills : 0
      };
    }

    if (user) {
      const updatedUser = { 
        ...user, 
        potdDate: new Date().toISOString(),
        kills: kills !== undefined ? kills : (user.kills || 0)
      };
      setPlayerOfDay(updatedUser);
      
      // Update registered users array to persist the potdDate
      setRegisteredUsers(prev => {
        if (prev.find(u => u.id === user.id)) {
          return prev.map(u => u.id === user.id ? updatedUser : u);
        } else {
          return [...prev, updatedUser];
        }
      });
      
      addNotification('🏆 PLAYER OF THE DAY', `Congratulations to ${user.ign || user.username} (UID: ${user.username}) for exceptional performance with ${kills !== undefined ? kills : 0} kills!`, 'all');
    }
  };

  const banUser = (userId: string, reason: string) => {
    setRegisteredUsers(prev => prev.map(u => u.id === userId ? { ...u, banned: true, banReason: reason } : u));
  };

  const timeoutUser = (userId: string, durationSeconds: number, reason: string) => {
    const timeoutUntil = new Date(Date.now() + durationSeconds * 1000).toISOString();
    setRegisteredUsers(prev => prev.map(u => u.id === userId ? { ...u, timeoutUntil, banReason: reason } : u));
  };

  const unbanUser = (userId: string) => {
    setRegisteredUsers(prev => prev.map(u => u.id === userId ? { ...u, banned: false, timeoutUntil: undefined, banReason: undefined } : u));
  };

  const createChatGroup = (type: 'direct' | 'squad', participants: string[], name?: string) => {
    const id = Math.random().toString(36).substring(7);
    let squadCode;
    if (type === 'squad') {
      squadCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    }
    const participantJoinedAt: Record<string, string> = {};
    const now = new Date().toISOString();
    participants.forEach(p => participantJoinedAt[p] = now);

    const newGroup: ChatGroup = {
      id,
      type,
      participants,
      participantJoinedAt,
      squadCode,
      name,
      messages: [],
      createdBy: currentUser?.id
    };
    setChatGroups(prev => [...prev, newGroup]);
    return squadCode || id;
  };

  const joinSquadByCode = (squadCode: string, userId: string) => {
    const group = chatGroups.find(g => g.type === 'squad' && g.squadCode === squadCode);
    if (!group) return { success: false, error: 'Invalid Squad Code' };
    
    // Check if user is friends with ANY participant
    const user = registeredUsers.find(u => u.id === userId);
    if (!user) return { success: false, error: 'User not found' };
    
    const isFriendWithParticipant = group.participants.some(pId => user.friends?.includes(pId));
    if (!isFriendWithParticipant) {
      return { success: false, error: 'You must be friends with at least one squad member to join.' };
    }

    if (!group.participants.includes(userId)) {
      setChatGroups(prev => prev.map(g => {
        if (g.id === group.id) {
          return { 
            ...g, 
            participants: [...g.participants, userId],
            participantJoinedAt: { ...g.participantJoinedAt, [userId]: new Date().toISOString() }
          };
        }
        return g;
      }));
    }
    return { success: true, groupId: group.id };
  };

  const deleteChatGroup = (groupId: string) => {
    setChatGroups(prev => prev.filter(g => g.id !== groupId));
  };

  const sendMessage = (groupId: string, senderId: string, text: string) => {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substring(7),
      senderId,
      text,
      timestamp: new Date().toISOString()
    };
    
    setChatGroups(prev => {
      const group = prev.find(g => g.id === groupId);
      if (group) {
        const groupName = group.name || (group.type === 'direct' ? 'Direct Message' : 'Squad Comms');
        const sender = registeredUsers.find(u => u.id === senderId);
        const senderName = sender ? (sender.ign || sender.username) : 'Someone';
        
        group.participants.forEach(p => {
          if (p !== senderId) {
            addNotification('New Message', `${senderName}: "${text}" in ${groupName}`, 'user', p);
          }
        });
      }
      return prev.map(g => g.id === groupId ? { ...g, messages: [...g.messages, newMessage] } : g);
    });
  };

  const deleteMessage = (groupId: string, messageId: string, forEveryone: boolean, userId: string) => {
    setChatGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        return {
          ...g,
          messages: g.messages.map(m => {
            if (m.id === messageId) {
              if (forEveryone) {
                return { ...m, deletedForEveryone: true, originalText: m.text, text: 'This message was deleted' };
              } else {
                const deletedForUsers = [...(m.deletedForUsers || [])];
                if (!deletedForUsers.includes(userId)) {
                  deletedForUsers.push(userId);
                }
                return { ...m, deletedForUsers };
              }
            }
            return m;
          })
        };
      }
      return g;
    }));
  };

  const clearChat = (groupId: string, userId: string) => {
    setChatGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        return {
          ...g,
          clearedAt: { ...(g.clearedAt || {}), [userId]: new Date().toISOString() }
        };
      }
      return g;
    }));
  };

  const leaveChatGroup = (groupId: string, userId: string) => {
    setChatGroups(prev => prev.map(g => {
      if (g.id === groupId) {
        const newParticipants = g.participants.filter(id => id !== userId);
        // Send a system message that the user left
        const user = registeredUsers.find(u => u.id === userId);
        const newMessage: ChatMessage = {
          id: Math.random().toString(36).substring(7),
          senderId: 'system',
          text: `${user?.ign || user?.username || 'A player'} has left the squad.`,
          timestamp: new Date().toISOString()
        };
        return {
          ...g,
          participants: newParticipants,
          messages: [...g.messages, newMessage]
        };
      }
      return g;
    }));
  };

  const updateAdminCredentials = (username?: string, password?: string) => {
    setAdminCredentials(prev => ({
      username: username || prev.username,
      password: password || prev.password
    }));
  };

  return (
    <AppContext.Provider value={{
      currentUser, registeredUsers, register, resetPassword, login, logout, deleteAccount, adminDeleteAccount, updateProfile, addFriend,
      sendFriendRequest, acceptFriendRequest, rejectFriendRequest, removeFriend,
      complaints, addComplaint, updateComplaintStatus,
      notifications, addNotification, markNotificationRead, markAllNotificationsRead, deleteNotification,
      userAgreementUrl, userAgreementDate, setUserAgreementUrl,
      playerOfDay, announcePlayerOfDay,
      maintenanceMode, setMaintenanceMode,
      activeTab, setActiveTab,
      aboutInfo, setAboutInfo,
      adminCredentials, updateAdminCredentials,
      theme, setTheme,
      banUser, timeoutUser, unbanUser,
      chatGroups, createChatGroup, deleteChatGroup, joinSquadByCode, sendMessage, deleteMessage, clearChat, leaveChatGroup
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppStore must be used within AppProvider');
  return context;
};
