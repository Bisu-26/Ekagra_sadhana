'use client';

import React, { useState } from 'react';
import { UserSettings } from '../types';

interface SettingsTabProps {
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onResetDemoData: () => void;
  onExportData: () => string;
  onImportData: (jsonString: string) => Promise<boolean>;
  onClearAllData: () => Promise<void>;
  showToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onUpdateSettings,
  onResetDemoData,
  onExportData,
  onImportData,
  onClearAllData,
  showToast
}) => {
  const [attTarget, setAttTarget] = useState(settings.defaultAttendanceTarget || 75);
  const [focusDur, setFocusDur] = useState(settings.timerFocusDuration || 25);
  const [shortDur, setShortDur] = useState(settings.timerShortBreakDuration || 5);
  const [longDur, setLongDur] = useState(settings.timerLongBreakDuration || 15);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled !== false);

  const handleSave = () => {
    const updated: UserSettings = {
      ...settings,
      defaultAttendanceTarget: Number(attTarget),
      timerFocusDuration: Number(focusDur),
      timerShortBreakDuration: Number(shortDur),
      timerLongBreakDuration: Number(longDur),
      soundEnabled
    };
    onUpdateSettings(updated);
    showToast('Preferences saved to MongoDB! ⚙️', 'success');
  };

  const handleExport = () => {
    const jsonStr = onExportData();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ekagra-sadhana-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported successfully! 📦', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async ev => {
      const content = ev.target?.result as string;
      const ok = await onImportData(content);
      if (ok) {
        showToast('Data imported and synced to MongoDB! 🚀', 'success');
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = async () => {
    if (confirm('⚠️ WARNING: This will permanently wipe all your tasks, attendance logs, and study records from MongoDB. Are you sure?')) {
      await onClearAllData();
      showToast('All academic data cleared from database.', 'info');
    }
  };

  return (
    <section className="tab-pane active">
      <div style={{ maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Academic & Focus Preferences Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">⚙️ Academic &amp; Focus Preferences</h3>
              <p className="card-subtitle">Tailor timers and targets to your institution&apos;s requirements</p>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Default Attendance Target (%)</label>
              <input
                type="number"
                className="form-control"
                min="50"
                max="100"
                value={attTarget}
                onChange={e => setAttTarget(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Focus Session Length (minutes)</label>
              <input
                type="number"
                className="form-control"
                min="10"
                max="90"
                value={focusDur}
                onChange={e => setFocusDur(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Short Break Length (minutes)</label>
              <input
                type="number"
                className="form-control"
                min="1"
                max="20"
                value={shortDur}
                onChange={e => setShortDur(Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Long Break Length (minutes)</label>
              <input
                type="number"
                className="form-control"
                min="5"
                max="45"
                value={longDur}
                onChange={e => setLongDur(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '6px' }}>
            <input
              type="checkbox"
              id="soundToggleSettings"
              checked={soundEnabled}
              onChange={e => setSoundEnabled(e.target.checked)}
              style={{ width: '18px', height: '18px', cursor: 'pointer' }}
            />
            <label htmlFor="soundToggleSettings" style={{ fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}>
              Enable harmonic chime notifications on session transitions
            </label>
          </div>

          <div style={{ marginTop: '14px' }}>
            <button className="btn btn-primary btn-sm" onClick={handleSave}>
              Save Preferences
            </button>
          </div>
        </div>

        {/* Data Management & Backups Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">📦 Data Management &amp; Backups</h3>
              <p className="card-subtitle">Export your records for submission or transfer to another device</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary btn-sm" onClick={handleExport}>
                📥 Export All Data (JSON)
              </button>
              <label className="btn btn-secondary btn-sm" style={{ margin: 0, cursor: 'pointer' }}>
                📤 Import Backup (JSON)
                <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
              </label>
            </div>

            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button className="btn btn-outline btn-sm" onClick={onResetDemoData}>
                🔄 Reset / Load Sample Student Data
              </button>
              <button className="btn btn-danger btn-sm" onClick={handleClearAll}>
                🗑️ Wipe All Saved Data
              </button>
            </div>
          </div>
        </div>

        {/* About Card */}
        <div className="card">
          <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px' }}>About EKAGRA SADHANA</h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
            Ekagra Sadhana is a full-stack academic management platform designed to help students cultivate focus (Ekagrata) and disciplined study habits (Sadhana). Built cleanly with Next.js, React 19, TypeScript, and MongoDB + Mongoose persistence.
          </p>
        </div>
      </div>
    </section>
  );
};
