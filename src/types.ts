export type Role = 'user' | 'admin';

export interface User {
  id: string;
  username: string;
  role: Role;
  ign: string; // In-Game Name for Free Fire
  level: number;
  lastLogin: string;
  dp?: string;
  friends?: string[];
  pendingRequests?: string[];
  password?: string;
  email?: string;
  securityQuestion?: string;
  securityAnswer?: string;
  score?: number;
  kills?: number;
  potdDate?: string;
  banned?: boolean;
  timeoutUntil?: string;
}

export interface Complaint {
  id: string;
  userId: string;
  username: string;
  subject: string;
  description: string;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetRole?: 'user' | 'admin' | 'all';
  targetUserId?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  deletedForEveryone?: boolean;
  deletedForUsers?: string[];
  originalText?: string;
}

export interface ChatGroup {
  id: string;
  name?: string;
  type: 'direct' | 'squad';
  squadCode?: string;
  participants: string[];
  participantJoinedAt?: Record<string, string>;
  clearedAt?: Record<string, string>;
  messages: ChatMessage[];
  createdBy?: string;
}

export interface AboutInfo {
  whatsappLink: string;
  instagramLink: string;
  guildName: string;
  freeFireInfo: string;
  managerId: string;
  ownerId: string;
  description: string;
}
