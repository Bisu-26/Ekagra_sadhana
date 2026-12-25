/**
 * EKAGRA SADHANA — Pragati Analytics Module
 * Renders productivity metrics, study streaks, and dynamic visual charts (Chart.js + Canvas fallback).
 */

class PragatiAnalytics {
  static init() {
    this.charts = {};
    this.renderMetrics();
    this.renderCharts();
  }

  static getStudyHoursByDay() {
    const history = window.StorageManager.getFocusHistory();
    const days = [];
    const labels = [];
    const hours = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString([], { weekday: 'short' });
      days.push(dateStr);
      labels.push(dayName);

      const dayMinutes = history
        .filter(s => s.date === dateStr)
        .reduce((sum, s) => sum + (s.durationMinutes || 0), 0);

      hours.push(Number((dayMinutes / 60).toFixed(1)));
    }

    return { labels, hours };
  }

  static calculateStreak() {
    const history = window.StorageManager.getFocusHistory();
    if (history.length === 0) return 0;

    const uniqueDates = [...new Set(history.map(s => s.date))].sort().reverse();
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    // If neither today nor yesterday has a session, streak broken
    if (!uniqueDates.includes(today) && !uniqueDates.includes(yesterday)) {
      return 0;
    }

    let streak = 0;
    let checkDate = new Date();
    // If today is not in, start checking from yesterday
    if (!uniqueDates.includes(today)) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (uniqueDates.includes(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  static renderMetrics() {
    const history = window.StorageManager.getFocusHistory();
    const tasks = window.StorageManager.getTasks();
    const subjects = window.StorageManager.getSubjects();

    // 1. Total study hours this week
    const weekData = this.getStudyHoursByDay();
    const weekHoursTotal = weekData.hours.reduce((a, b) => a + b, 0).toFixed(1);

    const weekHoursElem = document.getElementById('metricWeeklyHours');
    if (weekHoursElem) weekHoursElem.textContent = `${weekHoursTotal} hrs`;

    // 2. Task completion rate
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const taskRate = totalTasks === 0 ? 100 : Math.round((completedTasks / totalTasks) * 100);

    const taskRateElem = document.getElementById('metricTaskRate');
    if (taskRateElem) taskRateElem.textContent = `${taskRate}%`;

    // 3. Overall attendance health
    const totalClassesAll = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
    const attendedClassesAll = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
    const avgAttendance = totalClassesAll === 0 ? 100 : ((attendedClassesAll / totalClassesAll) * 100).toFixed(1);

    const attHealthElem = document.getElementById('metricAttendanceAvg');
    if (attHealthElem) attHealthElem.textContent = `${avgAttendance}%`;

    // 4. Streak
    const streak = this.calculateStreak();
    const streakElem = document.getElementById('metricStudyStreak');
    if (streakElem) streakElem.textContent = `${streak} ${streak === 1 ? 'Day' : 'Days'}`;

    // Update Dashboard Mini-Cards
    const dashStreak = document.getElementById('dashStudyStreak');
    if (dashStreak) dashStreak.textContent = `${streak} Days 🔥`;

    const dashAtt = document.getElementById('dashOverallAttendance');
    if (dashAtt) dashAtt.textContent = `${avgAttendance}%`;

    const dashTasks = document.getElementById('dashCompletedTasksRatio');
    if (dashTasks) dashTasks.textContent = `${completedTasks} / ${totalTasks}`;

    const todayStr = new Date().toISOString().split('T')[0];
    const todayMins = history.filter(s => s.date === todayStr).reduce((sum, s) => sum + s.durationMinutes, 0);
    const dashHours = document.getElementById('dashTodayStudyHours');
    if (dashHours) dashHours.textContent = `${Math.floor(todayMins / 60)}h ${todayMins % 60}m`;
  }

  static renderCharts() {
    // Check if Chart.js is available
    if (typeof Chart !== 'undefined') {
      this.renderWithChartJS();
    } else {
      this.renderCanvasFallback();
    }
  }

  static renderWithChartJS() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';

    // Chart 1: Study Hours Trend
    const studyCtx = document.getElementById('studyHoursChart');
    if (studyCtx) {
      if (this.charts.study) this.charts.study.destroy();
      const { labels, hours } = this.getStudyHoursByDay();

      this.charts.study = new Chart(studyCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Study Hours',
            data: hours,
            backgroundColor: 'rgba(99, 102, 241, 0.85)',
            hoverBackgroundColor: '#4f46e5',
            borderRadius: 8,
            borderSkipped: false
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => `${ctx.raw} hours`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: textColor }
            },
            y: {
              beginAtZero: true,
              grid: { color: gridColor },
              ticks: { color: textColor, callback: v => v + 'h' }
            }
          }
        }
      });
    }

    // Chart 2: Task Status Distribution
    const tasksCtx = document.getElementById('taskDistributionChart');
    if (tasksCtx) {
      if (this.charts.tasks) this.charts.tasks.destroy();
      const tasks = window.StorageManager.getTasks();
      const completed = tasks.filter(t => t.completed).length;
      const overdue = tasks.filter(t => !t.completed && window.TaskManager.isOverdue(t.dueDate)).length;
      const pending = tasks.length - completed - overdue;

      this.charts.tasks = new Chart(tasksCtx, {
        type: 'doughnut',
        data: {
          labels: ['Completed', 'Pending', 'Overdue'],
          datasets: [{
            data: [completed, Math.max(0, pending), overdue],
            backgroundColor: ['#10b981', '#6366f1', '#ef4444'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: textColor, boxWidth: 12, padding: 14 }
            }
          }
        }
      });
    }

    // Chart 3: Subject Attendance vs Target
    const attCtx = document.getElementById('subjectAttendanceChart');
    if (attCtx) {
      if (this.charts.attendance) this.charts.attendance.destroy();
      const subjects = window.StorageManager.getSubjects();
      const labels = subjects.map(s => s.code || s.name.slice(0, 12));
      const percentages = subjects.map(s => {
        return s.totalClasses === 0 ? 100 : Number(((s.attendedClasses / s.totalClasses) * 100).toFixed(1));
      });
      const targets = subjects.map(s => s.target || 75);

      this.charts.attendance = new Chart(attCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Current %',
              data: percentages,
              backgroundColor: percentages.map(p => p >= 75 ? 'rgba(16, 185, 129, 0.85)' : 'rgba(239, 68, 68, 0.85)'),
              borderRadius: 6
            },
            {
              label: 'Target Benchmark %',
              data: targets,
              type: 'line',
              borderColor: '#f59e0b',
              borderDash: [5, 5],
              pointRadius: 4,
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: { grid: { display: false }, ticks: { color: textColor } },
            y: { min: 0, max: 100, grid: { color: gridColor }, ticks: { color: textColor, callback: v => v + '%' } }
          },
          plugins: {
            legend: {
              labels: { color: textColor, boxWidth: 12 }
            }
          }
        }
      });
    }
  }

  /**
   * High performance Native HTML5 Canvas Fallback if offline / Chart.js CDN is unreachable
   */
  static renderCanvasFallback() {
    const studyCanvas = document.getElementById('studyHoursChart');
    if (studyCanvas && studyCanvas.getContext) {
      const ctx = studyCanvas.getContext('2d');
      const w = studyCanvas.width = studyCanvas.parentElement.clientWidth;
      const h = studyCanvas.height = 240;
      ctx.clearRect(0, 0, w, h);

      const { labels, hours } = this.getStudyHoursByDay();
      const maxVal = Math.max(4, ...hours);
      const barWidth = Math.min(36, (w / labels.length) - 16);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      labels.forEach((label, i) => {
        const val = hours[i];
        const barHeight = (val / maxVal) * (h - 60);
        const x = (i * (w / labels.length)) + 24;
        const y = h - 35 - barHeight;

        // Draw bar
        ctx.fillStyle = '#6366f1';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(x, y, barWidth, barHeight, [6, 6, 0, 0]) : ctx.rect(x, y, barWidth, barHeight);
        ctx.fill();

        // Label
        ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + (barWidth / 2), h - 14);
        ctx.fillText(`${val}h`, x + (barWidth / 2), y - 6);
      });
    }
  }
}

window.PragatiAnalytics = PragatiAnalytics;
