'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ActiveTab, User } from '../types';

interface HeaderProps {
  activeTab: ActiveTab;
  currentUser: User | null;
  onOpenNewTaskModal: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenProfileModal: () => void;
  onNavigateSettings: () => void;
  onLogout: () => void;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  currentUser,
  onOpenNewTaskModal,
  theme,
  onToggleTheme,
  onOpenProfileModal,
  onNavigateSettings,
  onLogout,
  onToggleSidebar
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const titles: Record<ActiveTab, { title: string; sub: string }> = {
    dashboard: {
      title: 'Dashboard',
      sub: currentUser ? `Namaste, ${currentUser.name.split(' ')[0]}! Your daily focus and academic priorities.` : 'Your daily focus, academic priorities, and study metrics.'
    },
    tasks: { title: 'Assignments & Tasks', sub: 'Prioritize deadlines, track submissions, and stay ahead.' },
    attendance: { title: 'Attendance Tracker', sub: 'Smart calculator for target % and safe bunk margins.' },
    focus: { title: 'Ekagra Focus Timer', sub: 'Vedic-inspired Pomodoro technique for deep, flow-state learning.' },
    planner: { title: 'Study Planner', sub: 'Time-block your subjects and achieve weekly goals.' },
    analytics: { title: 'Pragati Analytics', sub: 'Continuous growth metrics, study hours, and consistency trends.' },
    settings: { title: 'Settings & Data', sub: 'Custom targets, theme preferences, and full data backups.' }
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const headerInfo = titles[activeTab] || titles.dashboard;

  return (
    <header className="app-header">
      <div className="header-left">
        <button className="menu-toggle-btn" onClick={onToggleSidebar} title="Toggle Sidebar">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <div className="page-title-box">
          <h2>{headerInfo.title}</h2>
          <p>{headerInfo.sub}</p>
        </div>
      </div>

      <div className="header-right">
        <button className="header-action-btn" onClick={onOpenNewTaskModal}>
          <span>+</span> <span>New Assignment</span>
        </button>

        <button className="header-action-btn theme-toggle-btn" onClick={onToggleTheme} title="Toggle Theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <div className="header-user-menu" ref={dropdownRef}>
          <div className="header-user-pill" onClick={() => setDropdownOpen(!dropdownOpen)}>
            <div
              className="user-avatar-circle"
              style={{ backgroundColor: currentUser?.avatarColor || 'var(--primary)' }}
            >
              {currentUser?.avatarInitial || 'ST'}
            </div>
            <span className="user-name-text">{currentUser?.name || 'Student'}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>▾</span>
          </div>

          <div className={`header-user-dropdown ${dropdownOpen ? 'show' : ''}`}>
            <div className="dropdown-user-info">
              <div className="dropdown-user-name">{currentUser?.name || 'Student'}</div>
              <div className="dropdown-user-college">{currentUser?.college || 'University'}</div>
            </div>

            <button
              className="dropdown-item"
              onClick={() => {
                setDropdownOpen(false);
                onOpenProfileModal();
              }}
            >
              <span>👤</span> <span>View Profile</span>
            </button>

            <button
              className="dropdown-item"
              onClick={() => {
                setDropdownOpen(false);
                onNavigateSettings();
              }}
            >
              <span>⚙️</span> <span>Preferences</span>
            </button>

            <button
              className="dropdown-item danger"
              onClick={() => {
                setDropdownOpen(false);
                onLogout();
              }}
            >
              <span>🚪</span> <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
