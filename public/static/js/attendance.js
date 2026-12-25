/**
 * EKAGRA SADHANA — Attendance Tracker & Smart Target Calculator
 * Calculates percentage, consecutive classes needed to reach target, and safe bunk margins.
 */

class AttendanceTracker {
  static init() {
    this.subjects = window.StorageManager.getSubjects();
    this.historyStack = []; // For undo functionality
    this.editingSubjectId = null;

    this.bindEvents();
    this.render();
  }

  static bindEvents() {
    const form = document.getElementById('subjectForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleFormSubmit();
      });
    }
  }

  static openAddModal() {
    this.editingSubjectId = null;
    const settings = window.StorageManager.getSettings();
    document.getElementById('subjectModalTitle').textContent = 'Add New Subject';
    document.getElementById('subjectForm').reset();
    document.getElementById('subjectTarget').value = settings.defaultAttendanceTarget || 75;
    window.App.openModal('subjectModal');
  }

  static openEditModal(subjectId) {
    const sub = this.subjects.find(s => s.id === subjectId);
    if (!sub) return;

    this.editingSubjectId = subjectId;
    document.getElementById('subjectModalTitle').textContent = 'Edit Subject Attendance';
    document.getElementById('subjectName').value = sub.name;
    document.getElementById('subjectCode').value = sub.code || '';
    document.getElementById('subjectTotal').value = sub.totalClasses;
    document.getElementById('subjectAttended').value = sub.attendedClasses;
    document.getElementById('subjectTarget').value = sub.target || 75;

    window.App.openModal('subjectModal');
  }

  static handleFormSubmit() {
    const name = document.getElementById('subjectName').value.trim();
    const code = document.getElementById('subjectCode').value.trim().toUpperCase();
    const total = parseInt(document.getElementById('subjectTotal').value, 10) || 0;
    const attended = parseInt(document.getElementById('subjectAttended').value, 10) || 0;
    const target = parseInt(document.getElementById('subjectTarget').value, 10) || 75;

    if (!name) {
      window.App.showToast('Please enter subject name', 'warning');
      return;
    }

    if (attended > total) {
      window.App.showToast('Attended classes cannot exceed total classes', 'warning');
      return;
    }

    if (this.editingSubjectId) {
      const idx = this.subjects.findIndex(s => s.id === this.editingSubjectId);
      if (idx !== -1) {
        this.subjects[idx] = {
          ...this.subjects[idx],
          name,
          code,
          totalClasses: total,
          attendedClasses: attended,
          target
        };
        window.App.showToast(`Updated ${name}`, 'success');
      }
    } else {
      const newSubject = {
        id: 'sub-' + Date.now(),
        name,
        code,
        totalClasses: total,
        attendedClasses: attended,
        target
      };
      this.subjects.push(newSubject);
      window.App.showToast(`Added subject ${name}`, 'success');
    }

    this.save();
    window.App.closeModal('subjectModal');
    this.render();
    window.App.refreshAllModules();
  }

  static markPresent(subjectId) {
    const sub = this.subjects.find(s => s.id === subjectId);
    if (!sub) return;

    this.historyStack.push({
      action: 'present',
      subjectId,
      prevTotal: sub.totalClasses,
      prevAttended: sub.attendedClasses
    });

    sub.totalClasses += 1;
    sub.attendedClasses += 1;

    window.SoundEffects.playClick();
    this.save();
    this.render();
    window.App.refreshAllModules();
    window.App.showToast(`+1 Present recorded for ${sub.name}`, 'success');
  }

  static markAbsent(subjectId) {
    const sub = this.subjects.find(s => s.id === subjectId);
    if (!sub) return;

    this.historyStack.push({
      action: 'absent',
      subjectId,
      prevTotal: sub.totalClasses,
      prevAttended: sub.attendedClasses
    });

    sub.totalClasses += 1;

    window.SoundEffects.playClick();
    this.save();
    this.render();
    window.App.refreshAllModules();
    window.App.showToast(`+1 Absent recorded for ${sub.name}`, 'warning');
  }

  static undoLast(subjectId) {
    const lastActionIndex = [...this.historyStack].reverse().findIndex(h => h.subjectId === subjectId);
    if (lastActionIndex === -1) {
      window.App.showToast('No recent attendance record to undo for this subject', 'info');
      return;
    }

    const actualIndex = this.historyStack.length - 1 - lastActionIndex;
    const item = this.historyStack.splice(actualIndex, 1)[0];
    const sub = this.subjects.find(s => s.id === subjectId);
    if (sub) {
      sub.totalClasses = item.prevTotal;
      sub.attendedClasses = item.prevAttended;
      this.save();
      this.render();
      window.App.refreshAllModules();
      window.App.showToast(`Attendance change undone for ${sub.name}`, 'info');
    }
  }

  static deleteSubject(subjectId) {
    const sub = this.subjects.find(s => s.id === subjectId);
    if (!sub) return;
    if (!confirm(`Are you sure you want to remove "${sub.name}" from your attendance tracker?`)) return;

    this.subjects = this.subjects.filter(s => s.id !== subjectId);
    this.save();
    this.render();
    window.App.showToast(`Removed ${sub.name}`, 'info');
    window.App.refreshAllModules();
  }

  static calculateMetrics(total, attended, targetPct) {
    const percentage = total === 0 ? 100 : (attended / total) * 100;
    const target = targetPct / 100;

    let status = 'safe';
    let statusText = '';
    let consecutiveNeeded = 0;
    let safeBunkClasses = 0;

    if (percentage < targetPct) {
      status = 'danger';
      // Formula for classes needed:
      // (attended + X) / (total + X) >= target
      // attended + X >= target*total + target*X
      // X*(1 - target) >= target*total - attended
      // X = ceil((target*total - attended) / (1 - target))
      consecutiveNeeded = Math.ceil((target * total - attended) / (1 - target));
      statusText = `⚠️ Needs <strong>${consecutiveNeeded}</strong> consecutive class${consecutiveNeeded === 1 ? '' : 'es'} to reach ${targetPct}% target`;
    } else {
      status = percentage === targetPct ? 'warning' : 'safe';
      // Formula for safe bunks:
      // attended / (total + Y) >= target
      // attended >= target*total + target*Y
      // target*Y <= attended - target*total
      // Y = floor((attended - target*total) / target)
      safeBunkClasses = Math.max(0, Math.floor((attended - target * total) / target));
      if (safeBunkClasses === 0) {
        statusText = `🎯 Exact target (${targetPct}%). Do not miss the next class!`;
      } else {
        statusText = `🛡️ Can safely miss <strong>${safeBunkClasses}</strong> class${safeBunkClasses === 1 ? '' : 'es'} while maintaining ≥ ${targetPct}%`;
      }
    }

    return {
      percentage: Number(percentage.toFixed(1)),
      status,
      statusText,
      consecutiveNeeded,
      safeBunkClasses
    };
  }

  static save() {
    window.StorageManager.saveSubjects(this.subjects);
  }

  static render() {
    const container = document.getElementById('attendanceGridContainer');
    if (!container) return;

    if (this.subjects.length === 0) {
      container.innerHTML = `
        <div class="empty-state card" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">🎓</div>
          <h3>No subjects added</h3>
          <p>Track your attendance and calculate how many classes you can afford to miss or need to attend.</p>
          <button class="btn btn-primary btn-sm" onclick="AttendanceTracker.openAddModal()">+ Add First Subject</button>
        </div>
      `;
      return;
    }

    container.innerHTML = this.subjects.map(sub => {
      const metrics = this.calculateMetrics(sub.totalClasses, sub.attendedClasses, sub.target || 75);
      const pctColorClass = metrics.percentage >= sub.target ? 'pct-safe' : (metrics.percentage >= (sub.target - 5) ? 'pct-warning' : 'pct-danger');
      const progressFillColor = metrics.percentage >= sub.target ? 'var(--success)' : (metrics.percentage >= (sub.target - 5) ? 'var(--warning)' : 'var(--danger)');

      return `
        <div class="card attendance-card" data-id="${sub.id}">
          <div>
            <div class="attendance-header-row">
              <div>
                ${sub.code ? `<span class="subject-code-pill">${escapeHTML(sub.code)}</span>` : ''}
                <h4 style="font-size: 1.05rem; font-weight: 700;">${escapeHTML(sub.name)}</h4>
                <div style="font-size: 0.8rem; color: var(--text-muted); margin-top: 2px;">Target: ${sub.target}%</div>
              </div>
              <div class="attendance-pct-display">
                <div class="pct-number ${pctColorClass}">${metrics.percentage}%</div>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${sub.attendedClasses}/${sub.totalClasses} held</div>
              </div>
            </div>

            <!-- Progress Bar -->
            <div class="attendance-progress-track">
              <div class="attendance-progress-fill" style="width: ${Math.min(100, metrics.percentage)}%; background-color: ${progressFillColor};"></div>
            </div>

            <!-- Predictive Calculator Banner -->
            <div class="attendance-calc-banner">
              <div>${metrics.statusText}</div>
            </div>
          </div>

          <!-- Controls -->
          <div>
            <div class="attendance-btn-group" style="margin-bottom: 10px;">
              <button class="btn btn-success btn-sm" onclick="AttendanceTracker.markPresent('${sub.id}')">
                ✓ Present (+1)
              </button>
              <button class="btn btn-danger btn-sm" onclick="AttendanceTracker.markAbsent('${sub.id}')">
                ✗ Absent (+1)
              </button>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; border-top: 1px solid var(--border-subtle);">
              <button class="btn btn-outline btn-sm" onclick="AttendanceTracker.undoLast('${sub.id}')" title="Undo last click" style="padding: 4px 8px; font-size: 0.75rem;">
                ↩ Undo
              </button>
              <div style="display: flex; gap: 6px;">
                <button class="btn btn-outline btn-sm btn-icon" onclick="AttendanceTracker.openEditModal('${sub.id}')" title="Edit">✏️</button>
                <button class="btn btn-outline btn-sm btn-icon" onclick="AttendanceTracker.deleteSubject('${sub.id}')" title="Delete">🗑️</button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }
}

window.AttendanceTracker = AttendanceTracker;
