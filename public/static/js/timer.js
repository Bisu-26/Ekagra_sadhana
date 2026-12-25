/**
 * EKAGRA SADHANA — Focus Timer Module (Pomodoro Engine) & Sacred Om Sound Integration
 * Manages interval countdown, circular SVG animation, session logging, and 136.1 Hz Om resonance.
 */

class FocusTimer {
  static init() {
    this.settings = window.StorageManager.getSettings();
    this.currentMode = 'focus'; // 'focus' | 'shortBreak' | 'longBreak'
    this.isRunning = false;
    this.timerInterval = null;
    this.selectedSubject = '';
    this.autoSyncOm = true;

    // Calculate total seconds based on mode
    this.totalSeconds = this.getDurationForMode(this.currentMode) * 60;
    this.remainingSeconds = this.totalSeconds;

    // SVG Circle parameters (r=130, circumference = 2 * PI * 130 ~ 816.8)
    this.circumference = 2 * Math.PI * 130;

    this.bindEvents();
    this.bindOmControls();
    this.populateSubjectPicker();
    this.updateDisplay();
    this.renderSessionLog();
  }

  static getDurationForMode(mode) {
    const s = window.StorageManager.getSettings();
    if (mode === 'shortBreak') return s.timerShortBreakDuration || 5;
    if (mode === 'longBreak') return s.timerLongBreakDuration || 15;
    return s.timerFocusDuration || 25;
  }

