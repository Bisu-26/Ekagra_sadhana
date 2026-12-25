/**
 * EKAGRA SADHANA — Assignment & Task Manager Module
 * Handles task CRUD, filtering, prioritization, deadline sorting, and overdue detection.
 */

class TaskManager {
  static init() {
    this.tasks = window.StorageManager.getTasks();
    this.currentFilter = 'all';
    this.currentPriority = 'all';
    this.currentSubject = 'all';
    this.searchQuery = '';
    this.sortBy = 'deadline';
    this.editingTaskId = null;

    this.bindEvents();
    this.render();
  }

  static bindEvents() {
    // Search input
    const searchInput = document.getElementById('taskSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.render();
      });
    }

    // Filter status buttons
    document.querySelectorAll('[data-task-filter]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('[data-task-filter]').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.currentFilter = e.target.dataset.taskFilter;
        this.render();
      });
    });

    // Priority filter dropdown
    const prioritySelect = document.getElementById('taskPriorityFilter');
    if (prioritySelect) {
      prioritySelect.addEventListener('change', (e) => {
        this.currentPriority = e.target.value;
        this.render();
      });
    }

    // Sort dropdown
    const sortSelect = document.getElementById('taskSortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.sortBy = e.target.value;
        this.render();
      });
    }

    // Add Task Form submission
    const form = document.getElementById('taskForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleFormSubmit();
      });
    }

    // Clear completed button
    const clearBtn = document.getElementById('clearCompletedTasksBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.clearCompleted();
      });
    }
  }

  static populateSubjectDropdowns() {
    const subjects = window.StorageManager.getSubjects();
    const dropdown = document.getElementById('taskSubject');
    if (dropdown) {
      dropdown.innerHTML = '<option value="">Select or type a subject...</option>' +
        subjects.map(s => `<option value="${s.name}">${s.name} (${s.code || ''})</option>`).join('');
    }
  }

  static openAddModal() {
    this.editingTaskId = null;
    this.populateSubjectDropdowns();
    document.getElementById('taskModalTitle').textContent = 'Add New Assignment / Task';
    document.getElementById('taskForm').reset();
    
    // Set default due date to tomorrow evening
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(20, 0, 0, 0);
    const dateInput = document.getElementById('taskDueDate');
    if (dateInput) {
      dateInput.value = tomorrow.toISOString().slice(0, 16);
    }

    window.App.openModal('taskModal');
  }

  static openEditModal(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    this.editingTaskId = taskId;
    this.populateSubjectDropdowns();
    document.getElementById('taskModalTitle').textContent = 'Edit Assignment';
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskSubject').value = task.subject;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskDescription').value = task.description || '';
    
    if (task.dueDate) {
      const d = new Date(task.dueDate);
      const tzOffset = d.getTimezoneOffset() * 60000;
      const localISOTime = (new Date(d.getTime() - tzOffset)).toISOString().slice(0, 16);
      document.getElementById('taskDueDate').value = localISOTime;
    }

    window.App.openModal('taskModal');
  }

  static handleFormSubmit() {
    const title = document.getElementById('taskTitle').value.trim();
    const subject = document.getElementById('taskSubject').value.trim() || 'General';
    const dueDate = document.getElementById('taskDueDate').value;
    const priority = document.getElementById('taskPriority').value;
    const description = document.getElementById('taskDescription').value.trim();

    if (!title) {
      window.App.showToast('Please enter a task title', 'warning');
      return;
    }

    if (this.editingTaskId) {
      // Edit existing
      const taskIndex = this.tasks.findIndex(t => t.id === this.editingTaskId);
      if (taskIndex !== -1) {
        this.tasks[taskIndex] = {
          ...this.tasks[taskIndex],
          title,
          subject,
          dueDate: dueDate ? new Date(dueDate).toISOString() : null,
          priority,
          description,
          updatedAt: new Date().toISOString()
        };
        window.App.showToast('Assignment updated successfully', 'success');
      }
    } else {
      // Create new
      const newTask = {
        id: 'task-' + Date.now(),
        title,
        subject,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        priority,
        description,
        completed: false,
        createdAt: new Date().toISOString()
      };
      this.tasks.unshift(newTask);
      window.App.showToast('Assignment added to queue', 'success');
    }

    this.save();
    window.App.closeModal('taskModal');
    this.render();
    window.App.refreshAllModules();
  }

  static toggleComplete(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (!task) return;

    task.completed = !task.completed;
    if (task.completed) {
      task.completedAt = new Date().toISOString();
      window.SoundEffects.playBell('break-complete');
      window.App.showToast(`Completed: "${task.title}" 🎉`, 'success');
    } else {
      task.completedAt = null;
      window.SoundEffects.playClick();
    }

    this.save();
    this.render();
    window.App.refreshAllModules();
  }

  static deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    this.tasks = this.tasks.filter(t => t.id !== taskId);
    this.save();
    this.render();
    window.App.showToast('Task removed', 'info');
    window.App.refreshAllModules();
  }

  static clearCompleted() {
    const completedCount = this.tasks.filter(t => t.completed).length;
    if (completedCount === 0) {
      window.App.showToast('No completed tasks to clear', 'info');
      return;
    }
    if (!confirm(`Delete ${completedCount} completed task(s)?`)) return;

    this.tasks = this.tasks.filter(t => !t.completed);
    this.save();
    this.render();
    window.App.showToast(`Cleared ${completedCount} completed task(s)`, 'success');
    window.App.refreshAllModules();
  }

  static save() {
    window.StorageManager.saveTasks(this.tasks);
  }

  static isOverdue(dueDate) {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  }

  static isDueToday(dueDate) {
    if (!dueDate) return false;
    const due = new Date(dueDate);
    const today = new Date();
    return due.toDateString() === today.toDateString();
  }

  static formatDueDate(dateString) {
    if (!dateString) return 'No deadline';
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (isToday) {
      return `Today at ${timeStr}`;
    }

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (date.toDateString() === tomorrow.toDateString()) {
      return `Tomorrow at ${timeStr}`;
    }

    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${timeStr}`;
  }

  static getFilteredTasks() {
    return this.tasks.filter(task => {
      // Search text filter
      if (this.searchQuery) {
        const titleMatch = task.title.toLowerCase().includes(this.searchQuery);
        const subjectMatch = (task.subject || '').toLowerCase().includes(this.searchQuery);
        const descMatch = (task.description || '').toLowerCase().includes(this.searchQuery);
        if (!titleMatch && !subjectMatch && !descMatch) return false;
      }

      // Priority filter
      if (this.currentPriority !== 'all' && task.priority !== this.currentPriority) {
        return false;
      }

      // Status filter
      if (this.currentFilter === 'pending' && task.completed) return false;
      if (this.currentFilter === 'completed' && !task.completed) return false;
      if (this.currentFilter === 'overdue') {
        return !task.completed && this.isOverdue(task.dueDate);
      }

      return true;
    }).sort((a, b) => {
      if (this.sortBy === 'deadline') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (this.sortBy === 'priority') {
        const order = { High: 1, Medium: 2, Low: 3 };
        return (order[a.priority] || 4) - (order[b.priority] || 4);
      }
      if (this.sortBy === 'created') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return 0;
    });
  }

  static render() {
    const container = document.getElementById('taskListContainer');
    if (!container) return;

    const filtered = this.getFilteredTasks();

    // Update tab badge count
    const pendingCount = this.tasks.filter(t => !t.completed).length;
    const taskNavBadge = document.getElementById('tasksNavBadge');
    if (taskNavBadge) {
      taskNavBadge.textContent = pendingCount;
      taskNavBadge.style.display = pendingCount > 0 ? 'inline-block' : 'none';
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state card">
          <div class="empty-state-icon">📋</div>
          <h3>No assignments found</h3>
          <p>${this.searchQuery ? 'Try clearing your search query or filters.' : 'All caught up! Add a new assignment to keep your study momentum strong.'}</p>
          <button class="btn btn-primary btn-sm" onclick="TaskManager.openAddModal()">+ Add Assignment</button>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(task => {
      const overdue = !task.completed && this.isOverdue(task.dueDate);
      const dueToday = !task.completed && this.isDueToday(task.dueDate);

      let deadlineBadgeClass = 'badge-neutral';
      let deadlineText = this.formatDueDate(task.dueDate);
      if (overdue) {
        deadlineBadgeClass = 'badge-danger';
        deadlineText = `⚠️ Overdue (${deadlineText})`;
      } else if (dueToday) {
        deadlineBadgeClass = 'badge-warning';
        deadlineText = `⏳ Due Today (${deadlineText})`;
      }

      const priorityBadgeClass = task.priority === 'High' ? 'badge-danger' : (task.priority === 'Medium' ? 'badge-warning' : 'badge-neutral');

      return `
        <div class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
          <div class="task-checkbox-custom" onclick="TaskManager.toggleComplete('${task.id}')" title="Toggle completion">
            ${task.completed ? '✓' : ''}
          </div>
          <div class="task-content">
            <div class="task-title">${escapeHTML(task.title)}</div>
            <div class="task-meta">
              <span class="badge badge-primary">${escapeHTML(task.subject || 'General')}</span>
              <span class="badge ${priorityBadgeClass}">${task.priority} Priority</span>
              <span class="badge ${deadlineBadgeClass}">${deadlineText}</span>
              ${task.description ? `<span title="${escapeHTML(task.description)}">📝 Details</span>` : ''}
            </div>
          </div>
          <div class="task-actions">
            <button class="btn btn-outline btn-sm btn-icon" onclick="TaskManager.openEditModal('${task.id}')" title="Edit">✏️</button>
            <button class="btn btn-outline btn-sm btn-icon" onclick="TaskManager.deleteTask('${task.id}')" title="Delete">🗑️</button>
          </div>
        </div>
      `;
    }).join('');
  }
}

function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

window.TaskManager = TaskManager;
window.escapeHTML = escapeHTML;
