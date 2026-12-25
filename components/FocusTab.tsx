'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Subject, FocusSession, UserSettings, OmSoundMode } from '../types';
import { SoundEffects } from '../lib/audio';

interface FocusTabProps {
  subjects: Subject[];
  settings: UserSettings;
  focusHistory: FocusSession[];
  onAddFocusSession: (session: FocusSession) => void;
  showToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export const FocusTab: React.FC<FocusTabProps> = ({
  subjects,
  settings,
  focusHistory,
  onAddFocusSession,
  showToast
}) => {
  const [currentMode, setCurrentMode] = useState<'focus' | 'shortBreak' | 'longBreak'>('focus');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(settings.timerFocusDuration * 60);
  const [totalSeconds, setTotalSeconds] = useState(settings.timerFocusDuration * 60);

  // Om Sound state
  const [isOmPlaying, setIsOmPlaying] = useState(false);
  const [omMode, setOmMode] = useState<OmSoundMode>('drone');
  const [omVolume, setOmVolume] = useState(0.65);
  const [autoSyncOm, setAutoSyncOm] = useState(true);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const circumference = 2 * Math.PI * 130; // ~816.8

  const getDuration = (mode: 'focus' | 'shortBreak' | 'longBreak') => {
    if (mode === 'shortBreak') return (settings.timerShortBreakDuration || 5) * 60;
    if (mode === 'longBreak') return (settings.timerLongBreakDuration || 15) * 60;
    return (settings.timerFocusDuration || 25) * 60;
  };

  useEffect(() => {
    SoundEffects.omEngine.setListener((playing, mode) => {
      setIsOmPlaying(playing);
      setOmMode(mode);
    });
  }, []);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setRemainingSeconds(prev => {
          if (prev > 1) {
            return prev - 1;
          } else {
            handleComplete();
            return 0;
          }
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, currentMode, selectedSubject]);

  const switchMode = (newMode: 'focus' | 'shortBreak' | 'longBreak') => {
    if (isRunning) {
      if (!confirm('A focus session is running. Do you want to switch modes and reset?')) return;
      setIsRunning(false);
    }

    setCurrentMode(newMode);
    const secs = getDuration(newMode);
    setTotalSeconds(secs);
    setRemainingSeconds(secs);

    if (newMode !== 'focus' && autoSyncOm && isOmPlaying) {
      SoundEffects.omEngine.stop();
    }
  };

  const togglePlayPause = () => {
    if (!isRunning) {
      setIsRunning(true);
      SoundEffects.playClick();

      if (currentMode === 'focus' && autoSyncOm && !isOmPlaying) {
        SoundEffects.omEngine.start(omMode);
      }
    } else {
      setIsRunning(false);

      if (autoSyncOm && isOmPlaying) {
        SoundEffects.omEngine.stop();
      }
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    const secs = getDuration(currentMode);
    setRemainingSeconds(secs);
    showToast('Timer reset', 'info');
  };

  const handleSkip = () => {
    if (!confirm('Skip current interval?')) return;
    setIsRunning(false);
    handleComplete(true);
  };

  const handleComplete = (skipped = false) => {
    setIsRunning(false);

    if (!skipped) {
      if (currentMode === 'focus') {
        const mins = settings.timerFocusDuration || 25;
        const session: FocusSession = {
          id: 'focus-' + Date.now(),
          date: new Date().toISOString().split('T')[0],
          timestamp: new Date().toISOString(),
          durationMinutes: mins,
          subject: selectedSubject || 'General Focus',
          mode: 'focus'
        };

        onAddFocusSession(session);
        SoundEffects.playBell('focus-complete');
        showToast(`✨ Ekagrata Achieved! Logged ${mins} min of dedicated study.`, 'success');
        switchMode('shortBreak');
      } else {
        SoundEffects.playBell('break-complete');
        showToast('🔔 Break complete! Ready for your next focus round.', 'info');
        switchMode('focus');
      }
    }
  };

  const handleOmToggle = () => {
    SoundEffects.omEngine.toggle(omMode);
  };

  const handleOmModeChange = (newMode: OmSoundMode) => {
    setOmMode(newMode);
    SoundEffects.omEngine.setMode(newMode);
  };

  const handleOmVolumeChange = (vol: number) => {
    setOmVolume(vol);
    SoundEffects.omEngine.setVolume(vol);
  };

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const fraction = totalSeconds > 0 ? remainingSeconds / totalSeconds : 1;
  const strokeDashoffset = circumference * (1 - fraction);

  const circleStrokeColor =
    currentMode === 'focus'
      ? 'var(--primary)'
      : currentMode === 'shortBreak'
      ? 'var(--success)'
      : 'var(--accent-sadhana)';

  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = focusHistory.filter(s => s.date === todayStr);
  const totalMinsToday = todaySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

  return (
    <section className="tab-pane active">
      <div className="timer-container card">
        {/* Mode Selector */}
        <div className="timer-mode-selector">
          <button
            className={`timer-mode-btn ${currentMode === 'focus' ? 'active' : ''}`}
            onClick={() => switchMode('focus')}
          >
            Focus ({settings.timerFocusDuration || 25}m)
          </button>
          <button
            className={`timer-mode-btn ${currentMode === 'shortBreak' ? 'active' : ''}`}
            onClick={() => switchMode('shortBreak')}
          >
            Short Break ({settings.timerShortBreakDuration || 5}m)
          </button>
          <button
            className={`timer-mode-btn ${currentMode === 'longBreak' ? 'active' : ''}`}
            onClick={() => switchMode('longBreak')}
          >
            Long Break ({settings.timerLongBreakDuration || 15}m)
          </button>
        </div>

        {/* Subject Selector */}
        <div style={{ marginBottom: '24px', width: '100%', maxWidth: '320px' }}>
          <select
            className="form-select"
            value={selectedSubject}
            onChange={e => setSelectedSubject(e.target.value)}
            style={{ textAlign: 'center', fontWeight: 600 }}
          >
            <option value="">🎯 General Focus / Self Study</option>
            {subjects.map(s => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Circular SVG Timer */}
        <div className="timer-visual-circle">
          <svg className="timer-svg" viewBox="0 0 300 300">
            <circle className="timer-circle-bg" cx="150" cy="150" r="130" />
            <circle
              className="timer-circle-progress"
              cx="150"
              cy="150"
              r="130"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ stroke: circleStrokeColor }}
            />
          </svg>
          <div className="timer-display-inner">
            <div className="timer-clock">{timeFormatted}</div>
            <div className="timer-label">
              {currentMode === 'focus'
                ? 'Focus Session'
                : currentMode === 'shortBreak'
                ? 'Short Break'
                : 'Restorative Long Break'}
            </div>
          </div>
        </div>

        {/* Timer Play / Reset / Skip Controls */}
        <div className="timer-controls">
          <button className="timer-sub-btn" onClick={handleReset} title="Reset Timer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
              <path d="M3 3v5h5"></path>
            </svg>
          </button>

          <button className="timer-main-btn" onClick={togglePlayPause} title={isRunning ? 'Pause' : 'Start'}>
            {isRunning ? '⏸️' : '▶️'}
          </button>

          <button className="timer-sub-btn" onClick={handleSkip} title="Skip Session">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="5 4 15 12 5 20 5 4"></polygon>
              <line x1="19" y1="5" x2="19" y2="19"></line>
            </svg>
          </button>
        </div>

        {/* Sacred ॐ Om Sound Ambient Focus Module */}
        <div className="om-sound-card">
          <div className="om-card-header">
            <div className="om-title-group">
              <div className="om-emblem-badge">ॐ</div>
              <div>
                <div className="om-card-title">
                  <span>Sacred Om Focus Resonance</span>
                  <div className={`om-wave-visualizer ${isOmPlaying ? 'active' : ''}`}>
                    <div className="om-wave-bar"></div>
                    <div className="om-wave-bar"></div>
                    <div className="om-wave-bar"></div>
                    <div className="om-wave-bar"></div>
                    <div className="om-wave-bar"></div>
                  </div>
                </div>
                <div className="om-card-subtitle">
                  136.1 Hz Cosmic A-U-M acoustic frequency for deep meditative flow
                </div>
              </div>
            </div>

            <div className={`om-status-pill ${isOmPlaying ? 'active' : ''}`}>
              {isOmPlaying ? '● 136.1 Hz Om Resonance Active' : '○ Ready to resonate'}
            </div>
          </div>

          <div className="om-controls-row">
            <button
              className={`om-toggle-btn ${isOmPlaying ? 'playing' : ''}`}
              onClick={handleOmToggle}
              type="button"
            >
              <span>{isOmPlaying ? '⏸️' : 'ॐ'}</span>
              <span>{isOmPlaying ? 'Stop Om Sound' : 'Start Om Sound'}</span>
            </button>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                className="form-select"
                value={omMode}
                onChange={e => handleOmModeChange(e.target.value as OmSoundMode)}
                style={{ width: 'auto', padding: '8px 14px', fontSize: '0.84rem', fontWeight: 600 }}
              >
                <option value="drone">🕉️ Continuous 136.1 Hz Om Drone</option>
                <option value="pulse">🌊 A-U-M Meditative Swells (8s)</option>
                <option value="bowl">🔔 Tibetan Singing Bowl Harmonics</option>
              </select>

              <div className="om-volume-box">
                <span style={{ fontSize: '0.9rem' }} title="Volume">
                  🔊
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={omVolume}
                  onChange={e => handleOmVolumeChange(parseFloat(e.target.value))}
                  style={{ width: '80px', accentColor: 'var(--accent-sadhana)', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', minWidth: '32px' }}>
                  {Math.round(omVolume * 100)}%
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(245, 158, 11, 0.2)', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              id="autoSyncOmCheck"
              checked={autoSyncOm}
              onChange={e => setAutoSyncOm(e.target.checked)}
              style={{ accentColor: 'var(--accent-sadhana)', cursor: 'pointer' }}
            />
            <label htmlFor="autoSyncOmCheck" style={{ cursor: 'pointer' }}>
              Auto-sync: Play Om sound automatically during Focus sprints and pause during breaks
            </label>
          </div>
        </div>

        {/* Today's Focus Session History Log */}
        <div style={{ width: '100%', textAlign: 'left', borderTop: '1px solid var(--border-subtle)', paddingTop: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Today&apos;s Focus Log</h4>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Total: <strong style={{ color: 'var(--primary)' }}>{Math.floor(totalMinsToday / 60)}h {totalMinsToday % 60}m</strong>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {todaySessions.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '18px', fontSize: '0.85rem' }}>
                No sessions recorded yet today. Hit start to begin your first focus sprint!
              </div>
            ) : (
              todaySessions.slice(-6).reverse().map(s => {
                const time = new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                return (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 14px',
                      background: 'var(--bg-tertiary)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.84rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: 'var(--success)', fontWeight: 700 }}>✓</span>
                      <div>
                        <strong>{s.subject}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{time}</div>
                      </div>
                    </div>
                    <span className="badge badge-primary">+{s.durationMinutes} min</span>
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