  static bindEvents() {
    // Mode buttons
    document.querySelectorAll('[data-timer-mode]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const mode = e.target.dataset.timerMode;
        this.switchMode(mode);
      });
    });

    // Control buttons
    const playPauseBtn = document.getElementById('timerPlayPauseBtn');
    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => {
        this.togglePlayPause();
      });
    }

    const resetBtn = document.getElementById('timerResetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.reset();
      });
    }

    const skipBtn = document.getElementById('timerSkipBtn');
    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        this.skip();
      });
    }

    // Subject Selector
    const subjectSelect = document.getElementById('timerSubjectSelect');
    if (subjectSelect) {
      subjectSelect.addEventListener('change', (e) => {
        this.selectedSubject = e.target.value;
      });
    }
  }

  static bindOmControls() {
    const omToggleBtn = document.getElementById('omSoundToggleBtn');
    const omModeSelect = document.getElementById('omSoundModeSelect');
    const omVolumeSlider = document.getElementById('omSoundVolumeSlider');
    const omVolumeVal = document.getElementById('omSoundVolumeVal');
    const omSyncCheck = document.getElementById('omSoundAutoSyncCheckbox');
    const omWaveContainer = document.getElementById('omWaveVisualizer');
    const omStatusPill = document.getElementById('omStatusPill');

    if (omToggleBtn) {
      omToggleBtn.addEventListener('click', () => {
        if (!window.SoundEffects || !window.SoundEffects.omEngine) return;
        const mode = omModeSelect ? omModeSelect.value : 'drone';
        window.SoundEffects.omEngine.toggle(mode);
      });
    }

    if (omModeSelect) {
      omModeSelect.addEventListener('change', (e) => {
        if (window.SoundEffects && window.SoundEffects.omEngine) {
          window.SoundEffects.omEngine.setMode(e.target.value);
        }
      });
    }

    if (omVolumeSlider) {
      omVolumeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (omVolumeVal) omVolumeVal.textContent = Math.round(val * 100) + '%';
        if (window.SoundEffects && window.SoundEffects.omEngine) {
          window.SoundEffects.omEngine.setVolume(val);
        }
      });
    }

    if (omSyncCheck) {
      omSyncCheck.addEventListener('change', (e) => {
        this.autoSyncOm = e.target.checked;
      });
    }

    // Listen to Om Sound Engine state transitions
    window.addEventListener('omsound-state-change', (e) => {
      const { isPlaying, mode } = e.detail;
      
      if (omToggleBtn) {
        if (isPlaying) {
          omToggleBtn.innerHTML = `<span>⏸️</span> <span>Stop Om Sound</span>`;
          omToggleBtn.classList.add('playing');
        } else {
          omToggleBtn.innerHTML = `<span>ॐ</span> <span>Start Om Sound</span>`;
          omToggleBtn.classList.remove('playing');
        }
      }

      if (omWaveContainer) {
        if (isPlaying) {
          omWaveContainer.classList.add('active');
        } else {
          omWaveContainer.classList.remove('active');
        }
      }

      if (omStatusPill) {
        if (isPlaying) {
          const modeLabels = {
            drone: '136.1 Hz Cosmic Om Drone Active',
            pulse: 'A-U-M Meditative Breathing Swells',
            bowl: 'Tibetan Singing Bowl Harmonics'
          };
          omStatusPill.textContent = `● ${modeLabels[mode] || 'Om Resonance Active'}`;
          omStatusPill.classList.add('active');
        } else {
          omStatusPill.textContent = '○ Ready to resonate';
          omStatusPill.classList.remove('active');
        }
      }
    });
  }

  static populateSubjectPicker() {
    const subjects = window.StorageManager.getSubjects();
    const select = document.getElementById('timerSubjectSelect');
    if (select) {
      const currentVal = select.value;
      select.innerHTML = '<option value="">🎯 General Focus / Self Study</option>' +
        subjects.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
      if (currentVal) select.value = currentVal;
    }
  }

  static switchMode(mode) {
    if (this.isRunning) {
      if (!confirm('A focus session is running. Do you want to switch modes and reset the timer?')) {
        return;
      }
      this.pause();
    }

    this.currentMode = mode;
    this.totalSeconds = this.getDurationForMode(mode) * 60;
    this.remainingSeconds = this.totalSeconds;

    // Update active tab buttons
    document.querySelectorAll('[data-timer-mode]').forEach(b => {
      b.classList.toggle('active', b.dataset.timerMode === mode);
    });

    // Update progress circle color
    const circle = document.getElementById('timerProgressCircle');
    if (circle) {
      if (mode === 'focus') circle.style.stroke = 'var(--primary)';
      else if (mode === 'shortBreak') circle.style.stroke = 'var(--success)';
      else circle.style.stroke = 'var(--accent-sadhana)';
    }

    const label = document.getElementById('timerModeLabel');
    if (label) {
      label.textContent = mode === 'focus' ? 'Focus Session' : (mode === 'shortBreak' ? 'Short Break' : 'Restorative Long Break');
    }

    // Stop Om sound if entering break mode and autoSync is true
    if (mode !== 'focus' && this.autoSyncOm && window.SoundEffects && window.SoundEffects.omEngine && window.SoundEffects.omEngine.isPlaying) {
      window.SoundEffects.omEngine.stop();
    }

    this.updateDisplay();
  }

  static togglePlayPause() {
    if (this.isRunning) {
      this.pause();
    } else {
      this.start();
    }
  }

  static start() {
    if (this.isRunning) return;
    this.isRunning = true;
    window.SoundEffects.playClick();

    const btn = document.getElementById('timerPlayPauseBtn');
    if (btn) btn.innerHTML = '⏸️';

    // Auto-start Om sound in Focus mode if auto-sync is enabled
    if (this.currentMode === 'focus' && this.autoSyncOm && window.SoundEffects && window.SoundEffects.omEngine) {
      if (!window.SoundEffects.omEngine.isPlaying) {
        const modeSelect = document.getElementById('omSoundModeSelect');
        const mode = modeSelect ? modeSelect.value : 'drone';
        window.SoundEffects.omEngine.start(mode);
      }
    }

    this.timerInterval = setInterval(() => {
      this.tick();
    }, 1000);
  }

  static pause() {
    if (!this.isRunning) return;
    this.isRunning = false;
    clearInterval(this.timerInterval);

    const btn = document.getElementById('timerPlayPauseBtn');
    if (btn) btn.innerHTML = '▶️';

    // Optionally pause Om sound if auto-synced
    if (this.autoSyncOm && window.SoundEffects && window.SoundEffects.omEngine && window.SoundEffects.omEngine.isPlaying) {
      window.SoundEffects.omEngine.stop();
    }
  }

  static reset() {
    this.pause();
    this.remainingSeconds = this.totalSeconds;
    this.updateDisplay();
    window.App.showToast('Timer reset', 'info');
  }

  static skip() {
    if (!confirm('Skip current interval?')) return;
    this.pause();
    this.completeSession(true);
  }

  static tick() {
    if (this.remainingSeconds > 0) {
      this.remainingSeconds--;
      this.updateDisplay();
    } else {
      this.completeSession(false);
    }
  }

  static completeSession(skipped = false) {
    this.pause();

    if (!skipped) {
      if (this.currentMode === 'focus') {
        const durationMins = this.getDurationForMode('focus');
        const sessionRecord = {
          id: 'focus-' + Date.now(),
          date: new Date().toISOString().split('T')[0],
          timestamp: new Date().toISOString(),
          durationMinutes: durationMins,
          subject: this.selectedSubject || 'General Focus',
          mode: 'focus'
        };

        window.StorageManager.addFocusSession(sessionRecord);
        window.SoundEffects.playBell('focus-complete');
        window.App.showToast(`✨ Ekagrata Achieved! Logged ${durationMins} min of dedicated study.`, 'success');

        // Automatically prepare short break
        this.switchMode('shortBreak');
      } else {
        window.SoundEffects.playBell('break-complete');
        window.App.showToast('🔔 Break complete! Ready for your next focus round.', 'info');
        this.switchMode('focus');
      }
    }

    this.renderSessionLog();
    window.App.refreshAllModules();
  }

  static updateDisplay() {
    const minutes = Math.floor(this.remainingSeconds / 60);
    const seconds = this.remainingSeconds % 60;
    const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const clockElem = document.getElementById('timerClockDisplay');
    if (clockElem) {
      clockElem.textContent = timeFormatted;
    }

    // Update document title for background tracking
    document.title = `${timeFormatted} — Ekagra Sadhana`;

    // Update SVG stroke-dashoffset
    const circle = document.getElementById('timerProgressCircle');
    if (circle) {
      const fraction = this.remainingSeconds / this.totalSeconds;
      const offset = this.circumference * (1 - fraction);
      circle.style.strokeDashoffset = offset;
    }
  }

  static renderSessionLog() {
    const container = document.getElementById('timerSessionLogList');
    if (!container) return;

    const history = window.StorageManager.getFocusHistory();
    const todayStr = new Date().toISOString().split('T')[0];
    const todaySessions = history.filter(s => s.date === todayStr);

    const totalMinutesToday = todaySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    const statElem = document.getElementById('timerTodayMinutes');
    if (statElem) {
      statElem.textContent = `${Math.floor(totalMinutesToday / 60)}h ${totalMinutesToday % 60}m`;
    }

    if (todaySessions.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; color: var(--text-muted); padding: 18px; font-size: 0.85rem;">
          No sessions recorded yet today. Hit start to begin your first focus sprint!
        </div>
      `;
      return;
    }

    container.innerHTML = todaySessions.slice(-6).reverse().map(s => {
      const time = new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: var(--bg-tertiary); border-radius: var(--radius-md); font-size: 0.84rem;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="color: var(--success); font-weight: 700;">✓</span>
            <div>
              <strong>${escapeHTML(s.subject)}</strong>
              <div style="font-size: 0.74rem; color: var(--text-muted);">${time}</div>
            </div>
          </div>
          <span class="badge badge-primary">+${s.durationMinutes} min</span>
        </div>
      `;
    }).join('');
  }
}

window.FocusTimer = FocusTimer;
