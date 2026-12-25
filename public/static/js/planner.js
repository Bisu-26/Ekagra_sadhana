/**
 * EKAGRA SADHANA — Daily & Weekly Study Planner Module
 * Provides time-blocked study scheduling, day filtering, and planned vs completed tracking.
 */

class StudyPlanner {
  static init() {
    this.planner = window.StorageManager.getPlanner();
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDayIndex = new Date().getDay();
    // Default to today or Monday if Sunday
    this.selectedDay = days[currentDayIndex];

    this.bindEvents();
    this.render();
  }

  static bindEvents() {
    // Day tab clicks
    document.querySelectorAll('[data-planner-day]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('[data-planner-day]').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        this.selectedDay = e.target.dataset.plannerDay;
        this.render();
      });
    });

    // Form submit
    const form = document.getElementById('plannerForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleFormSubmit();
      });
    }
  }

  static openAddModal() {
    const subjects = window.StorageManager.getSubjects();
    const select = document.getElementById('planSubject');
    if (select) {
      select.innerHTML = '<option value="">Select subject...</option>' +
        subjects.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
    }

    document.getElementById('planDay').value = this.selectedDay;
    document.getElementById('planStartTime').value = '10:00';
    document.getElementById('planEndTime').value = '11:30';
    document.getElementById('planTopic').value = '';

    window.App.openModal('plannerModal');
  }

  static handleFormSubmit() {
    const day = document.getElementById('planDay').value;
    const startTime = document.getElementById('planStartTime').value;
    const endTime = document.getElementById('planEndTime').value;
    const subject = document.getElementById('planSubject').value.trim() || 'General Study';
    const topic = document.getElementById('planTopic').value.trim();

    if (!startTime || !endTime) {
      window.App.showToast('Please specify start and end times', 'warning');
      return;
    }

    if (!topic) {
      window.App.showToast('Please specify the topic or learning goal', 'warning');
      return;
    }

    const newBlock = {
      id: 'plan-' + Date.now(),
      day,
      startTime,
      endTime,
      subject,
      topic,
      completed: false
    };

    this.planner.push(newBlock);
    this.save();
    window.App.closeModal('plannerModal');
    this.render();
    window.App.showToast(`Added study block for ${day}`, 'success');
    window.App.refreshAllModules();
  }

  static toggleComplete(planId) {
    const item = this.planner.find(p => p.id === planId);
    if (!item) return;

    item.completed = !item.completed;
    if (item.completed) {
      window.SoundEffects.playClick();
      window.App.showToast('Study session checked off! 🎯', 'success');
    }

    this.save();
    this.render();
    window.App.refreshAllModules();
  }

  static deletePlan(planId) {
    if (!confirm('Remove this planned session?')) return;
    this.planner = this.planner.filter(p => p.id !== planId);
    this.save();
    this.render();
    window.App.showToast('Session removed', 'info');
    window.App.refreshAllModules();
  }

  static save() {
    window.StorageManager.savePlanner(this.planner);
  }

  static render() {
    const container = document.getElementById('plannerScheduleContainer');
    if (!container) return;

    // Highlight active day tab
    document.querySelectorAll('[data-planner-day]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.plannerDay === this.selectedDay);
    });

    const dayBlocks = this.planner.filter(p => p.day === this.selectedDay)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const totalCount = dayBlocks.length;
    const completedCount = dayBlocks.filter(b => b.completed).length;
    const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    const summaryElem = document.getElementById('plannerDaySummary');
    if (summaryElem) {
      summaryElem.innerHTML = totalCount === 0 
        ? `No study blocks scheduled for ${this.selectedDay}`
        : `<strong>${completedCount} of ${totalCount}</strong> sessions completed (${pct}%)`;
    }

    if (dayBlocks.length === 0) {
      container.innerHTML = `
        <div class="empty-state card" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">📅</div>
          <h3>No study blocks for ${this.selectedDay}</h3>
          <p>Organize your day with dedicated time blocks for key topics and assignments.</p>
          <button class="btn btn-primary btn-sm" onclick="StudyPlanner.openAddModal()">+ Add Time Block</button>
        </div>
      `;
      return;
    }

    container.innerHTML = dayBlocks.map(block => {
      return `
        <div class="schedule-card ${block.completed ? 'completed' : ''}">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <span class="schedule-time-badge">
              ⏰ ${block.startTime} – ${block.endTime}
            </span>
            <span class="badge ${block.completed ? 'badge-success' : 'badge-primary'}">
              ${block.completed ? 'Completed' : 'Planned'}
            </span>
          </div>
          <div>
            <div style="font-size: 0.82rem; font-weight: 700; color: var(--primary); margin-bottom: 2px;">
              ${escapeHTML(block.subject)}
            </div>
            <div style="font-size: 0.95rem; font-weight: 600; color: var(--text-primary);">
              ${escapeHTML(block.topic)}
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px; padding-top: 10px; border-top: 1px solid var(--border-subtle);">
            <button class="btn ${block.completed ? 'btn-secondary' : 'btn-success'} btn-sm" onclick="StudyPlanner.toggleComplete('${block.id}')">
              ${block.completed ? '↺ Mark Incomplete' : '✓ Mark Complete'}
            </button>
            <button class="btn btn-outline btn-sm btn-icon" onclick="StudyPlanner.deletePlan('${block.id}')" title="Delete">
              🗑️
            </button>
          </div>
        </div>
      `;
    }).join('');
  }
}

window.StudyPlanner = StudyPlanner;
