/**
 * EKAGRA SADHANA — Authentication & Student Profile Manager
 * Handles Sign In, Sign Up, Session Persistence, Demo Account, and Profile Management.
 */

class AuthManager {
  static init() {
    this.bindEvents();
    this.checkSession();
  }

  static bindEvents() {
    // Auth Tab Switcher (Sign In vs Sign Up)
    const tabSignIn = document.getElementById('tabAuthSignIn');
    const tabSignUp = document.getElementById('tabAuthSignUp');
    const formSignIn = document.getElementById('authSignInForm');
    const formSignUp = document.getElementById('authSignUpForm');

    if (tabSignIn && tabSignUp) {
      tabSignIn.addEventListener('click', () => {
        tabSignIn.classList.add('active');
        tabSignUp.classList.remove('active');
        formSignIn.style.display = 'block';
        formSignUp.style.display = 'none';
      });

      tabSignUp.addEventListener('click', () => {
        tabSignUp.classList.add('active');
        tabSignIn.classList.remove('active');
        formSignUp.style.display = 'block';
        formSignIn.style.display = 'none';
      });
    }

    // Sign In Form Submission
    if (formSignIn) {
      formSignIn.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('signInEmail').value.trim();
        const password = document.getElementById('signInPassword').value;
        this.login(email, password);
      });
    }

    // Sign Up Form Submission
    if (formSignUp) {
      formSignUp.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signUpName').value.trim();
        const email = document.getElementById('signUpEmail').value.trim();
        const password = document.getElementById('signUpPassword').value;
        const college = document.getElementById('signUpCollege').value.trim();
        const course = document.getElementById('signUpCourse').value.trim();
        const semester = document.getElementById('signUpSemester').value.trim();
        const targetAttendance = parseInt(document.getElementById('signUpTarget').value, 10) || 75;

        this.signup({ name, email, password, college, course, semester, targetAttendance });
      });
    }

    // Quick Demo Student Access Button
    const demoBtn = document.getElementById('authDemoAccessBtn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        this.loginAsDemo();
      });
    }

    // Secondary Demo Link
    const demoLink = document.getElementById('authDemoLink');
    if (demoLink) {
      demoLink.addEventListener('click', (e) => {
        e.preventDefault();
        this.loginAsDemo();
      });
    }

    // User Profile Dropdown Toggle in Header
    const userMenuBtn = document.getElementById('headerUserMenuBtn');
    const userDropdown = document.getElementById('headerUserDropdown');
    if (userMenuBtn && userDropdown) {
      userMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('show');
      });

      document.addEventListener('click', (e) => {
        if (!userMenuBtn.contains(e.target) && !userDropdown.contains(e.target)) {
          userDropdown.classList.remove('show');
        }
      });
    }

    // Header Logout Button
    const logoutBtn = document.getElementById('headerLogoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        this.logout();
      });
    }

    // Profile Details Modal View
    const viewProfileBtn = document.getElementById('viewProfileBtn');
    if (viewProfileBtn) {
      viewProfileBtn.addEventListener('click', () => {
        if (userDropdown) userDropdown.classList.remove('show');
        this.openProfileModal();
      });
    }

    // Password Visibility Toggles
    document.querySelectorAll('.password-toggle-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const inputId = btn.dataset.for;
        const input = document.getElementById(inputId);
        if (input) {
          if (input.type === 'password') {
            input.type = 'text';
            btn.textContent = '👁️';
          } else {
            input.type = 'password';
            btn.textContent = '👁️‍🗨️';
          }
        }
      });
    });
  }

  static checkSession() {
    const user = window.StorageManager.getCurrentUser();
    if (user) {
      this.showApp(user);
    } else {
      this.showAuth();
    }
  }

  static login(email, password) {
    if (!email || !password) {
      window.App.showToast('Please enter both email and password', 'warning');
      return;
    }

    const users = window.StorageManager.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      window.App.showToast('No student account found with this email. Please Sign Up or click "Explore as Demo Student".', 'error');
      return;
    }

    if (user.password !== password) {
      window.App.showToast('Incorrect password. Please try again.', 'error');
      return;
    }

    // Successful login
    window.StorageManager.setCurrentUser(user);
    this.showApp(user);
    window.SoundEffects.playBell('focus-complete');
    window.App.showToast(`Namaste, ${user.name}! Welcome back to your Sadhana 🙏`, 'success');
  }

  static signup(data) {
    if (!data.name || !data.email || !data.password) {
      window.App.showToast('Name, Email, and Password are required', 'warning');
      return;
    }

    if (data.password.length < 6) {
      window.App.showToast('Password must be at least 6 characters', 'warning');
      return;
    }

    const users = window.StorageManager.getUsers();
    const existing = users.find(u => u.email.toLowerCase() === data.email.toLowerCase());
    if (existing) {
      window.App.showToast('An account with this email already exists. Please Sign In.', 'warning');
      return;
    }

    const initials = data.name.split(' ')
      .filter(Boolean)
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST';

    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#0ea5e9'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newUser = {
      id: 'user-' + Date.now(),
      name: data.name,
      email: data.email,
      password: data.password,
      college: data.college || 'University',
      course: data.course || 'Undergraduate Degree',
      semester: data.semester || 'Current Semester',
      targetAttendance: data.targetAttendance || 75,
      avatarInitial: initials,
      avatarColor: randomColor,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    window.StorageManager.saveUsers(users);
    window.StorageManager.setCurrentUser(newUser);

    // Sync user target attendance with global settings
    const settings = window.StorageManager.getSettings();
    settings.defaultAttendanceTarget = newUser.targetAttendance;
    window.StorageManager.saveSettings(settings);

    this.showApp(newUser);
    window.SoundEffects.playBell('focus-complete');
    window.App.showToast(`Account created! Welcome, ${newUser.name} 🙏`, 'success');
  }

  static loginAsDemo() {
    const demoUser = window.DEFAULT_DEMO_USER || {
      id: 'user-demo-1',
      name: 'Aditya Sharma',
      email: 'aditya.sharma@kiit.ac.in',
      password: 'password123',
      college: 'KIIT Deemed to be University',
      course: 'B.Tech Computer Science & Engineering',
      semester: '5th Semester',
      targetAttendance: 75,
      avatarInitial: 'AS',
      avatarColor: '#6366f1',
      createdAt: '2026-10-01T00:00:00.000Z'
    };

    window.StorageManager.setCurrentUser(demoUser);
    this.showApp(demoUser);
    window.SoundEffects.playBell('focus-complete');
    window.App.showToast(`Logged in as Demo Student: ${demoUser.name} 🎓`, 'success');
  }

  static logout() {
    if (!confirm('Are you sure you want to sign out of Ekagra Sadhana?')) return;

    // Stop Om sound if playing
    if (window.SoundEffects && window.SoundEffects.omEngine && window.SoundEffects.omEngine.isPlaying) {
      window.SoundEffects.omEngine.stop();
    }

    // Pause timer if running
    if (window.FocusTimer && window.FocusTimer.isRunning) {
      window.FocusTimer.pause();
    }

    window.StorageManager.removeCurrentUser();
    this.showAuth();
    window.App.showToast('You have safely signed out. Keep up the dedication! 🙏', 'info');
  }

  static showApp(user) {
    const authScreen = document.getElementById('authScreen');
    const appContainer = document.getElementById('appContainer');

    if (authScreen) authScreen.style.display = 'none';
    if (appContainer) appContainer.style.display = 'flex';

    this.updateProfileUI(user);
    window.App.refreshAllModules();
  }

  static showAuth() {
    const authScreen = document.getElementById('authScreen');
    const appContainer = document.getElementById('appContainer');

    if (authScreen) authScreen.style.display = 'flex';
    if (appContainer) appContainer.style.display = 'none';
  }

  static updateProfileUI(user) {
    if (!user) return;

    // Header avatar pill
    const headerAvatar = document.getElementById('headerUserAvatar');
    const headerName = document.getElementById('headerUserName');
    const headerCollege = document.getElementById('headerUserCollege');

    if (headerAvatar) {
      headerAvatar.textContent = user.avatarInitial || 'ST';
      headerAvatar.style.backgroundColor = user.avatarColor || 'var(--primary)';
    }
    if (headerName) headerName.textContent = user.name;
    if (headerCollege) headerCollege.textContent = user.college || 'Student';

    // Sidebar footer student badge
    const sidebarUserBadge = document.getElementById('sidebarStudentName');
    if (sidebarUserBadge) sidebarUserBadge.textContent = user.name;

    // Greeting on Dashboard
    const dashGreeting = document.getElementById('dashGreetingName');
    if (dashGreeting) dashGreeting.textContent = user.name.split(' ')[0];
  }

  static openProfileModal() {
    const user = window.StorageManager.getCurrentUser();
    if (!user) return;

    const modalBody = document.getElementById('profileModalBody');
    if (modalBody) {
      modalBody.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
          <div style="width: 72px; height: 72px; border-radius: 50%; background: ${user.avatarColor || 'var(--primary)'}; color: #fff; font-size: 1.8rem; font-weight: 800; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; box-shadow: 0 4px 14px var(--primary-glow);">
            ${user.avatarInitial || 'ST'}
          </div>
          <h3 style="font-size: 1.25rem; font-weight: 700;">${escapeHTML(user.name)}</h3>
          <p style="font-size: 0.85rem; color: var(--text-muted);">${escapeHTML(user.email)}</p>
        </div>

        <div style="background: var(--bg-tertiary); border-radius: var(--radius-md); padding: 16px; display: flex; flex-direction: column; gap: 12px; font-size: 0.88rem;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">Institution:</span>
            <strong>${escapeHTML(user.college || 'Not specified')}</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">Course:</span>
            <strong>${escapeHTML(user.course || 'Not specified')}</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">Semester:</span>
            <strong>${escapeHTML(user.semester || 'Current')}</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">Target Attendance:</span>
            <strong style="color: var(--success);">${user.targetAttendance || 75}%</strong>
          </div>
        </div>
      `;
    }

    window.App.openModal('profileModal');
  }
}

window.AuthManager = AuthManager;
