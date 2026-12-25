'use client';

import React, { useState } from 'react';
import { Task, Subject, FocusSession, ActiveTab } from '../types';

interface DashboardTabProps {
  tasks: Task[];
  subjects: Subject[];
  focusHistory: FocusSession[];
  onNavigateTab: (tab: ActiveTab) => void;
  onOpenNewTaskModal: () => void;
  onOpenNewSubjectModal: () => void;
  onOpenNewPlannerModal: () => void;
  onToggleTask: (taskId: string) => void;
}

const QUOTES = [
  { text: "Ekagrata (One-pointed concentration) transforms effort into mastery.", author: "Vedic Wisdom" },
  { text: "Small disciplines repeated with consistency every day lead to great achievements.", author: "John C. Maxwell" },
  { text: "Your future is created by what you study today, not tomorrow.", author: "Robert Kiyosaki" },
  { text: "Concentrate all your thoughts upon the work at hand. The sun's rays do not burn until brought to a focus.", author: "Alexander Graham Bell" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" }
];

export const DashboardTab: React.FC<DashboardTabProps> = ({
  tasks,
  subjects,
  focusHistory,
  onNavigateTab,
  onOpenNewTaskModal,
  onOpenNewSubjectModal,
  onOpenNewPlannerModal,
  onToggleTask
}) => {
  const [quoteIndex, setQuoteIndex] = useState(0);

  const nextQuote = () => {
    setQuoteIndex((quoteIndex + 1) % QUOTES.length);
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todayMinutes = focusHistory
    .filter(s => s.date === todayStr)
    .reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
  const studyHoursText = `${Math.floor(todayMinutes / 60)}h ${todayMinutes % 60}m`;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;

  const totalClasses = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
  const attendedClasses = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
  const attendanceAvg = totalClasses === 0 ? 100 : Number(((attendedClasses / totalClasses) * 100).toFixed(1));

  // Streak calculation
  const uniqueDates = Array.from(new Set(focusHistory.map(s => s.date))).sort().reverse();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  let streak = 0;

  if (uniqueDates.includes(todayStr) || uniqueDates.includes(yesterday)) {
    let checkDate = new Date();
    if (!uniqueDates.includes(todayStr)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }
    while (true) {
      const dStr = checkDate.toISOString().split('T')[0];
      if (uniqueDates.includes(dStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Urgent pending tasks (due earliest)
  const urgentTasks = tasks
    .filter(t => !t.completed)
    .sort((a, b) => {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    })
    .slice(0, 4);

  // Low attendance warning list
  const lowAttendanceSubjects = subjects.filter(s => {
    const pct = s.totalClasses === 0 ? 100 : (s.attendedClasses / s.totalClasses) * 100;
    return pct < s.target;
  });

  const formatDueDate = (dateStr: string | null) => {
    if (!dateStr) return 'No deadline';
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (isToday) return `Today at ${time}`;

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (date.toDateString() === tomorrow.toDateString()) return `Tomorrow at ${time}`;

    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${time}`;
  };

  const isOverdue = (dateStr: string | null) => {
    if (!dateStr) return false;
    return new Date(dateStr).getTime() < Date.now();
  };

  const isDueToday = (dateStr: string | null) => {
    if (!dateStr) return false;
    return new Date(dateStr).toDateString() === new Date().toDateString();
  };

  return (
    <section className="tab-pane active">
      {/* Daily Wisdom Banner */}
      <div className="quote-banner">
        <div className="quote-content">
          <div className="quote-icon">🎯</div>
          <div>
            <p>&quot;{QUOTES[quoteIndex].text}&quot;</p>
            <span>— {QUOTES[quoteIndex].author}</span>
          </div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={nextQuote} style={{ whiteSpace: 'nowrap' }}>
          New Quote
        </button>
      </div>

      {/* Quick Stat Metric Cards */}
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-icon-wrapper stat-icon-primary">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <div className="stat-info">
            <div className="stat-value">{studyHoursText}</div>
            <div className="stat-label">Study Time Today</div>
            <div className="stat-subtext">Logged via Focus Timer</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper stat-icon-success">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
          </div>
          <div className="stat-info">
            <div className="stat-value">{completedTasks} / {totalTasks}</div>
            <div className="stat-label">Assignments Done</div>
            <div className="stat-subtext">Active academic tasks</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper stat-icon-warning">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
              <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
            </svg>
          </div>
          <div className="stat-info">
            <div className="stat-value">{attendanceAvg}%</div>
            <div className="stat-label">Attendance Health</div>
            <div className="stat-subtext">Across all subjects</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper stat-icon-sadhana">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
            </svg>
          </div>
          <div className="stat-info">
            <div className="stat-value">{streak} Days 🔥</div>
            <div className="stat-label">Daily Streak</div>
            <div className="stat-subtext">Consecutive study days</div>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="quick-actions-bar">
        <button className="btn btn-primary btn-sm" onClick={() => onNavigateTab('focus')}>
          ⏱️ Start Pomodoro Session
        </button>
        <button className="btn btn-secondary btn-sm" onClick={onOpenNewTaskModal}>
          📝 Add Assignment
        </button>
        <button className="btn btn-secondary btn-sm" onClick={onOpenNewSubjectModal}>
          🎓 Add Subject
        </button>
        <button className="btn btn-secondary btn-sm" onClick={onOpenNewPlannerModal}>
          📅 Add Study Block
        </button>
      </div>

      {/* Dashboard Dual Grid */}
      <div className="dashboard-main-grid">
        {/* Left: Urgent Deadlines */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">⚠️ Priority Deadlines &amp; Tasks</h3>
              <p className="card-subtitle">Assignments requiring your immediate attention</p>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigateTab('tasks')}>
              View All
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {urgentTasks.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                🎉 All assignments completed! Ready for new challenges.
              </div>
            ) : (
              urgentTasks.map(t => {
                const overdue = isOverdue(t.dueDate);
                const dueToday = isDueToday(t.dueDate);
                const dateText = formatDueDate(t.dueDate);

                return (
                  <div
                    key={t.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      background: 'var(--bg-tertiary)',
                      borderRadius: 'var(--radius-md)',
                      borderLeft: `3px solid ${overdue ? 'var(--danger)' : dueToday ? 'var(--warning)' : 'var(--primary)'}`
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {t.title}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', gap: '8px', marginTop: '2px' }}>
                        <span>{t.subject}</span>
                        <span>•</span>
                        <span style={{ color: overdue ? 'var(--danger)' : dueToday ? 'var(--warning)' : 'inherit', fontWeight: overdue || dueToday ? 700 : 'normal' }}>
                          {dateText}
                        </span>
                      </div>
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => onToggleTask(t.id)}
                      style={{ marginLeft: '12px', padding: '4px 10px', fontSize: '0.78rem' }}
                    >
                      ✓ Done
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Attendance Compliance Alerts */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">🛡️ Attendance Health</h3>
              <p className="card-subtitle">Subject criteria compliance</p>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigateTab('attendance')}>
              Manage
            </button>
          </div>

          <div>
            {lowAttendanceSubjects.length > 0 ? (
              <div style={{ background: 'var(--danger-light)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '12px' }}>
                <strong style={{ color: 'var(--danger)', fontSize: '0.86rem', display: 'block', marginBottom: '4px' }}>
                  ⚠️ Attendance Alert: {lowAttendanceSubjects.length} Subject(s) Below Target
                </strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                  {lowAttendanceSubjects.map(s => {
                    const pct = s.totalClasses === 0 ? 100 : Number(((s.attendedClasses / s.totalClasses) * 100).toFixed(1));
                    const target = s.target / 100;
                    const needed = Math.ceil((target * s.totalClasses - s.attendedClasses) / (1 - target));
                    return (
                      <div key={s.id} style={{ margin: '3px 0' }}>
                        • <strong>{s.name}</strong>: {pct}% (Needs {needed} consecutive class{needed === 1 ? '' : 'es'})
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div style={{ background: 'var(--success-light)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: 'var(--radius-md)', padding: '14px', marginBottom: '12px' }}>
                <strong style={{ color: 'var(--success)', fontSize: '0.86rem', display: 'block', marginBottom: '2px' }}>
                  🛡️ All Subjects Above Target!
                </strong>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Your attendance across all recorded courses satisfies your university criteria.
                </div>
              </div>
            )}
          </div>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '10px', lineHeight: 1.4 }}>
            Maintain 75%+ attendance to stay fully compliant with university exam eligibility standards.
          </div>
        </div>
      </div>
    </section>
  );
};
