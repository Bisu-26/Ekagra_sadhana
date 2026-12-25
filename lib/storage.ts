import { User, Task, Subject, StudyPlanBlock, FocusSession, UserSettings } from '../types';

export const STORAGE_KEYS = {
  SETTINGS: 'ekagra_settings',
  SUBJECTS: 'ekagra_subjects',
  TASKS: 'ekagra_tasks',
  PLANNER: 'ekagra_planner',
  FOCUS_HISTORY: 'ekagra_focus_history',
  USERS: 'ekagra_users',
  CURRENT_USER: 'ekagra_current_user'
};

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  defaultAttendanceTarget: 75,
  timerFocusDuration: 25,
  timerShortBreakDuration: 5,
  timerLongBreakDuration: 15,
  soundEnabled: true,
  soundVolume: 0.7
};

export const DEFAULT_DEMO_USER: User = {
  id: 'user-demo-1',
  name: 'Aditya Sharma',
  email: 'aditya.sharma@kiit.ac.in',
  password: 'password123',
  college: 'KIIT Deemed to be University',
  course: 'B.Tech Computer Science & Engineering',
  semester: '5th Semester',
  targetAttendance: 75,
  avatarInitial: 'AS',
  avatarColor: '#1014de',
  createdAt: '2026-10-01T00:00:00.000Z'
};

export const SAMPLE_SUBJECTS: Subject[] = [
  { id: 'sub-1', code: 'CS301', name: 'Data Structures & Algorithms', totalClasses: 36, attendedClasses: 31, target: 75 },
  { id: 'sub-2', code: 'CS302', name: 'Database Management Systems', totalClasses: 30, attendedClasses: 21, target: 75 },
  { id: 'sub-3', code: 'CS303', name: 'Operating Systems', totalClasses: 32, attendedClasses: 27, target: 80 },
  { id: 'sub-4', code: 'CS304', name: 'Computer Networks', totalClasses: 28, attendedClasses: 19, target: 75 },
  { id: 'sub-5', code: 'MA301', name: 'Discrete Mathematics', totalClasses: 26, attendedClasses: 22, target: 75 }
];

export function generateSampleTasks(): Task[] {
  const now = new Date();
  const formatOffsetDate = (daysAhead: number, hours = 18) => {
    const d = new Date(now);
    d.setDate(d.getDate() + daysAhead);
    d.setHours(hours, 0, 0, 0);
    return d.toISOString();
  };

  return [
    {
      id: 'task-1',
      title: 'Implement AVL Tree Rotations Assignment',
      subject: 'Data Structures & Algorithms',
      subjectId: 'sub-1',
      dueDate: formatOffsetDate(1, 23),
      priority: 'High',
      description: 'Code Left-Left, Right-Right, Left-Right, and Right-Left rebalancing in C++',
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'task-2',
      title: 'SQL Normalization Problem Set (BCNF & 3NF)',
      subject: 'Database Management Systems',
      subjectId: 'sub-2',
      dueDate: formatOffsetDate(0, 20),
      priority: 'High',
      description: 'Complete decomposition exercises for Chapter 7 problem sets.',
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'task-3',
      title: 'Read OS Scheduling Algorithms Chapter',
      subject: 'Operating Systems',
      subjectId: 'sub-3',
      dueDate: formatOffsetDate(3, 17),
      priority: 'Medium',
      description: 'Prepare notes on Multilevel Feedback Queue and CFS in Linux kernel.',
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'task-4',
      title: 'Packet Tracer Lab: Subnetting & CIDR',
      subject: 'Computer Networks',
      subjectId: 'sub-4',
      dueDate: formatOffsetDate(-1, 14),
      priority: 'High',
      description: 'Configure VLANs and routing table for 4 departmental subnets.',
      completed: false,
      createdAt: new Date().toISOString()
    },
    {
      id: 'task-5',
      title: 'Review Discrete Math Graph Coloring proofs',
      subject: 'Discrete Mathematics',
      subjectId: 'sub-5',
      dueDate: formatOffsetDate(-2, 12),
      priority: 'Low',
      description: 'Four color theorem summary and chromatic number exercises.',
      completed: true,
      createdAt: new Date().toISOString()
    }
  ];
}

export const SAMPLE_PLANNER: StudyPlanBlock[] = [
  { id: 'plan-1', day: 'Monday', startTime: '09:00', endTime: '10:30', subject: 'Data Structures & Algorithms', topic: 'Graph Traversal (BFS & DFS)', completed: true },
  { id: 'plan-2', day: 'Monday', startTime: '16:00', endTime: '17:30', subject: 'Database Management Systems', topic: 'ACID properties & Transaction Isolation', completed: true },
  { id: 'plan-3', day: 'Tuesday', startTime: '10:00', endTime: '11:30', subject: 'Operating Systems', topic: 'Deadlock avoidance & Banker algorithm', completed: false },
  { id: 'plan-4', day: 'Wednesday', startTime: '14:00', endTime: '15:30', subject: 'Computer Networks', topic: 'TCP 3-way Handshake & Flow Control', completed: false },
  { id: 'plan-5', day: 'Thursday', startTime: '11:00', endTime: '12:30', subject: 'Discrete Mathematics', topic: 'Recurrence Relations & Generating Functions', completed: false },
  { id: 'plan-6', day: 'Friday', startTime: '15:00', endTime: '17:00', subject: 'Data Structures & Algorithms', topic: 'Dynamic Programming practice (Knapsack)', completed: false }
];

