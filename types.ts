
export enum Stance {
  For = '賛成',
  Against = '反対',
  Neutral = '中立',
}

export type UserRole = '生徒' | '先生';

export interface User {
  name: string;
  role: UserRole;
  grade?: number;
}

export interface Reply {
    text: string;
    author: User;
    createdAt: string;
}

export interface Question {
  id: string;
  text: string;
  author: User;
  createdAt: string;
  reply?: Reply;
}

export interface Opinion {
  id: string;
  text: string;
  stance: Stance;
  author: User;
  createdAt: string;
  likedBy: string[]; // array of user names
  questions: Question[];
}

export interface MeetingDetails {
  method: 'オンライン' | '対面';
  location: string;
  dateTime: string;
}

export interface Topic {
  id:string;
  title: string;
  description: string;
  author: User;
  opinions: Opinion[];
  meeting?: MeetingDetails;
  // Fix: Add missing 'createdAt' property to align with its usage across the app.
  createdAt: string;
}

export enum NotificationType {
  NewQuestion = 'new_question',
  MeetingScheduled = 'meeting_scheduled',
}

export interface Notification {
  id: string;
  type: NotificationType;
  topicId: string;
  topicTitle: string;
  message: string;
  createdAt: string;
  isRead: boolean;
  recipient: string; // User name
}
