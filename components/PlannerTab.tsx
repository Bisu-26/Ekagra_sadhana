'use client';

import React, { useState } from 'react';
import { StudyPlanBlock } from '../types';

interface PlannerTabProps {
  planner: StudyPlanBlock[];
  onTogglePlan: (planId: string) => void;
  onDeletePlan: (planId: string) => void;
  onOpenNewPlanModal: () => void;
}

const DAYS: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday')[] = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export const PlannerTab: React.FC<PlannerTabProps> = ({
  planner,
  onTogglePlan,
  onDeletePlan,
  onOpenNewPlanModal
}) => {
  const currentDayIndex = new Date().getDay();
  // Adjust: 0 is Sunday
  const defaultDay = currentDayIndex === 0 ? 'Sunday' : DAYS[currentDayIndex - 1];
  const [selectedDay, setSelectedDay] = useState(defaultDay);

  const dayBlocks = planner
    .filter(p => p.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const totalCount = dayBlocks.length;
  const completedCount = dayBlocks.filter(b => b.completed).length;
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <section className="tab-pane active">
      <div className="planner-header-bar">
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Daily &amp; Weekly Time Blocks</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            {totalCount === 0
              ? `No study blocks scheduled for ${selectedDay}`
              : `${completedCount} of ${totalCount} sessions completed (${pct}%)`}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="day-tabs">
            {DAYS.map(day => (
              <button
                key={day}
                className={`day-tab-btn ${selectedDay === day ? 'active' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>

          <button className="btn btn-primary btn-sm" onClick={onOpenNewPlanModal}>
            + Add Block
          </button>
        </div>
      </div>

      <div className="planner-schedule-grid">
        {dayBlocks.length === 0 ? (
          <div className="empty-state card" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-state-icon">📅</div>
            <h3>No study blocks for {selectedDay}</h3>
            <p>Organize your day with dedicated time blocks for key topics and assignments.</p>
            <button className="btn btn-primary btn-sm" onClick={onOpenNewPlanModal}>
              + Add Time Block
            </button>
          </div>
        ) : (
          dayBlocks.map(block => (
            <div key={block.id} className={`schedule-card ${block.completed ? 'completed' : ''}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="schedule-time-badge">
                  ⏰ {block.startTime} – {block.endTime}
                </span>
                <span className={`badge ${block.completed ? 'badge-success' : 'badge-primary'}`}>
                  {block.completed ? 'Completed' : 'Planned'}
                </span>
              </div>

              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '2px' }}>
                  {block.subject}
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {block.topic}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  className={`btn ${block.completed ? 'btn-secondary' : 'btn-success'} btn-sm`}
                  onClick={() => onTogglePlan(block.id)}
                >
                  {block.completed ? '↺ Incomplete' : '✓ Complete'}
                </button>
                <button
                  className="btn btn-outline btn-sm btn-icon"
                  onClick={() => onDeletePlan(block.id)}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
