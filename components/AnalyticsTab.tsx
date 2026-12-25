'use client';

import React from 'react';
import { Task, Subject, FocusSession } from '../types';

interface AnalyticsTabProps {
  tasks: Task[];
  subjects: Subject[];
  focusHistory: FocusSession[];
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ tasks, subjects, focusHistory }) => {
  // 1. Weekly study hours calculation
  const days: { dateStr: string; label: string; hours: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString([], { weekday: 'short' });
    const mins = focusHistory
      .filter(s => s.date === dateStr)
      .reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
    days.push({ dateStr, label, hours: Number((mins / 60).toFixed(1)) });
  }

  const weekHoursTotal = days.reduce((a, b) => a + b.hours, 0).toFixed(1);
  const maxStudyHour = Math.max(4, ...days.map(d => d.hours));

  // 2. Task metrics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const isOverdue = (d: string | null) => d ? new Date(d).getTime() < Date.now() : false;
  const overdueTasks = tasks.filter(t => !t.completed && isOverdue(t.dueDate)).length;
  const pendingTasks = Math.max(0, totalTasks - completedTasks - overdueTasks);
  const taskRate = totalTasks === 0 ? 100 : Math.round((completedTasks / totalTasks) * 100);

  // 3. Attendance health
  const totalClassesAll = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
  const attendedClassesAll = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
  const avgAttendance = totalClassesAll === 0 ? 100 : Number(((attendedClassesAll / totalClassesAll) * 100).toFixed(1));

  // 4. Streak
  const todayStr = new Date().toISOString().split('T')[0];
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

  return (
    <section className="tab-pane active">
      {/* Key Metrics Row */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="card stat-card">
          <div className="stat-icon-wrapper stat-icon-primary">📊</div>
          <div className="stat-info">
            <div className="stat-value">{weekHoursTotal} hrs</div>
            <div className="stat-label">Last 7 Days Study Time</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper stat-icon-success">🎯</div>
          <div className="stat-info">
            <div className="stat-value">{taskRate}%</div>
            <div className="stat-label">Task Completion Rate</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper stat-icon-warning">🎓</div>
          <div className="stat-info">
            <div className="stat-value">{avgAttendance}%</div>
            <div className="stat-label">Overall Attendance</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-icon-wrapper stat-icon-sadhana">🔥</div>
          <div className="stat-info">
            <div className="stat-value">{streak} Days</div>
            <div className="stat-label">Current Streak</div>
          </div>
        </div>
      </div>

      {/* Visual Analytics Dual Grid */}
      <div className="analytics-grid">
        {/* Chart 1: Daily Study Hours */}
        <div className="card">
          <div className="card-header">
            <div>
              <h4 className="card-title">📈 Daily Study Hours (Last 7 Days)</h4>
              <p className="card-subtitle">Dedicated Pomodoro focus duration</p>
            </div>
          </div>
          <div className="chart-wrapper" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: '30px' }}>
            {days.map((d, idx) => {
              const heightPct = Math.min(100, (d.hours / maxStudyHour) * 100);
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flex: 1 }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
                    {d.hours}h
                  </span>
                  <div style={{ width: '38px', height: '170px', background: 'var(--bg-tertiary)', borderRadius: '8px', display: 'flex', alignItems: 'flex-end', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: '100%',
                        height: `${Math.max(6, heightPct)}%`,
                        background: 'linear-gradient(180deg, #6366f1, #4f46e5)',
                        borderRadius: '6px 6px 0 0',
                        transition: 'height 0.5s ease'
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Task Status Distribution */}
        <div className="card">
          <div className="card-header">
            <div>
              <h4 className="card-title">🍩 Assignment Status Breakdown</h4>
              <p className="card-subtitle">Completed, pending, and overdue tasks</p>
            </div>
          </div>
          <div className="chart-wrapper" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            {totalTasks === 0 ? (
              <div style={{ color: 'var(--text-muted)' }}>No tasks recorded yet</div>
            ) : (
              <>
                <div style={{ position: 'relative', width: '160px', height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                    {/* Background Circle */}
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="var(--bg-tertiary)"
                      strokeWidth="3.8"
                    />
                    {/* Completed Ring */}
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3.8"
                      strokeDasharray={`${(completedTasks / totalTasks) * 100}, 100`}
                    />
                  </svg>
                  <div style={{ position: 'absolute', textAlign: 'center' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{taskRate}%</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Done</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', marginTop: '18px', fontSize: '0.82rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></span>
                    Completed ({completedTasks})
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#6366f1' }}></span>
                    Pending ({pendingTasks})
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }}></span>
                    Overdue ({overdueTasks})
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Chart 3: Subject Attendance vs Benchmark Target */}
        <div className="card analytics-full-width">
          <div className="card-header">
            <div>
              <h4 className="card-title">📊 Subject Attendance vs Target Benchmark</h4>
              <p className="card-subtitle">Comparing each subject percentage against required criteria</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '10px 0' }}>
            {subjects.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                No subjects recorded. Add subjects to view attendance benchmarking.
              </div>
            ) : (
              subjects.map(s => {
                const pct = s.totalClasses === 0 ? 100 : Number(((s.attendedClasses / s.totalClasses) * 100).toFixed(1));
                const target = s.target || 75;
                const isSafe = pct >= target;

                return (
                  <div key={s.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: 600 }}>
                      <span>
                        {s.code ? `[${s.code}] ` : ''}
                        {s.name}
                      </span>
                      <span style={{ color: isSafe ? 'var(--success)' : 'var(--danger)' }}>
                        {pct}% <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>(Target: {target}%)</span>
                      </span>
                    </div>

                    <div style={{ position: 'relative', height: '10px', background: 'var(--bg-tertiary)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.min(100, pct)}%`,
                          background: isSafe ? 'var(--success)' : 'var(--danger)',
                          borderRadius: '9999px',
                          transition: 'width 0.4s ease'
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
