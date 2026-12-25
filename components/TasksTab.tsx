'use client';

import React, { useState } from 'react';
import { Task, Priority } from '../types';

interface TasksTabProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onOpenNewTaskModal: () => void;
  onClearCompleted: () => void;
}

export const TasksTab: React.FC<TasksTabProps> = ({
  tasks,
  onToggleTask,
  onDeleteTask,
  onEditTask,
  onOpenNewTaskModal,
  onClearCompleted
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'overdue'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'priority' | 'created'>('deadline');

  const isOverdue = (dateStr: string | null) => {
    if (!dateStr) return false;
    return new Date(dateStr).getTime() < Date.now();
  };

  const isDueToday = (dateStr: string | null) => {
    if (!dateStr) return false;
    return new Date(dateStr).toDateString() === new Date().toDateString();
  };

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

  const filteredTasks = tasks
    .filter(task => {
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesSubject = (task.subject || '').toLowerCase().includes(query);
        const matchesDesc = (task.description || '').toLowerCase().includes(query);
        if (!matchesTitle && !matchesSubject && !matchesDesc) return false;
      }

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;

      if (statusFilter === 'pending' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (statusFilter === 'overdue') {
        return !task.completed && isOverdue(task.dueDate);
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'deadline') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (sortBy === 'priority') {
        const order: Record<Priority, number> = { High: 1, Medium: 2, Low: 3 };
        return (order[a.priority] || 4) - (order[b.priority] || 4);
      }
      if (sortBy === 'created') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });

  return (
    <section className="tab-pane active">
      <div className="tasks-toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="form-control"
            placeholder="Search tasks, subjects, notes..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filters-group">
          <button
            className={`btn btn-secondary btn-sm ${statusFilter === 'all' ? 'active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            All
          </button>
          <button
            className={`btn btn-secondary btn-sm ${statusFilter === 'pending' ? 'active' : ''}`}
            onClick={() => setStatusFilter('pending')}
          >
            Pending
          </button>
          <button
            className={`btn btn-secondary btn-sm ${statusFilter === 'completed' ? 'active' : ''}`}
            onClick={() => setStatusFilter('completed')}
          >
            Completed
          </button>
          <button
            className={`btn btn-secondary btn-sm ${statusFilter === 'overdue' ? 'active' : ''}`}
            onClick={() => setStatusFilter('overdue')}
          >
            Overdue
          </button>

          <select
            className="form-select"
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            <option value="all">Priority: All</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            className="form-select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'deadline' | 'priority' | 'created')}
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.82rem' }}
          >
            <option value="deadline">Sort: Deadline</option>
            <option value="priority">Sort: Priority</option>
            <option value="created">Sort: Recently Added</option>
          </select>

          <button className="btn btn-primary btn-sm" onClick={onOpenNewTaskModal}>
            + Add Task
          </button>
          <button className="btn btn-outline btn-sm" onClick={onClearCompleted} title="Clear completed tasks">
            Clear Done
          </button>
        </div>
      </div>

      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">📋</div>
            <h3>No assignments found</h3>
            <p>
              {searchQuery
                ? 'Try clearing your search query or filters.'
                : 'All caught up! Add a new assignment to keep your study momentum strong.'}
            </p>
            <button className="btn btn-primary btn-sm" onClick={onOpenNewTaskModal}>
              + Add Assignment
            </button>
          </div>
        ) : (
          filteredTasks.map(task => {
            const overdue = !task.completed && isOverdue(task.dueDate);
            const dueToday = !task.completed && isDueToday(task.dueDate);

            let deadlineBadgeClass = 'badge-neutral';
            let deadlineText = formatDueDate(task.dueDate);

            if (overdue) {
              deadlineBadgeClass = 'badge-danger';
              deadlineText = `⚠️ Overdue (${deadlineText})`;
            } else if (dueToday) {
              deadlineBadgeClass = 'badge-warning';
              deadlineText = `⏳ Due Today (${deadlineText})`;
            }

            const priorityBadgeClass =
              task.priority === 'High'
                ? 'badge-danger'
                : task.priority === 'Medium'
                ? 'badge-warning'
                : 'badge-neutral';

            return (
              <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                <div
                  className="task-checkbox-custom"
                  onClick={() => onToggleTask(task.id)}
                  title="Toggle completion"
                >
                  {task.completed ? '✓' : ''}
                </div>

                <div className="task-content">
                  <div className="task-title">{task.title}</div>
                  <div className="task-meta">
                    <span className="badge badge-primary">{task.subject || 'General'}</span>
                    <span className={`badge ${priorityBadgeClass}`}>{task.priority} Priority</span>
                    <span className={`badge ${deadlineBadgeClass}`}>{deadlineText}</span>
                    {task.description && <span title={task.description}>📝 Details</span>}
                  </div>
                </div>

                <div className="task-actions">
                  <button
                    className="btn btn-outline btn-sm btn-icon"
                    onClick={() => onEditTask(task)}
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn-outline btn-sm btn-icon"
                    onClick={() => onDeleteTask(task.id)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
