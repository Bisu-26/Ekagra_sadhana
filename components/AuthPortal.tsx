'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { User, UserSettings } from '../types';
import { ApiClient } from '../lib/api';
import { SoundEffects } from '../lib/audio';

interface AuthPortalProps {
  onLoginSuccess: (user: User, settings?: UserSettings) => Promise<void> | void;
  showToast: (msg: string, type: 'success' | 'error' | 'warning' | 'info') => void;
}

export const AuthPortal: React.FC<AuthPortalProps> = ({ onLoginSuccess, showToast }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sign In state
  const [signInEmail, setSignInEmail] = useState('aditya.sharma@kiit.ac.in');
  const [signInPassword, setSignInPassword] = useState('password123');

  // Sign Up state
  const [signUpName, setSignUpName] = useState('');
  const [signUpCollege, setSignUpCollege] = useState('');
  const [signUpCourse, setSignUpCourse] = useState('');
  const [signUpSemester, setSignUpSemester] = useState('');
  const [signUpTarget, setSignUpTarget] = useState(75);
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInEmail || !signInPassword) {
      showToast('Please enter both email and password', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const { user, settings } = await ApiClient.login(signInEmail.trim(), signInPassword);
      SoundEffects.playBell('focus-complete');
      showToast(`Namaste, ${user.name}! Welcome back to your Sadhana 🙏`, 'success');
      await onLoginSuccess(user, settings);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sign in failed';
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpName || !signUpEmail || !signUpPassword) {
      showToast('Full Name, Email, and Password are required', 'warning');
      return;
    }

    if (signUpPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const { user, settings } = await ApiClient.register({
        name: signUpName.trim(),
        email: signUpEmail.trim(),
        password: signUpPassword,
        college: signUpCollege.trim(),
        course: signUpCourse.trim(),
        semester: signUpSemester.trim(),
        targetAttendance: Number(signUpTarget) || 75,
      });

      SoundEffects.playBell('focus-complete');
      showToast(`Account created! Welcome, ${user.name} 🙏`, 'success');
      await onLoginSuccess(user, settings);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoAccess = async () => {
    setIsSubmitting(true);
    try {
      const { user, settings } = await ApiClient.demoLogin();
      SoundEffects.playBell('focus-complete');
      showToast(`Logged in as Demo Student: ${user.name} 🎓`, 'success');
      await onLoginSuccess(user, settings);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Demo login failed';
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-screen-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo-wrapper">
            <Image
              src="/logo.webp"
              alt="Ekagra Sadhana Logo"
              width={108}
              height={108}
              className="auth-hero-logo"
              priority
            />
          </div>
          <h1 className="auth-title">EKAGRA SADHANA</h1>
          <div className="auth-subtitle">Your Dedication. Your Growth.</div>
          <div className="auth-quote-pill">
            Focus • Plan • Achieve
          </div>
        </div>

        <div className="auth-tabs">
          <button
            className={`auth-tab-btn ${mode === 'signin' ? 'active' : ''}`}
            onClick={() => setMode('signin')}
            type="button"
          >
            Sign In
          </button>
          <button
            className={`auth-tab-btn ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => setMode('signup')}
            type="button"
          >
            Create Account
          </button>
        </div>

        {mode === 'signin' ? (
          <form onSubmit={handleSignIn}>
            <div className="form-group">
              <label className="form-label">Student Email</label>
              <input
                type="email"
                className="form-control"
                placeholder="e.g. aditya.sharma@kiit.ac.in"
                value={signInEmail}
                onChange={e => setSignInEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Password</label>
                <button
                  type="button"
                  onClick={() => alert('Demo student password is: password123')}
                  style={{ background: 'none', border: 'none', fontSize: '0.78rem', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'none' }}
                >
                  Forgot password?
                </button>
              </div>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Enter password"
                  value={signInPassword}
                  onChange={e => setSignInPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '6px', fontWeight: 700 }}>
              {isSubmitting ? 'Signing In...' : 'Sign In to Sadhana →'}
            </button>

            <div className="auth-divider">
              <span>OR QUICK ACCESS</span>
            </div>

            <button type="button" disabled={isSubmitting} className="auth-demo-btn" onClick={handleDemoAccess}>
              <span>⚡</span> <span>Explore as Demo Student (1-Click)</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignUp}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Aditya Sharma"
                value={signUpName}
                onChange={e => setSignUpName(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">University / College</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. KIIT University"
                  value={signUpCollege}
                  onChange={e => setSignUpCollege(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Course / Branch</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. B.Tech CSE"
                  value={signUpCourse}
                  onChange={e => setSignUpCourse(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Semester</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. 5th Sem"
                  value={signUpSemester}
                  onChange={e => setSignUpSemester(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Target Attendance (%)</label>
                <input
                  type="number"
                  className="form-control"
                  min="50"
                  max="100"
                  value={signUpTarget}
                  onChange={e => setSignUpTarget(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                className="form-control"
                placeholder="e.g. student@university.edu"
                value={signUpEmail}
                onChange={e => setSignUpEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password (min. 6 chars) *</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Create a strong password"
                  value={signUpPassword}
                  onChange={e => setSignUpPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '6px', fontWeight: 700 }}>
              {isSubmitting ? 'Creating Account...' : 'Create Account & Start Sadhana →'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Want to test right now?{' '}
              <button
                type="button"
                onClick={handleDemoAccess}
                style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', padding: 0 }}
              >
                Try Demo Account
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
