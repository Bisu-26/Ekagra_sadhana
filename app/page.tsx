'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  Task,
  Subject,
  StudyPlanBlock,
  FocusSession,
  UserSettings,
  ActiveTab,
} from '../types';
import { DEFAULT_SETTINGS } from '../lib/storage';
import { ApiClient } from '../lib/api';
import { SoundEffects } from '../lib/audio';

import { AuthPortal } from '../components/AuthPortal';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { DashboardTab } from '../components/DashboardTab';
import { TasksTab } from '../components/TasksTab';
import { AttendanceTab } from '../components/AttendanceTab';
import { FocusTab } from '../components/FocusTab';
import { PlannerTab } from '../components/PlannerTab';
import { AnalyticsTab } from '../components/AnalyticsTab';
import { SettingsTab } from '../components/SettingsTab';
import { TaskModal, SubjectModal, PlannerModal, ProfileModal } from '../components/Modals';

export default function Home() {
  const [authChecking, setAuthChecking] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Core Data State (backed by MongoDB via API)
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [planner, setPlanner] = useState<StudyPlanBlock[]>([]);
  const [focusHistory, setFocusHistory] = useState<FocusSession[]>([]);

  // Modals state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);

  const [plannerModalOpen, setPlannerModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<
    { id: number; message: string; type: 'success' | 'error' | 'warning' | 'info' }[]
  >([]);

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const hydrateFromServer = useCallback(async () => {
    const data = await ApiClient.bootstrap();
    setCurrentUser(data.user);
    setSettings(data.settings);
    setTasks(data.tasks);
    setSubjects(data.subjects);
    setPlanner(data.planner);
    setFocusHistory(data.focusHistory);
    document.documentElement.setAttribute('data-theme', data.settings.theme || 'dark');
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');

    hydrateFromServer()
      .catch(() => {
        // Not logged in yet; AuthPortal will render
        setCurrentUser(null);
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, [hydrateFromServer]);

  const handleToggleTheme = async () => {
    const nextTheme: 'dark' | 'light' = settings.theme === 'dark' ? 'light' : 'dark';
    const updated: UserSettings = { ...settings, theme: nextTheme };
    setSettings(updated);
    document.documentElement.setAttribute('data-theme', nextTheme);

    try {
      await ApiClient.updateSettings({ theme: nextTheme });
      showToast(`Switched to ${nextTheme} theme`, 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to save theme', 'error');
    }
  };

  const handleLoginSuccess = async (user: User, userSettings?: UserSettings) => {
    setCurrentUser(user);
    if (userSettings) {
      setSettings(userSettings);
      document.documentElement.setAttribute('data-theme', userSettings.theme || 'dark');
    }
    try {
      await hydrateFromServer();
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Failed to sync workspace from database',
        'error'
      );
    }
  };

  const handleLogout = async () => {
    if (!confirm('Are you sure you want to sign out?')) return;
    SoundEffects.omEngine.stop();
    try {
      await ApiClient.logout();
    } catch {
      // Clear local session state regardless
    }
    setCurrentUser(null);
    setTasks([]);
    setSubjects([]);
    setPlanner([]);
    setFocusHistory([]);
    showToast('Signed out successfully. See you soon! 🙏', 'info');
  };

  // Task Operations
  const handleToggleTask = async (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const nextState = !target.completed;
    try {
      const { task: saved } = await ApiClient.updateTask(taskId, {
        completed: nextState,
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? saved : t)));
      if (nextState) {
        SoundEffects.playBell('break-complete');
        showToast(`Completed: "${saved.title}" 🎉`, 'success');
      } else {
        SoundEffects.playClick();
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update task', 'error');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      await ApiClient.deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      showToast('Task removed', 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to delete task', 'error');
    }
  };

  const handleSaveTask = async (taskData: Partial<Task>) => {
    try {
      if (editingTask) {
        const { task: updatedTask } = await ApiClient.updateTask(editingTask.id, taskData);
        setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? updatedTask : t)));
        showToast('Assignment updated', 'success');
      } else {
        const { task: newTask } = await ApiClient.createTask({
          title: taskData.title || '',
          subject: taskData.subject || 'General',
          priority: taskData.priority || 'Medium',
          dueDate: taskData.dueDate || null,
          description: taskData.description || '',
        });
        setTasks((prev) => [newTask, ...prev]);
        showToast('Assignment added to queue', 'success');
      }
      setEditingTask(null);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to save assignment', 'error');
    }
  };

  const handleClearCompletedTasks = async () => {
    const count = tasks.filter((t) => t.completed).length;
    if (count === 0) {
      showToast('No completed tasks to clear', 'info');
      return;
    }
    if (!confirm(`Delete ${count} completed assignment(s)?`)) return;
    try {
      await ApiClient.clearCompletedTasks();
      setTasks((prev) => prev.filter((t) => !t.completed));
      showToast(`Cleared ${count} completed assignment(s)`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to clear tasks', 'error');
    }
  };

  // Attendance Operations
  const handleMarkPresent = async (subjectId: string) => {
    try {
      const { subject: updated } = await ApiClient.recordAttendance(subjectId, 'present');
      setSubjects((prev) => prev.map((s) => (s.id === subjectId ? updated : s)));
      SoundEffects.playClick();
      showToast('+1 Present recorded', 'success');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Failed to record attendance',
        'error'
      );
    }
  };

  const handleMarkAbsent = async (subjectId: string) => {
    try {
      const { subject: updated } = await ApiClient.recordAttendance(subjectId, 'absent');
      setSubjects((prev) => prev.map((s) => (s.id === subjectId ? updated : s)));
      SoundEffects.playClick();
      showToast('+1 Absent recorded', 'warning');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Failed to record attendance',
        'error'
      );
    }
  };

  const handleUndoAttendance = async (subjectId: string) => {
    const sub = subjects.find((s) => s.id === subjectId);
    if (!sub || sub.totalClasses === 0) {
      showToast('Nothing to undo for this subject', 'info');
      return;
    }
    try {
      const { subject: updated } = await ApiClient.recordAttendance(subjectId, 'undo');
      setSubjects((prev) => prev.map((s) => (s.id === subjectId ? updated : s)));
      showToast('Attendance change undone', 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to undo attendance', 'error');
    }
  };

  const handleSaveSubject = async (subData: Partial<Subject>) => {
    try {
      if (editingSubject) {
        const { subject: updated } = await ApiClient.updateSubject(
          editingSubject.id,
          subData
        );
        setSubjects((prev) =>
          prev.map((s) => (s.id === editingSubject.id ? updated : s))
        );
        showToast(`Updated ${updated.name}`, 'success');
      } else {
        const { subject: created } = await ApiClient.createSubject({
          name: subData.name || '',
          code: subData.code || '',
          totalClasses: subData.totalClasses || 0,
          attendedClasses: subData.attendedClasses || 0,
          target: subData.target || settings.defaultAttendanceTarget || 75,
        });
        setSubjects((prev) => [...prev, created]);
        showToast(`Added ${created.name}`, 'success');
      }
      setEditingSubject(null);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to save subject', 'error');
    }
  };

  const handleDeleteSubject = async (subjectId: string) => {
    if (!confirm('Remove this subject from attendance tracking?')) return;
    try {
      await ApiClient.deleteSubject(subjectId);
      setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
      showToast('Subject removed', 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to remove subject', 'error');
    }
  };

  // Planner Operations
  const handleTogglePlan = async (planId: string) => {
    const target = planner.find((p) => p.id === planId);
    if (!target) return;
    const nextState = !target.completed;
    try {
      const { block: updated } = await ApiClient.updatePlannerBlock(planId, {
        completed: nextState,
      });
      setPlanner((prev) => prev.map((p) => (p.id === planId ? updated : p)));
      if (nextState) {
        SoundEffects.playClick();
        showToast('Study session checked off! 🎯', 'success');
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to update plan', 'error');
    }
  };

  const handleDeletePlan = async (planId: string) => {
    if (!confirm('Remove this planned session?')) return;
    try {
      await ApiClient.deletePlannerBlock(planId);
      setPlanner((prev) => prev.filter((p) => p.id !== planId));
      showToast('Session removed', 'info');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to delete session', 'error');
    }
  };

  const handleSavePlannerBlock = async (block: {
    day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
    startTime: string;
    endTime: string;
    subject: string;
    topic: string;
  }) => {
    try {
      const { block: created } = await ApiClient.createPlannerBlock(block);
      setPlanner((prev) => [...prev, created]);
      showToast(`Added block for ${block.day}`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to add block', 'error');
    }
  };

  // Focus Session additions
  const handleAddFocusSession = async (session: FocusSession) => {
    try {
      const { session: created } = await ApiClient.addFocusSession({
        date: session.date,
        timestamp: session.timestamp,
        durationMinutes: session.durationMinutes,
        subject: session.subject,
        mode: session.mode,
      });
      setFocusHistory((prev) => [...prev, created]);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Failed to save focus session',
        'error'
      );
    }
  };

  // Settings & Data Management
  const handleUpdateSettings = async (newSettings: UserSettings) => {
    setSettings(newSettings);
    document.documentElement.setAttribute('data-theme', newSettings.theme || 'dark');
    try {
      const { user, settings: savedSettings } = await ApiClient.updateSettings(newSettings);
      setCurrentUser(user);
      setSettings(savedSettings);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to save settings', 'error');
    }
  };

  const handleExportData = (): string => {
    return JSON.stringify(
      {
        version: '2.0',
        exportedAt: new Date().toISOString(),
        settings,
        subjects,
        tasks,
        planner,
        focusHistory,
      },
      null,
      2
    );
  };

  const handleImportData = async (jsonString: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonString);
      const data = await ApiClient.importData(parsed);
      setSettings(data.settings);
      setSubjects(data.subjects);
      setTasks(data.tasks);
      setPlanner(data.planner);
      setFocusHistory(data.focusHistory);
      document.documentElement.setAttribute('data-theme', data.settings.theme || 'dark');
      return true;
    } catch (error) {
      showToast(
        `Import error: ${error instanceof Error ? error.message : 'Invalid JSON'}`,
        'error'
      );
      return false;
    }
  };

  const handleResetDemoData = async () => {
    try {
      const data = await ApiClient.resetDemoData();
      setCurrentUser(data.user);
      setSettings(data.settings);
      setTasks(data.tasks);
      setSubjects(data.subjects);
      setPlanner(data.planner);
      setFocusHistory(data.focusHistory);
      document.documentElement.setAttribute('data-theme', data.settings.theme || 'dark');
      showToast('Sample student data loaded into MongoDB! 🔄', 'success');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Failed to reset sample data',
        'error'
      );
    }
  };

  const handleClearAllData = async () => {
    try {
      await ApiClient.clearAllData();
      setTasks([]);
      setSubjects([]);
      setPlanner([]);
      setFocusHistory([]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Failed to clear data', 'error');
    }
  };

  if (authChecking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-primary)',
          color: 'var(--text-secondary)',
          fontWeight: 600,
        }}
      >
        Loading Ekagra Sadhana...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <AuthPortal onLoginSuccess={handleLoginSuccess} showToast={showToast} />
        <div className="toast-container">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast-${t.type}`}>
              <span>
                {t.type === 'success'
                  ? '✅'
                  : t.type === 'error'
                  ? '❌'
                  : t.type === 'warning'
                  ? '⚠️'
                  : '💡'}
              </span>
              <div>{t.message}</div>
            </div>
          ))}
        </div>
      </>
    );
  }

  const pendingCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="app-container" id="appContainer">
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingTasksCount={pendingCount}
        currentUser={currentUser}
        onLogout={handleLogout}
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      <main className="app-main">
        <Header
          activeTab={activeTab}
          currentUser={currentUser}
          onOpenNewTaskModal={() => {
            setEditingTask(null);
            setTaskModalOpen(true);
          }}
          theme={settings.theme}
          onToggleTheme={handleToggleTheme}
          onOpenProfileModal={() => setProfileModalOpen(true)}
          onNavigateSettings={() => setActiveTab('settings')}
          onLogout={handleLogout}
          onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />

        <div className="content-area">
          {activeTab === 'dashboard' && (
            <DashboardTab
              tasks={tasks}
              subjects={subjects}
              focusHistory={focusHistory}
              onNavigateTab={setActiveTab}
              onOpenNewTaskModal={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              onOpenNewSubjectModal={() => {
                setEditingSubject(null);
                setSubjectModalOpen(true);
              }}
              onOpenNewPlannerModal={() => setPlannerModalOpen(true)}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksTab
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onEditTask={(task) => {
                setEditingTask(task);
                setTaskModalOpen(true);
              }}
              onOpenNewTaskModal={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              onClearCompleted={handleClearCompletedTasks}
            />
          )}

          {activeTab === 'attendance' && (
            <AttendanceTab
              subjects={subjects}
              onMarkPresent={handleMarkPresent}
              onMarkAbsent={handleMarkAbsent}
              onUndo={handleUndoAttendance}
              onEditSubject={(sub) => {
                setEditingSubject(sub);
                setSubjectModalOpen(true);
              }}
              onDeleteSubject={handleDeleteSubject}
              onOpenNewSubjectModal={() => {
                setEditingSubject(null);
                setSubjectModalOpen(true);
              }}
            />
          )}

          {activeTab === 'focus' && (
            <FocusTab
              subjects={subjects}
              settings={settings}
              focusHistory={focusHistory}
              onAddFocusSession={handleAddFocusSession}
              showToast={showToast}
            />
          )}

          {activeTab === 'planner' && (
            <PlannerTab
              planner={planner}
              onTogglePlan={handleTogglePlan}
              onDeletePlan={handleDeletePlan}
              onOpenNewPlanModal={() => setPlannerModalOpen(true)}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsTab
              tasks={tasks}
              subjects={subjects}
              focusHistory={focusHistory}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onResetDemoData={handleResetDemoData}
              onExportData={handleExportData}
              onImportData={handleImportData}
              onClearAllData={handleClearAllData}
              showToast={showToast}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav-bar">
        <a
          className={`mobile-nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
          <span>Home</span>
        </a>
        <a
          className={`mobile-nav-item ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 11l3 3L22 4"></path>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
          </svg>
          <span>Tasks</span>
        </a>
        <a
          className={`mobile-nav-item ${activeTab === 'attendance' ? 'active' : ''}`}
          onClick={() => setActiveTab('attendance')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
            <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
          </svg>
          <span>Classes</span>
        </a>
        <a
          className={`mobile-nav-item ${activeTab === 'focus' ? 'active' : ''}`}
          onClick={() => setActiveTab('focus')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <span>Focus</span>
        </a>
        <a
          className={`mobile-nav-item ${activeTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveTab('analytics')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="20" x2="18" y2="10"></line>
            <line x1="12" y1="20" x2="12" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="14"></line>
          </svg>
          <span>Pragati</span>
        </a>
      </nav>

      {/* Modals */}
      <TaskModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        editingTask={editingTask}
        subjects={subjects}
      />

      <SubjectModal
        isOpen={subjectModalOpen}
        onClose={() => {
          setSubjectModalOpen(false);
          setEditingSubject(null);
        }}
        onSave={handleSaveSubject}
        editingSubject={editingSubject}
        defaultTarget={settings.defaultAttendanceTarget}
      />

      <PlannerModal
        isOpen={plannerModalOpen}
        onClose={() => setPlannerModalOpen(false)}
        onSave={handleSavePlannerBlock}
        subjects={subjects}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Toast Notification Container */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span>
              {t.type === 'success'
                ? '✅'
                : t.type === 'error'
                ? '❌'
                : t.type === 'warning'
                ? '⚠️'
                : '💡'}
            </span>
            <div>{t.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
