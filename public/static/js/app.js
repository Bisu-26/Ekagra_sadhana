/**
 * EKAGRA SADHANA — Master Application Controller
 * Handles routing, navigation, modals, toasts, theme toggling, and dashboard synchronization.
 */

class App {
  static init() {
    this.currentTab = 'dashboard';
    this.settings = window.StorageManager.getSettings();

    this.applyTheme(this.settings.theme || 'dark');
    this.initAudio();
    this.bindGlobalEvents();

    // Initialize all child modules
    window.TaskManager.init();
    window.AttendanceTracker.init();
    window.FocusTimer.init();
    window.StudyPlanner.init();
    window.PragatiAnalytics.init();

    if (window.AuthManager) {
      window.AuthManager.init();
    }

    this.renderDashboardOverview();
    this.initSettingsPanel();
    this.initQuotes();
  }

  static bindGlobalEvents() {
    // Navigation items (Sidebar + Mobile Bottom Nav)
    document.querySelectorAll('[data-nav-target]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const target = item.dataset.navTarget;
        this.switchTab(target);
      });
    });

    // Theme toggle button
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(nextTheme);
        this.settings.theme = nextTheme;
        window.StorageManager.saveSettings(this.settings);
        window.PragatiAnalytics.renderCharts(); // Re-render charts for theme colors
        this.showToast(`Switched to ${nextTheme} theme`, 'info');
      });
    }

    // Mobile sidebar toggle
    const menuBtn = document.getElementById('menuToggleBtn');
    const sidebar = document.getElementById('appSidebar');
    if (menuBtn && sidebar) {
      menuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
      });

      // Close sidebar when clicking outside on mobile
      document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
          sidebar.classList.remove('open');
        }
      });
    }

    // Modal backdrop click to close
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          this.closeModal(modal.id);
        }
      });
    });

    // Modal close buttons (X)
    document.querySelectorAll('.modal-close-btn, [data-modal-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const modal = btn.closest('.modal-backdrop');
        if (modal) this.closeModal(modal.id);
      });
    });

    // Keyboard ESC to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal-backdrop.show');
        if (openModal) this.closeModal(openModal.id);
      }
    });
  }

  static switchTab(tabId) {
    this.currentTab = tabId;

    // Update nav item classes
    document.querySelectorAll('[data-nav-target]').forEach(item => {
      item.classList.toggle('active', item.dataset.navTarget === tabId);
    });

    // Update tab pane visibility
    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.remove('active');
    });

    const targetPane = document.getElementById(`tab-${tabId}`);
    if (targetPane) {
      targetPane.classList.add('active');
    }

    // Update page title in header
    const titles = {
      dashboard: { title: 'Dashboard', sub: 'Your daily focus, academic priorities, and study metrics.' },
      tasks: { title: 'Assignments & Tasks', sub: 'Prioritize deadlines, track submissions, and stay ahead.' },
      attendance: { title: 'Attendance Tracker', sub: 'Smart calculator for target % and safe bunk margins.' },
      focus: { title: 'Ekagra Focus Timer', sub: 'Vedic-inspired Pomodoro technique for deep, flow-state learning.' },
      planner: { title: 'Study Planner', sub: 'Time-block your subjects and achieve weekly goals.' },
      analytics: { title: 'Pragati Analytics', sub: 'Continuous growth metrics, study hours, and consistency trends.' },
      settings: { title: 'Settings & Data', sub: 'Custom targets, theme preferences, and full data backups.' }
    };

    const header = titles[tabId] || titles.dashboard;
    document.getElementById('headerPageTitle').textContent = header.title;
    document.getElementById('headerPageSubtitle').textContent = header.sub;

    // Close mobile sidebar if open
    const sidebar = document.getElementById('appSidebar');
    if (sidebar) sidebar.classList.remove('open');

    // Trigger tab-specific refreshes
    if (tabId === 'dashboard') {
      this.renderDashboardOverview();
    } else if (tabId === 'analytics') {
      window.PragatiAnalytics.init();
    } else if (tabId === 'tasks') {
      window.TaskManager.render();
    } else if (tabId === 'attendance') {
      window.AttendanceTracker.render();
    } else if (tabId === 'focus') {
      window.FocusTimer.populateSubjectPicker();
      window.FocusTimer.renderSessionLog();
    } else if (tabId === 'planner') {
      window.StudyPlanner.render();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  static applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
      themeBtn.title = `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`;
    }
  }

  static initAudio() {
    window.SoundEffects.init();
  }

  static openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('show');
      document.body.style.overflow = 'hidden';
    }
  }

  static closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    }
  }

  static showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: '💡'
    };

    toast.innerHTML = `
      <span>${icons[type] || '📌'}</span>
      <div style="flex: 1; word-break: break-word;">${escapeHTML(message)}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  static renderDashboardOverview() {
    const tasks = window.StorageManager.getTasks();
    const subjects = window.StorageManager.getSubjects();

    // 1. Render Urgent Deadlines List on Dashboard
    const urgentTasksContainer = document.getElementById('dashUrgentTasksList');
    if (urgentTasksContainer) {
      const pendingTasks = tasks.filter(t => !t.completed).sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }).slice(0, 4);

      if (pendingTasks.length === 0) {
        urgentTasksContainer.innerHTML = `
          <div style="text-align: center; color: var(--text-muted); padding: 24px;">
            🎉 All assignments completed! Ready for new challenges.
          </div>
        `;
      } else {
        urgentTasksContainer.innerHTML = pendingTasks.map(t => {
          const overdue = window.TaskManager.isOverdue(t.dueDate);
          const dueToday = window.TaskManager.isDueToday(t.dueDate);
          const dateStr = window.TaskManager.formatDueDate(t.dueDate);

          return `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: var(--bg-tertiary); border-radius: var(--radius-md); border-left: 3px solid ${overdue ? 'var(--danger)' : (dueToday ? 'var(--warning)' : 'var(--primary)')};">
              <div style="min-width: 0; flex: 1;">
                <div style="font-weight: 600; font-size: 0.92rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${escapeHTML(t.title)}
                </div>
                <div style="font-size: 0.76rem; color: var(--text-muted); display: flex; gap: 8px; margin-top: 2px;">
                  <span>${escapeHTML(t.subject)}</span>
                  <span>•</span>
                  <span style="color: ${overdue ? 'var(--danger)' : (dueToday ? 'var(--warning)' : 'inherit')}; font-weight: ${overdue || dueToday ? '700' : 'normal'};">
                    ${dateStr}
                  </span>
                </div>
              </div>
              <button class="btn btn-primary btn-sm" onclick="TaskManager.toggleComplete('${t.id}')" style="margin-left: 12px; padding: 4px 10px; font-size: 0.78rem;">
                ✓ Done
              </button>
            </div>
          `;
        }).join('');
      }
    }

    // 2. Render Attendance Summary Alerts on Dashboard
    const attSummaryContainer = document.getElementById('dashAttendanceSummary');
    if (attSummaryContainer) {
      if (subjects.length === 0) {
        attSummaryContainer.innerHTML = `<div style="color: var(--text-muted); padding: 12px;">No subjects recorded yet.</div>`;
      } else {
        const lowAttendance = subjects.filter(s => {
          const pct = s.totalClasses === 0 ? 100 : (s.attendedClasses / s.totalClasses) * 100;
          return pct < (s.target || 75);
        });

        if (lowAttendance.length > 0) {
          attSummaryContainer.innerHTML = `
            <div style="background: var(--danger-light); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: var(--radius-md); padding: 14px; margin-bottom: 12px;">
              <strong style="color: var(--danger); font-size: 0.86rem; display: block; margin-bottom: 4px;">
                ⚠️ Attendance Alert: ${lowAttendance.length} Subject(s) Below Target
              </strong>
              <div style="font-size: 0.8rem; color: var(--text-primary);">
                ${lowAttendance.map(s => {
                  const m = window.AttendanceTracker.calculateMetrics(s.totalClasses, s.attendedClasses, s.target || 75);
                  return `<div>• <strong>${escapeHTML(s.name)}</strong>: ${m.percentage}% (Needs ${m.consecutiveNeeded} classes)</div>`;
                }).join('')}
              </div>
            </div>
          `;
        } else {
          attSummaryContainer.innerHTML = `
            <div style="background: var(--success-light); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: var(--radius-md); padding: 14px; margin-bottom: 12px;">
              <strong style="color: var(--success); font-size: 0.86rem; display: block; margin-bottom: 2px;">
                🛡️ All Subjects Above Target!
              </strong>
              <div style="font-size: 0.8rem; color: var(--text-secondary);">
                Your attendance across all recorded courses meets your criteria.
              </div>
            </div>
          `;
        }
      }
    }

    // Refresh Pragati stats cards
    window.PragatiAnalytics.renderMetrics();
  }

  static refreshAllModules() {
    this.renderDashboardOverview();
    window.TaskManager.render();
    window.AttendanceTracker.render();
    window.FocusTimer.populateSubjectPicker();
    window.FocusTimer.renderSessionLog();
    window.StudyPlanner.render();
    window.PragatiAnalytics.renderMetrics();
    window.PragatiAnalytics.renderCharts();
  }

  static initSettingsPanel() {
    const s = this.settings;
    const targetInput = document.getElementById('settingsAttendanceTarget');
    if (targetInput) targetInput.value = s.defaultAttendanceTarget || 75;

    const focusInput = document.getElementById('settingsFocusDuration');
    if (focusInput) focusInput.value = s.timerFocusDuration || 25;

    const shortInput = document.getElementById('settingsShortBreakDuration');
    if (shortInput) shortInput.value = s.timerShortBreakDuration || 5;

    const longInput = document.getElementById('settingsLongBreakDuration');
    if (longInput) longInput.value = s.timerLongBreakDuration || 15;

    const soundToggle = document.getElementById('settingsSoundEnabled');
    if (soundToggle) soundToggle.checked = s.soundEnabled !== false;

    // Save settings button
    const saveBtn = document.getElementById('saveSettingsBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this.settings.defaultAttendanceTarget = parseInt(targetInput.value, 10) || 75;
        this.settings.timerFocusDuration = parseInt(focusInput.value, 10) || 25;
        this.settings.timerShortBreakDuration = parseInt(shortInput.value, 10) || 5;
        this.settings.timerLongBreakDuration = parseInt(longInput.value, 10) || 15;
        this.settings.soundEnabled = soundToggle.checked;

        window.StorageManager.saveSettings(this.settings);
        window.FocusTimer.switchMode(window.FocusTimer.currentMode);
        this.showToast('Preferences saved successfully!', 'success');
      });
    }

    // Export Data Button
    const exportBtn = document.getElementById('exportDataBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const jsonStr = window.StorageManager.exportAllData();
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ekagra-sadhana-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('Data exported successfully! 📦', 'success');
      });
    }

    // Import Data Handler
    const importInput = document.getElementById('importFileInput');
    if (importInput) {
      importInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          const res = window.StorageManager.importData(event.target.result);
          if (res.success) {
            this.showToast('Data imported and restored successfully!', 'success');
            setTimeout(() => window.location.reload(), 1000);
          } else {
            this.showToast(`Import error: ${res.error}`, 'error');
          }
        };
        reader.readAsText(file);
      });
    }

    // Reset to Demo Data
    const demoBtn = document.getElementById('resetDemoDataBtn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        if (confirm('Load demo student data? This will overwrite your current dataset with sample subjects, tasks, and focus history.')) {
          window.StorageManager.resetToDemoData();
          this.showToast('Loaded sample student data!', 'success');
          setTimeout(() => window.location.reload(), 600);
        }
      });
    }

    // Clear All Data
    const clearBtn = document.getElementById('clearAllDataBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (confirm('⚠️ WARNING: This will permanently wipe all local tasks, attendance logs, and study records. Are you sure?')) {
          window.StorageManager.clearAllData();
          this.showToast('All local data cleared.', 'info');
          setTimeout(() => window.location.reload(), 600);
        }
      });
    }
  }

  static initQuotes() {
    const quotes = [
      { text: "Ekagrata (One-pointed focus) transforms ordinary effort into extraordinary mastery.", author: "Vedic Wisdom" },
      { text: "Small disciplines repeated with consistency every day lead to great achievements.", author: "John C. Maxwell" },
      { text: "Your future is created by what you study today, not tomorrow.", author: "Robert Kiyosaki" },
      { text: "Concentrate all your thoughts upon the work at hand. The sun's rays do not burn until brought to a focus.", author: "Alexander Graham Bell" },
      { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" }
    ];

    const quoteTextElem = document.getElementById('dailyQuoteText');
    const quoteAuthorElem = document.getElementById('dailyQuoteAuthor');

    if (quoteTextElem && quoteAuthorElem) {
      const q = quotes[Math.floor(Math.random() * quotes.length)];
      quoteTextElem.textContent = `"${q.text}"`;
      quoteAuthorElem.textContent = `— ${q.author}`;
    }
  }
}

window.App = App;

// Bootstrap on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
