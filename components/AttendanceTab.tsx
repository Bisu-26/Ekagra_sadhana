'use client';

import React, { useState } from 'react';
import { Subject } from '../types';

interface AttendanceTabProps {
  subjects: Subject[];
  onMarkPresent: (subjectId: string) => void;
  onMarkAbsent: (subjectId: string) => void;
  onUndo: (subjectId: string) => void;
  onEditSubject: (subject: Subject) => void;
  onDeleteSubject: (subjectId: string) => void;
  onOpenNewSubjectModal: () => void;
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({
  subjects,
  onMarkPresent,
  onMarkAbsent,
  onUndo,
  onEditSubject,
  onDeleteSubject,
  onOpenNewSubjectModal
}) => {
  const calculateMetrics = (total: number, attended: number, targetPct: number) => {
    const percentage = total === 0 ? 100 : Number(((attended / total) * 100).toFixed(1));
    const target = targetPct / 100;

    let statusText: React.ReactNode = '';
    let consecutiveNeeded = 0;
    let safeBunks = 0;

    if (percentage < targetPct) {
      consecutiveNeeded = Math.ceil((target * total - attended) / (1 - target));
      statusText = (
        <span>
          ⚠️ Needs <strong>{consecutiveNeeded}</strong> consecutive class{consecutiveNeeded === 1 ? '' : 'es'} to reach {targetPct}% target
        </span>
      );
    } else {
      safeBunks = Math.max(0, Math.floor((attended - target * total) / target));
      if (safeBunks === 0) {
        statusText = <span>🎯 Exact target ({targetPct}%). Do not miss the next class!</span>;
      } else {
        statusText = (
          <span>
            🛡️ Can safely miss <strong>{safeBunks}</strong> class{safeBunks === 1 ? '' : 'es'} while maintaining ≥ {targetPct}%
          </span>
        );
      }
    }

    return { percentage, statusText, consecutiveNeeded, safeBunks };
  };

  return (
    <section className="tab-pane active">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Subject Attendance &amp; Target Margins</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Live predictive calculator: see consecutive classes needed or safe bunks available.
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={onOpenNewSubjectModal}>
          + Add New Subject
        </button>
      </div>

      <div className="attendance-grid">
        {subjects.length === 0 ? (
          <div className="empty-state card" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-state-icon">🎓</div>
            <h3>No subjects added</h3>
            <p>Track your attendance and calculate how many classes you can afford to miss or need to attend.</p>
            <button className="btn btn-primary btn-sm" onClick={onOpenNewSubjectModal}>
              + Add First Subject
            </button>
          </div>
        ) : (
          subjects.map(sub => {
            const metrics = calculateMetrics(sub.totalClasses, sub.attendedClasses, sub.target || 75);
            const pctColorClass =
              metrics.percentage >= sub.target
                ? 'pct-safe'
                : metrics.percentage >= sub.target - 5
                ? 'pct-warning'
                : 'pct-danger';

            const progressFillColor =
              metrics.percentage >= sub.target
                ? 'var(--success)'
                : metrics.percentage >= sub.target - 5
                ? 'var(--warning)'
                : 'var(--danger)';

            return (
              <div key={sub.id} className="card attendance-card">
                <div>
                  <div className="attendance-header-row">
                    <div>
                      {sub.code && <span className="subject-code-pill">{sub.code}</span>}
                      <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{sub.name}</h4>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Target: {sub.target}%
                      </div>
                    </div>
                    <div className="attendance-pct-display">
                      <div className={`pct-number ${pctColorClass}`}>{metrics.percentage}%</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {sub.attendedClasses}/{sub.totalClasses} held
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="attendance-progress-track">
                    <div
                      className="attendance-progress-fill"
                      style={{
                        width: `${Math.min(100, metrics.percentage)}%`,
                        backgroundColor: progressFillColor
                      }}
                    />
                  </div>

                  {/* Predictive Calculator Banner */}
                  <div className="attendance-calc-banner">
                    <div>{metrics.statusText}</div>
                  </div>
                </div>

                {/* Controls */}
                <div>
                  <div className="attendance-btn-group" style={{ marginBottom: '10px' }}>
                    <button className="btn btn-success btn-sm" onClick={() => onMarkPresent(sub.id)}>
                      ✓ Present (+1)
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => onMarkAbsent(sub.id)}>
                      ✗ Absent (+1)
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => onUndo(sub.id)}
                      title="Undo last recorded change"
                      style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                    >
                      ↩ Undo
                    </button>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        className="btn btn-outline btn-sm btn-icon"
                        onClick={() => onEditSubject(sub)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-outline btn-sm btn-icon"
                        onClick={() => onDeleteSubject(sub.id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
