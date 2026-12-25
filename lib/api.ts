import {
  User,
  UserSettings,
  Task,
  Subject,
  StudyPlanBlock,
  FocusSession,
} from '../types';

export interface AuthResponse {
  user: User;
  settings: UserSettings;
  token?: string;
}

export interface BootstrapResponse {
  user: User;
  settings: UserSettings;
  subjects: Subject[];
  tasks: Task[];
  planner: StudyPlanBlock[];
  focusHistory: FocusSession[];
}

async function apiRequest<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`
    );
  }
  return data as T;
}

export const ApiClient = {
  // Auth
  login(email: string, password: string): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register(payload: {
    name: string;
    email: string;
    password: string;
    college?: string;
    course?: string;
    semester?: string;
    targetAttendance?: number;
  }): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  demoLogin(): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/api/auth/demo', {
      method: 'POST',
    });
  },

  logout(): Promise<{ ok: boolean }> {
    return apiRequest<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    });
  },

  bootstrap(): Promise<BootstrapResponse> {
    return apiRequest<BootstrapResponse>('/api/bootstrap');
  },

  // Settings
  updateSettings(settings: Partial<UserSettings>): Promise<AuthResponse> {
    return apiRequest<AuthResponse>('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(settings),
    });
  },

  // Tasks
  createTask(taskData: Partial<Task>): Promise<{ task: Task }> {
    return apiRequest<{ task: Task }>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(taskData),
    });
  },

  updateTask(id: string, updates: Partial<Task>): Promise<{ task: Task }> {
    return apiRequest<{ task: Task }>(`/api/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  deleteTask(id: string): Promise<{ ok: boolean; id: string }> {
    return apiRequest<{ ok: boolean; id: string }>(`/api/tasks/${id}`, {
      method: 'DELETE',
    });
  },

  clearCompletedTasks(): Promise<{ deletedCount: number }> {
    return apiRequest<{ deletedCount: number }>('/api/tasks?completed=true', {
      method: 'DELETE',
    });
  },

  // Subjects & Attendance
  createSubject(subjectData: Partial<Subject>): Promise<{ subject: Subject }> {
    return apiRequest<{ subject: Subject }>('/api/subjects', {
      method: 'POST',
      body: JSON.stringify(subjectData),
    });
  },

  updateSubject(id: string, updates: Partial<Subject>): Promise<{ subject: Subject }> {
    return apiRequest<{ subject: Subject }>(`/api/subjects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  recordAttendance(
    id: string,
    action: 'present' | 'absent' | 'undo'
  ): Promise<{ subject: Subject }> {
    return apiRequest<{ subject: Subject }>(`/api/subjects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    });
  },

  deleteSubject(id: string): Promise<{ ok: boolean; id: string }> {
    return apiRequest<{ ok: boolean; id: string }>(`/api/subjects/${id}`, {
      method: 'DELETE',
    });
  },

  // Planner
  createPlannerBlock(
    block: Omit<StudyPlanBlock, 'id' | 'completed'>
  ): Promise<{ block: StudyPlanBlock }> {
    return apiRequest<{ block: StudyPlanBlock }>('/api/planner', {
      method: 'POST',
      body: JSON.stringify(block),
    });
  },

  updatePlannerBlock(
    id: string,
    updates: Partial<StudyPlanBlock>
  ): Promise<{ block: StudyPlanBlock }> {
    return apiRequest<{ block: StudyPlanBlock }>(`/api/planner/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  deletePlannerBlock(id: string): Promise<{ ok: boolean; id: string }> {
    return apiRequest<{ ok: boolean; id: string }>(`/api/planner/${id}`, {
      method: 'DELETE',
    });
  },

  // Focus Sessions
  addFocusSession(
    session: Omit<FocusSession, 'id'>
  ): Promise<{ session: FocusSession }> {
    return apiRequest<{ session: FocusSession }>('/api/focus', {
      method: 'POST',
      body: JSON.stringify(session),
    });
  },

  // Data Management
  importData(payload: unknown): Promise<{
    settings: UserSettings;
    subjects: Subject[];
    tasks: Task[];
    planner: StudyPlanBlock[];
    focusHistory: FocusSession[];
  }> {
    return apiRequest('/api/data/import', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  resetDemoData(): Promise<BootstrapResponse> {
    return apiRequest<BootstrapResponse>('/api/data/reset-demo', {
      method: 'POST',
    });
  },

  clearAllData(): Promise<{ ok: boolean }> {
    return apiRequest<{ ok: boolean }>('/api/data/clear', {
      method: 'DELETE',
    });
  },
};
