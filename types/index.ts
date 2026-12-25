export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  college?: string;
  course?: string;
  semester?: string;
  targetAttendance: number;
  avatarInitial?: string;
  avatarColor?: string;
  createdAt: string;
}

export type Priority = 'High' | 'Medium' | 'Low';

export interface Task {
  id: string;
  title: string;
  subject: string;
  subjectId?: string;
  dueDate: string | null;
  priority: Priority;
  description?: string;
  completed: boolean;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string | null;
}

export interface Subject {
  id: string;
  code?: string;
  name: string;
  totalClasses: number;
  attendedClasses: number;
  target: number;
}

export interface StudyPlanBlock {
  id: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
  subject: string;
  topic: string;
  completed: boolean;
}

export interface FocusSession {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string;
  durationMinutes: number;
  subject: string;
  mode: 'focus' | 'shortBreak' | 'longBreak';
}

export interface UserSettings {
  theme: 'dark' | 'light';
  defaultAttendanceTarget: number;
  timerFocusDuration: number;
  timerShortBreakDuration: number;
  timerLongBreakDuration: number;
  soundEnabled: boolean;
  soundVolume: number;
}

export type ActiveTab = 'dashboard' | 'tasks' | 'attendance' | 'focus' | 'planner' | 'analytics' | 'settings';

export type OmSoundMode = 'drone' | 'pulse' | 'bowl';