export function generateSampleFocusHistory(): FocusSession[] {
  const history: FocusSession[] = [];
  const subjects = ['Data Structures & Algorithms', 'Database Management Systems', 'Operating Systems', 'Computer Networks'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const sessionCount = i === 0 ? 3 : Math.floor(Math.random() * 3) + 2;

    for (let s = 0; s < sessionCount; s++) {
      history.push({
        id: `focus-${i}-${s}`,
        date: dateStr,
        timestamp: new Date(d.setHours(9 + s * 2, 0, 0)).toISOString(),
        durationMinutes: 25,
        subject: subjects[(i + s) % subjects.length],
        mode: 'focus'
      });
    }
  }
  return history;
}

export class StorageService {
  private static isClient(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  static getSettings(): UserSettings {
    if (!this.isClient()) return DEFAULT_SETTINGS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  static saveSettings(settings: UserSettings): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  static getUsers(): User[] {
    if (!this.isClient()) return [DEFAULT_DEMO_USER];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      return data ? JSON.parse(data) : [DEFAULT_DEMO_USER];
    } catch {
      return [DEFAULT_DEMO_USER];
    }
  }

  static saveUsers(users: User[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  static getCurrentUser(): User | null {
    if (!this.isClient()) return null;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  static setCurrentUser(user: User): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  }

  static removeCurrentUser(): void {
    if (!this.isClient()) return;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }

  static getSubjects(): Subject[] {
    if (!this.isClient()) return SAMPLE_SUBJECTS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      if (!data) {
        this.saveSubjects(SAMPLE_SUBJECTS);
        return SAMPLE_SUBJECTS;
      }
      return JSON.parse(data);
    } catch {
      return SAMPLE_SUBJECTS;
    }
  }

  static saveSubjects(subjects: Subject[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
  }

  static getTasks(): Task[] {
    if (!this.isClient()) return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (!data) {
        const sample = generateSampleTasks();
        this.saveTasks(sample);
        return sample;
      }
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static saveTasks(tasks: Task[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }

  static getPlanner(): StudyPlanBlock[] {
    if (!this.isClient()) return SAMPLE_PLANNER;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PLANNER);
      if (!data) {
        this.savePlanner(SAMPLE_PLANNER);
        return SAMPLE_PLANNER;
      }
      return JSON.parse(data);
    } catch {
      return SAMPLE_PLANNER;
    }
  }

  static savePlanner(planner: StudyPlanBlock[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.PLANNER, JSON.stringify(planner));
  }

  static getFocusHistory(): FocusSession[] {
    if (!this.isClient()) return [];
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FOCUS_HISTORY);
      if (!data) {
        const sample = generateSampleFocusHistory();
        this.saveFocusHistory(sample);
        return sample;
      }
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static saveFocusHistory(history: FocusSession[]): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.FOCUS_HISTORY, JSON.stringify(history));
  }

  static addFocusSession(session: FocusSession): void {
    const history = this.getFocusHistory();
    history.push(session);
    this.saveFocusHistory(history);
  }

  static exportAllData(): string {
    const dump = {
      version: '2.0',
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      subjects: this.getSubjects(),
      tasks: this.getTasks(),
      planner: this.getPlanner(),
      focusHistory: this.getFocusHistory()
    };
    return JSON.stringify(dump, null, 2);
  }

  static importData(jsonString: string): { success: boolean; error?: string } {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.settings) this.saveSettings(parsed.settings);
      if (Array.isArray(parsed.subjects)) this.saveSubjects(parsed.subjects);
      if (Array.isArray(parsed.tasks)) this.saveTasks(parsed.tasks);
      if (Array.isArray(parsed.planner)) this.savePlanner(parsed.planner);
      if (Array.isArray(parsed.focusHistory)) this.saveFocusHistory(parsed.focusHistory);
      return { success: true };
    } catch (err: unknown) {
      return { success: false, error: err instanceof Error ? err.message : 'Unknown parse error' };
    }
  }

  static resetToDemoData(): void {
    this.saveSettings(DEFAULT_SETTINGS);
    this.saveSubjects(SAMPLE_SUBJECTS);
    this.saveTasks(generateSampleTasks());
    this.savePlanner(SAMPLE_PLANNER);
    this.saveFocusHistory(generateSampleFocusHistory());
    this.setCurrentUser(DEFAULT_DEMO_USER);
  }

  static clearAllData(): void {
    if (!this.isClient()) return;
    localStorage.clear();
  }
}
