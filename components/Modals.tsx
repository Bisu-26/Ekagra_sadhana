'use client';

import React, { useState, useEffect } from 'react';
import { Task, Subject, Priority, User } from '../types';

// ========================
// 1. Task Modal
// ========================
interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Partial<Task>) => void;
  editingTask: Task | null;
  subjects: Subject[];
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingTask,
  subjects
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setSubject(editingTask.subject);
      setPriority(editingTask.priority);
      setDescription(editingTask.description || '');
      if (editingTask.dueDate) {
        const d = new Date(editingTask.dueDate);
        const tzOffset = d.getTimezoneOffset() * 60000;
        const localISOTime = new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
        setDueDate(localISOTime);
      } else {
        setDueDate('');
      }
    } else {
      setTitle('');
      setSubject(subjects[0]?.name || '');
      setPriority('Medium');
      setDescription('');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(20, 0, 0, 0);
      setDueDate(tomorrow.toISOString().slice(0, 16));
    }
  }, [editingTask, isOpen, subjects]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      subject: subject || 'General',
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      description: description.trim()
    });
    onClose();
  };

  return (
    <div className="modal-backdrop show" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog">
        <div className="modal-header">
          <h3 className="modal-title">{editingTask ? 'Edit Assignment' : 'Add New Assignment'}</h3>
          <button className="modal-close-btn" type="button" onClick={onClose}>
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Assignment Title *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Implement Dijkstra's Algorithm in C++"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Subject</label>
                <select className="form-select" value={subject} onChange={e => setSubject(e.target.value)}>
                  {subjects.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                  <option value="General">General / Self-Study</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                  <option value="High">🔴 High Priority</option>
                  <option value="Medium">🟡 Medium Priority</option>
                  <option value="Low">🟢 Low Priority</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Deadline Date &amp; Time</label>
              <input
                type="datetime-local"
                className="form-control"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Notes &amp; Instructions</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Textbook references, submission guidelines..."
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              {editingTask ? 'Update Assignment' : 'Save Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ========================
// 2. Subject Modal
// ========================
interface SubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (subjectData: Partial<Subject>) => void;
  editingSubject: Subject | null;
  defaultTarget: number;
}

export const SubjectModal: React.FC<SubjectModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingSubject,
  defaultTarget
}) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [attended, setAttended] = useState(0);
  const [total, setTotal] = useState(0);
  const [target, setTarget] = useState(defaultTarget || 75);

  useEffect(() => {
    if (editingSubject) {
      setName(editingSubject.name);
      setCode(editingSubject.code || '');
      setAttended(editingSubject.attendedClasses);
      setTotal(editingSubject.totalClasses);
      setTarget(editingSubject.target);
    } else {
      setName('');
      setCode('');
      setAttended(0);
      setTotal(0);
      setTarget(defaultTarget || 75);
    }
  }, [editingSubject, isOpen, defaultTarget]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (attended > total) {
      alert('Attended classes cannot exceed total classes held.');
      return;
    }

    onSave({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      attendedClasses: Number(attended),
      totalClasses: Number(total),
      target: Number(target)
    });
    onClose();
  };

  return (
    <div className="modal-backdrop show" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog">
        <div className="modal-header">
          <h3 className="modal-title">{editingSubject ? 'Edit Subject' : 'Add Subject Attendance'}</h3>
          <button className="modal-close-btn" type="button" onClick={onClose}>
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Subject Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Operating Systems"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Course Code</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. CS303"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Classes Attended</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  value={attended}
                  onChange={e => setAttended(Number(e.target.value))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Total Classes Held</label>
                <input
                  type="number"
                  className="form-control"
                  min="0"
                  value={total}
                  onChange={e => setTotal(Number(e.target.value))}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Target Attendance Percentage (%)</label>
              <input
                type="number"
                className="form-control"
                min="50"
                max="100"
                value={target}
                onChange={e => setTarget(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Subject
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ========================
// 3. Planner Modal
// ========================
interface PlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (block: { day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'; startTime: string; endTime: string; subject: string; topic: string }) => void;
  subjects: Subject[];
}

export const PlannerModal: React.FC<PlannerModalProps> = ({ isOpen, onClose, onSave, subjects }) => {
  const [day, setDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'>('Monday');
  const [subject, setSubject] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:30');
  const [topic, setTopic] = useState('');

  useEffect(() => {
    if (subjects.length > 0) {
      setSubject(subjects[0].name);
    }
  }, [subjects]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    onSave({
      day,
      startTime,
      endTime,
      subject: subject || 'General Study',
      topic: topic.trim()
    });
    onClose();
  };

  return (
    <div className="modal-backdrop show" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog">
        <div className="modal-header">
          <h3 className="modal-title">Schedule Study Block</h3>
          <button className="modal-close-btn" type="button" onClick={onClose}>
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Day of Week</label>
                <select className="form-select" value={day} onChange={e => setDay(e.target.value as typeof day)}>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                  <option value="Sunday">Sunday</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <select className="form-select" value={subject} onChange={e => setSubject(e.target.value)}>
                  {subjects.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                  <option value="General Study">General Study</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Start Time</label>
                <input
                  type="time"
                  className="form-control"
                  value={startTime}
                  onChange={e => setStartTime(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">End Time</label>
                <input
                  type="time"
                  className="form-control"
                  value={endTime}
                  onChange={e => setEndTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Topic / Study Goal *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Solve Dynamic Programming knapsack problems"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Add Block
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ========================
// 4. Student Profile Modal
// ========================
interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onLogout: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogout
}) => {
  if (!isOpen || !currentUser) return null;

  return (
    <div className="modal-backdrop show" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog">
        <div className="modal-header">
          <h3 className="modal-title">Student Profile</h3>
          <button className="modal-close-btn" type="button" onClick={onClose}>
            &times;
          </button>
        </div>
        <div className="modal-body">
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: currentUser.avatarColor || 'var(--primary)',
                color: '#fff',
                fontSize: '1.8rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 12px',
                boxShadow: '0 4px 14px var(--primary-glow)'
              }}
            >
              {currentUser.avatarInitial || 'ST'}
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{currentUser.name}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{currentUser.email}</p>
          </div>

          <div
            style={{
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              fontSize: '0.88rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Institution:</span>
              <strong>{currentUser.college || 'Not specified'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Course:</span>
              <strong>{currentUser.course || 'Not specified'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Semester:</span>
              <strong>{currentUser.semester || 'Current'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Target Attendance:</span>
              <strong style={{ color: 'var(--success)' }}>{currentUser.targetAttendance || 75}%</strong>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => {
              onClose();
              onLogout();
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};
