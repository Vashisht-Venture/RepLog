// ============================================================================
// RepLog — Main Application Module (Firebase Auth + Firestore + Local Fallback)
// ============================================================================
import { firebaseConfig, isFirebaseConfigured } from './firebase-config.js';
import {
  BUILTIN_EXERCISES,
  MUSCLE_GROUPS,
  EQUIPMENT_TYPES,
  WORKOUT_TEMPLATES
} from './exercises-db.js';

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// ----------------------------------------------------------------------------
// State
// ----------------------------------------------------------------------------
const state = {
  user: null, // Firebase user or null (Guest Mode)
  firebaseReady: false,
  auth: null,
  db: null,
  unsubscribers: [],

  unit: localStorage.getItem('replog_unit') || 'kg', // 'kg' | 'lbs'
  gender: localStorage.getItem('replog_gender') || 'male', // 'male' | 'female'
  selectedTodayExerciseId: null,
  workouts: [],
  customExercises: [],
  bodyMetrics: [],

  activeWorkout: null, // { id, title, exercises: [{ exerciseId, name, muscle, sets: [{ type, weight, reps, done }] }], notes }

  restRemaining: 0,
  restInterval: null,

  authMode: 'signin', // 'signin' | 'signup'
  charts: {
    weeklyVolume: null,
    muscleSplit: null,
    exerciseProgress: null,
    bodyweight: null
  }
};

// LocalStorage Keys (used in Guest Mode)
const LS_KEYS = {
  workouts: 'replog_workouts_v2',
  customExercises: 'replog_custom_exercises_v2',
  bodyMetrics: 'replog_body_metrics_v2',
  activeWorkout: 'replog_active_workout_v2'
};

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAllExercises() {
  return [...state.customExercises, ...BUILTIN_EXERCISES];
}

function findExercise(id) {
  return getAllExercises().find((e) => e.id === id);
}

function getExerciseSubMuscle(ex) {
  if (!ex) return 'Other';
  const name = (ex.name || '').toLowerCase();
  const muscle = ex.muscle || 'Other';

  if (muscle === 'Chest') {
    if (/incline|low-to-high|decline push|landmine/.test(name)) return 'Upper Chest';
    if (/decline|dip|crossover|high-to-low/.test(name)) return 'Lower Chest';
    return 'Mid Chest';
  }
  if (muscle === 'Shoulders') {
    if (/shrug/.test(name)) return 'Traps';
    if (/lateral|upright/.test(name)) return 'Side Delts';
    if (/rear|face pull|reverse pec/.test(name)) return 'Rear Delts';
    return 'Front Delts';
  }
  if (muscle === 'Back') {
    if (/pulldown|pull-up|chin-up|pullover|straight-arm/.test(name)) return 'Lats';
    if (/deadlift|extension|hyperextension|rack pull/.test(name)) return 'Lower Back';
    return 'Mid Back';
  }
  if (muscle === 'Abs & Core') {
    if (/leg raise|knee raise|v-up|dragon flag|mountain/.test(name)) return 'Lower Abs';
    if (/side plank|russian|woodchopper|pallof|bicycle/.test(name)) return 'Obliques';
    return 'Upper Abs';
  }
  return muscle;
}

function formatWeight(kgVal) {
  const num = Number(kgVal) || 0;
  if (state.unit === 'lbs') {
    return Number((num * 2.20462).toFixed(1));
  }
  return Number(num.toFixed(1));
}

function toKg(displayVal) {
  const num = Number(displayVal) || 0;
  if (state.unit === 'lbs') {
    return Number((num / 2.20462).toFixed(2));
  }
  return num;
}

function formatVolume(kgVol) {
  const val = state.unit === 'lbs' ? kgVol * 2.20462 : kgVol;
  if (val >= 1000) return `${(val / 1000).toFixed(1)}k ${state.unit}`;
  return `${Math.round(val).toLocaleString()} ${state.unit}`;
}

function formatDuration(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function showToast(message, type = 'info') {
  const container = $('toast-container');
  const colors = {
    info: 'bg-panel border-indigo-500/40 text-slate-100',
    success: 'bg-emerald-950/95 border-emerald-500/50 text-emerald-200',
    warning: 'bg-amber-950/95 border-amber-500/50 text-amber-200',
    error: 'bg-rose-950/95 border-rose-500/50 text-rose-200'
  };
  const el = document.createElement('div');
  el.className = `toast-enter pointer-events-auto px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-xl ${colors[type] || colors.info}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, 3000);
}

function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    [0, 0.22].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.18, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.19);
    });
  } catch (_) {}
}

// ----------------------------------------------------------------------------
// Data Persistence Layer (Firestore when logged in, LocalStorage in Guest Mode)
// ----------------------------------------------------------------------------
function loadLocalData() {
  try {
    state.workouts = JSON.parse(localStorage.getItem(LS_KEYS.workouts) || '[]');
    state.customExercises = JSON.parse(localStorage.getItem(LS_KEYS.customExercises) || '[]');
    state.bodyMetrics = JSON.parse(localStorage.getItem(LS_KEYS.bodyMetrics) || '[]');
  } catch {
    state.workouts = [];
    state.customExercises = [];
    state.bodyMetrics = [];
  }
  state.workouts.sort((a, b) => new Date(b.date) - new Date(a.date));
  state.bodyMetrics.sort((a, b) => new Date(b.date) - new Date(a.date));
  renderAll();
}

function saveLocalData() {
  localStorage.setItem(LS_KEYS.workouts, JSON.stringify(state.workouts));
  localStorage.setItem(LS_KEYS.customExercises, JSON.stringify(state.customExercises));
  localStorage.setItem(LS_KEYS.bodyMetrics, JSON.stringify(state.bodyMetrics));
}

function clearFirestoreListeners() {
  state.unsubscribers.forEach((u) => {
    try { u(); } catch (_) {}
  });
  state.unsubscribers = [];
}

function subscribeUserData(userId) {
  clearFirestoreListeners();
  if (!state.db) return;

  const wQuery = query(collection(state.db, 'users', userId, 'workouts'), orderBy('date', 'desc'));
  const u1 = onSnapshot(wQuery, (snap) => {
    state.workouts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderAll();
  }, (err) => {
    console.error('Workouts snapshot error:', err);
    showToast('Database sync error. Check Firestore rules.', 'error');
  });

  const cQuery = collection(state.db, 'users', userId, 'customExercises');
  const u2 = onSnapshot(cQuery, (snap) => {
    state.customExercises = snap.docs.map((d) => ({ id: d.id, ...d.data(), custom: true }));
    renderExercisesLibrary();
  });

  const mQuery = query(collection(state.db, 'users', userId, 'bodyMetrics'), orderBy('date', 'desc'));
  const u3 = onSnapshot(mQuery, (snap) => {
    state.bodyMetrics = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    renderBodyMetrics();
  });

  const pDoc = doc(state.db, 'users', userId, 'profile', 'settings');
  const u4 = onSnapshot(pDoc, (snap) => {
    if (snap.exists() && snap.data().gender) {
      state.gender = snap.data().gender;
      localStorage.setItem('replog_gender', state.gender);
      updateGenderButtons();
      renderTodayReport();
    }
  });

  state.unsubscribers.push(u1, u2, u3, u4);
}

async function saveWorkoutRecord(workout) {
  if (state.user && state.db) {
    await setDoc(doc(state.db, 'users', state.user.uid, 'workouts', workout.id), workout);
  } else {
    state.workouts = [workout, ...state.workouts.filter((w) => w.id !== workout.id)];
    saveLocalData();
    renderAll();
  }
}

async function deleteWorkoutRecord(workoutId) {
  if (state.user && state.db) {
    await deleteDoc(doc(state.db, 'users', state.user.uid, 'workouts', workoutId));
  } else {
    state.workouts = state.workouts.filter((w) => w.id !== workoutId);
    saveLocalData();
    renderAll();
  }
}

async function saveCustomExerciseRecord(ex) {
  if (state.user && state.db) {
    await setDoc(doc(state.db, 'users', state.user.uid, 'customExercises', ex.id), ex);
  } else {
    state.customExercises = [ex, ...state.customExercises];
    saveLocalData();
    renderExercisesLibrary();
  }
}

async function saveBodyMetricRecord(metric) {
  if (state.user && state.db) {
    await setDoc(doc(state.db, 'users', state.user.uid, 'bodyMetrics', metric.id), metric);
  } else {
    state.bodyMetrics = [metric, ...state.bodyMetrics.filter((m) => m.id !== metric.id)]
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    saveLocalData();
    renderBodyMetrics();
  }
}

async function deleteBodyMetricRecord(metricId) {
  if (state.user && state.db) {
    await deleteDoc(doc(state.db, 'users', state.user.uid, 'bodyMetrics', metricId));
  } else {
    state.bodyMetrics = state.bodyMetrics.filter((m) => m.id !== metricId);
    saveLocalData();
    renderBodyMetrics();
  }
}

// ----------------------------------------------------------------------------
// Firebase Initialization & Auth
// ----------------------------------------------------------------------------
function initFirebase() {
  if (!isFirebaseConfigured()) {
    state.firebaseReady = false;
    updateAuthUI();
    loadLocalData();
    return;
  }

  try {
    const app = initializeApp(firebaseConfig);
    state.auth = getAuth(app);
    state.db = getFirestore(app);
    state.firebaseReady = true;

    onAuthStateChanged(state.auth, (user) => {
      state.user = user || null;
      updateAuthUI();
      if (user) {
        subscribeUserData(user.uid);
        showToast(`Signed in as ${user.email || user.displayName}`, 'success');
      } else {
        clearFirestoreListeners();
        loadLocalData();
      }
    });
  } catch (err) {
    console.error('Firebase init failed:', err);
    state.firebaseReady = false;
    updateAuthUI();
    loadLocalData();
  }
}

function updateAuthUI() {
  const nameEl = $('user-display-name');
  const statusEl = $('sync-status-label');
  const avatarEl = $('user-avatar');
  const actionBtn = $('auth-action-btn');
  const mobileBtn = $('mobile-auth-btn');
  const configBanner = $('firebase-not-configured-banner');

  if (!state.firebaseReady) {
    configBanner.classList.remove('hidden');
  } else {
    configBanner.classList.add('hidden');
  }

  if (state.user) {
    const label = state.user.displayName || state.user.email || 'Athlete';
    nameEl.textContent = label;
    statusEl.textContent = 'Cloud Sync Active';
    statusEl.className = 'text-[11px] text-emerald-400 truncate';
    avatarEl.textContent = label.charAt(0).toUpperCase();
    actionBtn.textContent = 'Sign Out';
    actionBtn.className = 'mt-2.5 w-full py-1.5 rounded-lg bg-panel2 hover:bg-rose-500/20 border border-line text-xs font-semibold text-slate-300 hover:text-rose-300 transition';
    mobileBtn.textContent = 'Sign Out';
  } else {
    nameEl.textContent = 'Guest Mode';
    statusEl.textContent = state.firebaseReady ? 'Local (Sign in to sync)' : 'Local Storage';
    statusEl.className = 'text-[11px] text-slate-400 truncate';
    avatarEl.textContent = 'G';
    actionBtn.textContent = 'Sign In / Sync';
    actionBtn.className = 'mt-2.5 w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition';
    mobileBtn.textContent = 'Sign In';
  }
}

function openAuthModal() {
  if (state.user && state.auth) {
    if (confirm('Sign out of your account?')) {
      signOut(state.auth).then(() => showToast('Signed out', 'info'));
    }
    return;
  }
  $('auth-error-msg').classList.add('hidden');
  $('auth-modal').classList.remove('hidden');
}

function closeAuthModal() {
  $('auth-modal').classList.add('hidden');
}

// ----------------------------------------------------------------------------
// Analytics & PR Calculations (Max Weight & Volume)
// ----------------------------------------------------------------------------
function computeExercisePRs() {
  // Returns Map<exerciseId, { name, muscle, maxWeightKg, repsAtMax, date }>
  const prs = new Map();
  const sortedAsc = [...state.workouts].sort((a, b) => new Date(a.date) - new Date(b.date));

  for (const w of sortedAsc) {
    for (const ex of w.exercises || []) {
      for (const s of ex.sets || []) {
        if (!s.done) continue;
        const wt = Number(s.weightKg) || 0;
        const reps = Number(s.reps) || 0;
        if (wt <= 0 && reps <= 0) continue;

        const prev = prs.get(ex.exerciseId);
        if (!prev || wt > prev.maxWeightKg || (wt === prev.maxWeightKg && reps > prev.repsAtMax)) {
          prs.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            name: ex.name,
            muscle: ex.muscle || 'Other',
            maxWeightKg: wt,
            repsAtMax: reps,
            date: w.date
          });
        }
      }
    }
  }
  return prs;
}

function getPreviousPerformance(exerciseId) {
  for (const w of state.workouts) {
    const match = (w.exercises || []).find((e) => e.exerciseId === exerciseId);
    if (match && match.sets && match.sets.length > 0) {
      const doneSets = match.sets.filter((s) => s.done);
      if (doneSets.length > 0) return doneSets;
    }
  }
  return [];
}

function calculateStreak() {
  if (!state.workouts.length) return 0;
  const uniqueDays = [...new Set(state.workouts.map((w) => w.date.slice(0, 10)))].sort().reverse();
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < uniqueDays.length; i++) {
    const d = new Date(uniqueDays[i] + 'T00:00:00');
    const diffDays = Math.round((today - d) / 86400000);
    if (i === 0 && diffDays > 1) return 0;
    if (i === 0) {
      streak = 1;
    } else {
      const prevD = new Date(uniqueDays[i - 1] + 'T00:00:00');
      const gap = Math.round((prevD - d) / 86400000);
      if (gap === 1) streak++;
      else break;
    }
  }
  return streak;
}

// ----------------------------------------------------------------------------
// Dashboard Rendering
// ----------------------------------------------------------------------------
function renderDashboard() {
  const totalWorkouts = state.workouts.length;
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 86400000);
  const thisWeek = state.workouts.filter((w) => new Date(w.date) >= weekAgo).length;

  let totalVolKg = 0;
  state.workouts.forEach((w) => {
    totalVolKg += Number(w.totalVolumeKg) || 0;
  });

  const prs = computeExercisePRs();
  const streak = calculateStreak();

  $('kpi-workouts').textContent = totalWorkouts;
  $('kpi-workouts-sub').textContent = `${thisWeek} in last 7 days`;
  $('kpi-volume').textContent = formatVolume(totalVolKg);
  $('kpi-prs').textContent = prs.size;
  $('kpi-streak').textContent = `${streak}d`;
  $('kpi-last-workout').textContent = totalWorkouts
    ? `Last: ${new Date(state.workouts[0].date).toLocaleDateString()}`
    : 'No sessions yet';

  renderTopPRs(prs);
  renderWeeklyVolumeChart();
  renderMuscleSplitChart();
  populateProgressionDropdown();
  renderExerciseProgressChart();
}

function renderTopPRs(prs) {
  const list = $('top-prs-list');
  const items = [...prs.values()]
    .sort((a, b) => b.maxWeightKg - a.maxWeightKg)
    .slice(0, 8);

  if (!items.length) {
    list.innerHTML = `<p class="text-xs text-slate-500 py-8 text-center">Complete sets to unlock PR badges.</p>`;
    return;
  }

  list.innerHTML = items.map((pr) => `
    <div class="flex items-center justify-between p-2.5 rounded-xl bg-base border border-line">
      <div class="min-w-0 pr-2">
        <p class="text-xs font-bold text-white truncate">${escapeHtml(pr.name)}</p>
        <p class="text-[11px] text-slate-400">${escapeHtml(pr.muscle)} &middot; ${new Date(pr.date).toLocaleDateString()}</p>
      </div>
      <div class="text-right shrink-0">
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 text-xs font-extrabold">
          ${formatWeight(pr.maxWeightKg)} ${state.unit}
        </span>
        <p class="text-[10px] text-slate-400 mt-0.5">&times; ${pr.repsAtMax} reps</p>
      </div>
    </div>
  `).join('');
}

function renderWeeklyVolumeChart() {
  const ctx = $('chart-weekly-volume');
  if (!ctx) return;

  const weeks = [];
  const today = new Date();
  for (let i = 7; i >= 0; i--) {
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() - i * 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    weeks.push({
      label: `${start.getMonth() + 1}/${start.getDate()}`,
      start,
      end,
      vol: 0
    });
  }

  state.workouts.forEach((w) => {
    const d = new Date(w.date);
    const bucket = weeks.find((wk) => d >= wk.start && d < wk.end);
    if (bucket) {
      const v = Number(w.totalVolumeKg) || 0;
      bucket.vol += state.unit === 'lbs' ? v * 2.20462 : v;
    }
  });

  if (state.charts.weeklyVolume) state.charts.weeklyVolume.destroy();
  state.charts.weeklyVolume = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: weeks.map((w) => w.label),
      datasets: [{
        label: `Volume (${state.unit})`,
        data: weeks.map((w) => Math.round(w.vol)),
        backgroundColor: 'rgba(99, 102, 241, 0.75)',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        y: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8', font: { size: 11 } } }
      }
    }
  });
}

function renderMuscleSplitChart() {
  const ctx = $('chart-muscle-split');
  if (!ctx) return;

  const counts = {};
  state.workouts.forEach((w) => {
    (w.exercises || []).forEach((ex) => {
      const doneCount = (ex.sets || []).filter((s) => s.done).length;
      if (doneCount > 0) {
        const m = ex.muscle || 'Other';
        counts[m] = (counts[m] || 0) + doneCount;
      }
    });
  });

  const labels = Object.keys(counts);
  const values = Object.values(counts);

  if (state.charts.muscleSplit) state.charts.muscleSplit.destroy();
  state.charts.muscleSplit = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels.length ? labels : ['No Data'],
      datasets: [{
        data: values.length ? values : [1],
        backgroundColor: labels.length
          ? ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#38bdf8', '#a855f7', '#fb923c', '#14b8a6']
          : ['#1e293b'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#94a3b8', boxWidth: 10, font: { size: 11 } }
        }
      }
    }
  });
}

function populateProgressionDropdown() {
  const select = $('progression-exercise-select');
  const prevVal = select.value;
  const seen = new Map();

  state.workouts.forEach((w) => {
    (w.exercises || []).forEach((ex) => {
      if (!seen.has(ex.exerciseId)) seen.set(ex.exerciseId, ex.name);
    });
  });

  if (!seen.size) {
    select.innerHTML = `<option value="">Log a workout to view trends</option>`;
    return;
  }

  select.innerHTML = [...seen.entries()]
    .map(([id, name]) => `<option value="${escapeHtml(id)}">${escapeHtml(name)}</option>`)
    .join('');

  if (prevVal && seen.has(prevVal)) {
    select.value = prevVal;
  }
}

function renderExerciseProgressChart() {
  const ctx = $('chart-exercise-progress');
  if (!ctx) return;

  const exId = $('progression-exercise-select').value;
  const points = [];

  if (exId) {
    const asc = [...state.workouts].sort((a, b) => new Date(a.date) - new Date(b.date));
    asc.forEach((w) => {
      const ex = (w.exercises || []).find((e) => e.exerciseId === exId);
      if (!ex) return;
      const maxKg = Math.max(0, ...(ex.sets || []).filter((s) => s.done).map((s) => Number(s.weightKg) || 0));
      if (maxKg > 0) {
        points.push({
          label: new Date(w.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          weight: formatWeight(maxKg)
        });
      }
    });
  }

  if (state.charts.exerciseProgress) state.charts.exerciseProgress.destroy();
  state.charts.exerciseProgress = new Chart(ctx, {
    type: 'line',
    data: {
      labels: points.map((p) => p.label),
      datasets: [{
        label: `Max Weight (${state.unit})`,
        data: points.map((p) => p.weight),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.14)',
        fill: true,
        tension: 0.3,
        pointRadius: 4,
        pointBackgroundColor: '#10b981'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        y: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8', font: { size: 11 } } }
      }
    }
  });
}

// ----------------------------------------------------------------------------
// Active Workout Logger
// ----------------------------------------------------------------------------
function renderTemplates() {
  const grid = $('templates-grid');
  grid.innerHTML = WORKOUT_TEMPLATES.map((tpl) => {
    const names = tpl.exercises.map((id) => findExercise(id)?.name || id);
    return `
      <div class="card card-hover p-5 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 text-[11px] font-bold">${escapeHtml(tpl.tag)}</span>
            <span class="text-xs text-slate-400">${tpl.exercises.length} exercises</span>
          </div>
          <h4 class="text-base font-bold text-white mb-2">${escapeHtml(tpl.name)}</h4>
          <p class="text-xs text-slate-400 leading-relaxed line-clamp-3">${escapeHtml(names.join(' • '))}</p>
        </div>
        <button data-template-id="${escapeHtml(tpl.id)}" class="start-template-btn mt-4 w-full py-2 rounded-xl bg-panel2 hover:bg-indigo-600 border border-line text-xs font-bold text-white transition">
          Start Template
        </button>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.start-template-btn').forEach((btn) => {
    btn.addEventListener('click', () => startWorkout(btn.dataset.templateId));
  });
}

function startWorkout(templateId = null) {
  let title = 'Custom Workout';
  let exercises = [];

  if (templateId) {
    const tpl = WORKOUT_TEMPLATES.find((t) => t.id === templateId);
    if (tpl) {
      title = tpl.name;
      exercises = tpl.exercises.map((id) => {
        const ex = findExercise(id);
        return buildWorkoutExercise(ex || { id, name: id, muscle: 'Other' });
      });
    }
  }

  state.activeWorkout = {
    id: uid(),
    title,
    exercises,
    notes: ''
  };
  persistActiveWorkout();
  showActiveWorkoutUI();
  switchTab('workout');
}

function buildWorkoutExercise(ex) {
  const prevSets = getPreviousPerformance(ex.id);
  const defaultSets = prevSets.length
    ? prevSets.slice(0, 3).map((s) => ({
        type: s.type || 'normal',
        weightKg: s.weightKg || '',
        reps: s.reps || '',
        done: false
      }))
    : [
        { type: 'normal', weightKg: '', reps: '', done: false },
        { type: 'normal', weightKg: '', reps: '', done: false },
        { type: 'normal', weightKg: '', reps: '', done: false }
      ];

  return {
    exerciseId: ex.id,
    name: ex.name,
    muscle: ex.muscle || 'Other',
    subMuscle: getExerciseSubMuscle(ex),
    collapsed: false,
    sets: defaultSets
  };
}

function persistActiveWorkout() {
  if (state.activeWorkout) {
    localStorage.setItem(LS_KEYS.activeWorkout, JSON.stringify(state.activeWorkout));
  } else {
    localStorage.removeItem(LS_KEYS.activeWorkout);
  }
}

function restoreActiveWorkoutIfAny() {
  try {
    const saved = localStorage.getItem(LS_KEYS.activeWorkout);
    if (saved) {
      state.activeWorkout = JSON.parse(saved);
      showActiveWorkoutUI();
    }
  } catch (_) {}
}

function showActiveWorkoutUI() {
  $('workout-idle-view').classList.add('hidden');
  $('workout-active-view').classList.remove('hidden');
  $('sidebar-active-dot').classList.remove('hidden');

  $('active-workout-title').value = state.activeWorkout.title;
  $('active-workout-notes').value = state.activeWorkout.notes || '';

  renderActiveWorkoutExercises();
}

function renderActiveWorkoutExercises() {
  const container = $('active-exercises-list');
  if (!state.activeWorkout) return;

  const prs = computeExercisePRs();
  let totalVolKg = 0;
  let totalDoneSets = 0;

  state.activeWorkout.exercises.forEach((ex) => {
    ex.sets.forEach((s) => {
      if (s.done) {
        totalDoneSets++;
        totalVolKg += (Number(s.weightKg) || 0) * (Number(s.reps) || 0);
      }
    });
  });

  $('workout-volume-display').textContent = formatVolume(totalVolKg);
  $('workout-sets-display').textContent = totalDoneSets;

  if (!state.activeWorkout.exercises.length) {
    container.innerHTML = `
      <div class="card p-10 text-center">
        <p class="text-sm text-slate-400">No exercises added yet. Click <strong>Add Exercise</strong> below to begin logging sets.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = state.activeWorkout.exercises.map((ex, exIdx) => {
    const prevSets = getPreviousPerformance(ex.exerciseId);
    const pr = prs.get(ex.exerciseId);
    const prMaxKg = pr ? pr.maxWeightKg : 0;

    const rowsHtml = ex.sets.map((s, setIdx) => {
      const prev = prevSets[setIdx];
      const prevLabel = prev ? `${formatWeight(prev.weightKg)}×${prev.reps}` : '—';
      const displayWeight = s.weightKg === '' ? '' : formatWeight(s.weightKg);
      const isPR = s.done && Number(s.weightKg) > 0 && Number(s.weightKg) > prMaxKg;

      return `
        <tr class="border-t border-line/60 ${s.done ? 'set-row-done' : ''}">
          <td class="py-2 pl-3 pr-1 text-xs font-bold text-slate-400 w-10">${setIdx + 1}</td>
          <td class="py-2 px-1 w-24">
            <select data-ex="${exIdx}" data-set="${setIdx}" class="set-type-input bg-base border border-line rounded-lg px-1.5 py-1 text-[11px] font-semibold text-slate-200 w-full">
              <option value="normal" ${s.type === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="warmup" ${s.type === 'warmup' ? 'selected' : ''}>Warmup</option>
              <option value="drop" ${s.type === 'drop' ? 'selected' : ''}>Drop</option>
              <option value="failure" ${s.type === 'failure' ? 'selected' : ''}>Failure</option>
            </select>
          </td>
          <td class="py-2 px-2 text-xs text-slate-400 font-mono hidden sm:table-cell">${prevLabel}</td>
          <td class="py-2 px-1 w-28">
            <input data-ex="${exIdx}" data-set="${setIdx}" type="number" step="0.5" min="0" value="${displayWeight}" placeholder="0" class="set-weight-input w-full bg-base border border-line rounded-lg px-2.5 py-1.5 text-sm font-bold text-white text-center focus:outline-none focus:border-indigo-500" />
          </td>
          <td class="py-2 px-1 w-24">
            <input data-ex="${exIdx}" data-set="${setIdx}" type="number" min="0" value="${s.reps}" placeholder="0" class="set-reps-input w-full bg-base border border-line rounded-lg px-2.5 py-1.5 text-sm font-bold text-white text-center focus:outline-none focus:border-indigo-500" />
          </td>
          <td class="py-2 px-1 text-center w-20">
            <div class="inline-flex items-center gap-1.5">
              <button data-ex="${exIdx}" data-set="${setIdx}" class="toggle-set-done-btn w-8 h-8 rounded-lg flex items-center justify-center border transition ${
                s.done
                  ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                  : 'bg-base border-line text-slate-400 hover:border-emerald-500'
              }" title="Mark set complete">
                <i data-lucide="check" class="w-4 h-4"></i>
              </button>
              ${isPR ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-extrabold">PR</span>` : ''}
            </div>
          </td>
          <td class="py-2 pr-3 pl-1 text-right w-10">
            <button data-ex="${exIdx}" data-set="${setIdx}" class="remove-set-btn text-slate-500 hover:text-rose-400 p-1" title="Delete set">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    const doneCount = ex.sets.filter((s) => s.done).length;
    const allDone = ex.sets.length > 0 && doneCount === ex.sets.length;
    const isCollapsed = Boolean(ex.collapsed);
    const subMuscle = ex.subMuscle || getExerciseSubMuscle(ex);

    return `
      <div class="card overflow-hidden">
        <div data-ex="${exIdx}" class="toggle-ex-collapse-area cursor-pointer select-none px-4 py-3.5 bg-panel2/50 ${isCollapsed ? '' : 'border-b border-line'} flex items-center justify-between gap-2 hover:bg-panel2/80 transition">
          <div class="flex items-center gap-2.5 min-w-0">
            <i data-lucide="${isCollapsed ? 'chevron-right' : 'chevron-down'}" class="w-4 h-4 text-slate-400 shrink-0"></i>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-sm font-extrabold text-white truncate">${escapeHtml(ex.name)}</h4>
                ${allDone ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold text-emerald-300">&#10003; Completed (${doneCount}/${ex.sets.length})</span>` : `<span class="text-[11px] text-slate-400 font-semibold">${doneCount}/${ex.sets.length} sets</span>`}
                ${pr ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-[11px] font-bold text-amber-300">PR: ${formatWeight(pr.maxWeightKg)} ${state.unit} &times; ${pr.repsAtMax}</span>` : ''}
              </div>
              <p class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(subMuscle)} (${escapeHtml(ex.muscle)})${pr ? ` &middot; Set ${new Date(pr.date).toLocaleDateString()}` : ''}</p>
            </div>
          </div>
          <button data-ex="${exIdx}" class="remove-ex-btn shrink-0 text-slate-400 hover:text-rose-400 text-xs font-semibold flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-rose-500/10">
            <i data-lucide="x" class="w-4 h-4"></i> Remove
          </button>
        </div>

        <div class="${isCollapsed ? 'hidden' : ''}">
          <div class="overflow-x-auto">
            <table class="w-full text-left">
              <thead class="text-[10px] uppercase tracking-wider text-slate-400 bg-base/40">
                <tr>
                  <th class="py-2 pl-3 pr-1">Set</th>
                  <th class="py-2 px-1">Type</th>
                  <th class="py-2 px-2 hidden sm:table-cell">Previous</th>
                  <th class="py-2 px-1 text-center">Weight (${state.unit})</th>
                  <th class="py-2 px-1 text-center">Reps</th>
                  <th class="py-2 px-1 text-center">Done</th>
                  <th class="py-2 pr-3 pl-1"></th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>

          <div class="p-3 border-t border-line/60">
            <button data-ex="${exIdx}" class="add-set-btn w-full py-1.5 rounded-lg bg-base hover:bg-panel2 border border-line text-xs font-semibold text-indigo-300 transition">
              + Add Set
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  lucide.createIcons();
  bindActiveWorkoutEvents();
}

function bindActiveWorkoutEvents() {
  const container = $('active-exercises-list');

  container.querySelectorAll('.set-type-input').forEach((el) => {
    el.addEventListener('change', (e) => {
      const { ex, set } = e.target.dataset;
      state.activeWorkout.exercises[ex].sets[set].type = e.target.value;
      persistActiveWorkout();
    });
  });

  container.querySelectorAll('.set-weight-input').forEach((el) => {
    el.addEventListener('input', (e) => {
      const { ex, set } = e.target.dataset;
      const raw = e.target.value;
      state.activeWorkout.exercises[ex].sets[set].weightKg = raw === '' ? '' : toKg(raw);
      persistActiveWorkout();
      updateLiveVolumeHeader();
    });
  });

  container.querySelectorAll('.set-reps-input').forEach((el) => {
    el.addEventListener('input', (e) => {
      const { ex, set } = e.target.dataset;
      state.activeWorkout.exercises[ex].sets[set].reps = e.target.value === '' ? '' : Number(e.target.value);
      persistActiveWorkout();
      updateLiveVolumeHeader();
    });
  });

  container.querySelectorAll('.toggle-ex-collapse-area').forEach((area) => {
    area.addEventListener('click', (e) => {
      if (e.target.closest('.remove-ex-btn')) return;
      const exObj = state.activeWorkout.exercises[area.dataset.ex];
      exObj.collapsed = !exObj.collapsed;
      persistActiveWorkout();
      renderActiveWorkoutExercises();
    });
  });

  container.querySelectorAll('.toggle-set-done-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { ex, set } = btn.dataset;
      const exObj = state.activeWorkout.exercises[ex];
      const s = exObj.sets[set];
      s.done = !s.done;
      const allSetsDone = exObj.sets.length > 0 && exObj.sets.every((item) => item.done);
      if (allSetsDone) {
        exObj.collapsed = true;
      }
      persistActiveWorkout();
      renderActiveWorkoutExercises();
      if (s.done) {
        startRestTimer(90);
      }
    });
  });

  container.querySelectorAll('.add-set-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const exObj = state.activeWorkout.exercises[btn.dataset.ex];
      const last = exObj.sets[exObj.sets.length - 1];
      exObj.sets.push({
        type: 'normal',
        weightKg: last ? last.weightKg : '',
        reps: last ? last.reps : '',
        done: false
      });
      persistActiveWorkout();
      renderActiveWorkoutExercises();
    });
  });

  container.querySelectorAll('.remove-set-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { ex, set } = btn.dataset;
      state.activeWorkout.exercises[ex].sets.splice(set, 1);
      persistActiveWorkout();
      renderActiveWorkoutExercises();
    });
  });

  container.querySelectorAll('.remove-ex-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeWorkout.exercises.splice(btn.dataset.ex, 1);
      persistActiveWorkout();
      renderActiveWorkoutExercises();
    });
  });
}

function updateLiveVolumeHeader() {
  if (!state.activeWorkout) return;
  let vol = 0;
  let sets = 0;
  state.activeWorkout.exercises.forEach((ex) => {
    ex.sets.forEach((s) => {
      if (s.done) {
        sets++;
        vol += (Number(s.weightKg) || 0) * (Number(s.reps) || 0);
      }
    });
  });
  $('workout-volume-display').textContent = formatVolume(vol);
  $('workout-sets-display').textContent = sets;
}

async function finishWorkout() {
  if (!state.activeWorkout) return;
  const cleanedExercises = state.activeWorkout.exercises
    .map((ex) => ({
      ...ex,
      sets: ex.sets.filter((s) => s.done && ((Number(s.weightKg) || 0) > 0 || (Number(s.reps) || 0) > 0))
    }))
    .filter((ex) => ex.sets.length > 0);

  if (!cleanedExercises.length) {
    showToast('Mark at least one set as done before saving.', 'warning');
    return;
  }

  let totalVolumeKg = 0;
  let totalSets = 0;
  cleanedExercises.forEach((ex) => {
    ex.sets.forEach((s) => {
      totalSets++;
      totalVolumeKg += (Number(s.weightKg) || 0) * (Number(s.reps) || 0);
    });
  });

  const record = {
    id: state.activeWorkout.id,
    title: $('active-workout-title').value.trim() || 'Workout',
    date: new Date().toISOString(),
    totalVolumeKg: Number(totalVolumeKg.toFixed(2)),
    totalSets,
    notes: $('active-workout-notes').value.trim(),
    exercises: cleanedExercises
  };

  try {
    await saveWorkoutRecord(record);
    endActiveWorkoutSession();
    showToast('Workout saved!', 'success');
    switchTab('history');
  } catch (err) {
    console.error(err);
    showToast('Failed to save workout. Check connection.', 'error');
  }
}

function endActiveWorkoutSession() {
  state.activeWorkout = null;
  persistActiveWorkout();
  stopRestTimer();
  $('workout-active-view').classList.add('hidden');
  $('workout-idle-view').classList.remove('hidden');
  $('sidebar-active-dot').classList.add('hidden');
}

// ----------------------------------------------------------------------------
// Rest Timer
// ----------------------------------------------------------------------------
function startRestTimer(seconds) {
  stopRestTimer();
  state.restRemaining = seconds;
  $('rest-timer-bar').classList.remove('hidden');
  updateRestDisplay();

  state.restInterval = setInterval(() => {
    state.restRemaining--;
    if (state.restRemaining <= 0) {
      stopRestTimer();
      playBeep();
      showToast('Rest complete — time for your next set!', 'success');
    } else {
      updateRestDisplay();
    }
  }, 1000);
}

function updateRestDisplay() {
  const formatted = formatDuration(state.restRemaining);
  $('rest-countdown-display').textContent = formatted;
  $('rest-timer-btn-label').textContent = formatted;
}

function stopRestTimer() {
  if (state.restInterval) clearInterval(state.restInterval);
  state.restInterval = null;
  state.restRemaining = 0;
  $('rest-timer-bar').classList.add('hidden');
  $('rest-timer-btn-label').textContent = 'Rest';
}

// ----------------------------------------------------------------------------
// Exercise Library & Picker
// ----------------------------------------------------------------------------
function initExerciseFilters() {
  const muscleOptions = MUSCLE_GROUPS.map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('');
  const equipOptions = EQUIPMENT_TYPES.map((e) => `<option value="${escapeHtml(e)}">${escapeHtml(e)}</option>`).join('');

  $('exercise-muscle-filter').innerHTML = muscleOptions;
  $('exercise-equipment-filter').innerHTML = equipOptions;
  $('picker-muscle-filter').innerHTML = muscleOptions;

  $('custom-ex-muscle').innerHTML = MUSCLE_GROUPS.filter((m) => m !== 'All')
    .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`).join('');
  $('custom-ex-equipment').innerHTML = EQUIPMENT_TYPES.filter((e) => e !== 'All')
    .map((e) => `<option value="${escapeHtml(e)}">${escapeHtml(e)}</option>`).join('');
}

function renderExercisesLibrary() {
  const q = ($('exercise-search-input').value || '').toLowerCase().trim();
  const muscle = $('exercise-muscle-filter').value || 'All';
  const equip = $('exercise-equipment-filter').value || 'All';

  const all = getAllExercises();
  $('exercise-count-badge').textContent = all.length;

  const filtered = all.filter((e) => {
    const matchQ = !q || e.name.toLowerCase().includes(q) || e.muscle.toLowerCase().includes(q) || e.equipment.toLowerCase().includes(q);
    const matchM = muscle === 'All' || e.muscle === muscle;
    const matchE = equip === 'All' || e.equipment === equip;
    return matchQ && matchM && matchE;
  });

  const grid = $('exercises-grid');
  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full card p-10 text-center text-slate-400 text-sm">No exercises match your filters.</div>`;
    return;
  }

  const prs = computeExercisePRs();
  const activeIds = new Set((state.activeWorkout?.exercises || []).map((e) => e.exerciseId));

  grid.innerHTML = filtered.map((ex) => {
    const pr = prs.get(ex.id);
    const alreadyAdded = activeIds.has(ex.id);
    return `
    <div class="card card-hover p-4 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 text-[11px] font-bold">${escapeHtml(ex.muscle)}</span>
          <span class="text-[11px] text-slate-400">${escapeHtml(ex.equipment)}${ex.custom ? ' &middot; Custom' : ''}</span>
        </div>
        <div class="flex items-start justify-between gap-2 mb-1.5">
          <h4 class="text-sm font-bold text-white">${escapeHtml(ex.name)}</h4>
          ${pr ? `<span class="shrink-0 px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300">PR ${formatWeight(pr.maxWeightKg)}${state.unit}</span>` : ''}
        </div>
        <p class="text-xs text-slate-400 leading-relaxed">${escapeHtml(ex.cues || 'Focus on controlled form and full range of motion.')}</p>
      </div>
      <button data-ex-id="${escapeHtml(ex.id)}" ${alreadyAdded ? 'disabled' : ''} class="quick-add-ex-btn mt-4 w-full py-2 rounded-xl border text-xs font-semibold transition ${
        alreadyAdded
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 cursor-not-allowed'
          : 'bg-base hover:bg-indigo-600 border-line text-slate-200 hover:text-white'
      }">
        ${alreadyAdded ? '&#10003; In Active Workout' : '+ Add to Active Workout'}
      </button>
    </div>
  `;
  }).join('');

  grid.querySelectorAll('.quick-add-ex-btn:not([disabled])').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ex = findExercise(btn.dataset.exId);
      if (!ex) return;
      if (!state.activeWorkout) startWorkout(null);
      if (state.activeWorkout.exercises.some((e) => e.exerciseId === ex.id)) return;
      state.activeWorkout.exercises.forEach((e) => { e.collapsed = true; });
      state.activeWorkout.exercises.push(buildWorkoutExercise(ex));
      persistActiveWorkout();
      renderActiveWorkoutExercises();
      renderExercisesLibrary();
      const pr = computeExercisePRs().get(ex.id);
      const prText = pr ? ` • PR: ${formatWeight(pr.maxWeightKg)} ${state.unit} × ${pr.repsAtMax}` : '';
      showToast(`Added ${ex.name}${prText}`, 'success');
      switchTab('workout');
    });
  });
}

function renderPickerResults() {
  const q = ($('picker-search-input').value || '').toLowerCase().trim();
  const muscle = $('picker-muscle-filter').value || 'All';
  const addedIds = new Set((state.activeWorkout?.exercises || []).map((e) => e.exerciseId));
  const prs = computeExercisePRs();

  const filtered = getAllExercises().filter((e) => {
    if (addedIds.has(e.id)) return false;
    const matchQ = !q || e.name.toLowerCase().includes(q) || e.muscle.toLowerCase().includes(q);
    const matchM = muscle === 'All' || e.muscle === muscle;
    return matchQ && matchM;
  });

  const list = $('picker-results');
  if (!filtered.length) {
    list.innerHTML = `<p class="text-xs text-slate-400 text-center py-8">No available exercises match your search (exercises already in your workout are hidden).</p>`;
    return;
  }

  list.innerHTML = filtered.slice(0, 80).map((ex) => {
    const pr = prs.get(ex.id);
    return `
    <button data-ex-id="${escapeHtml(ex.id)}" class="picker-item-btn w-full text-left p-3 rounded-xl bg-base hover:bg-panel2 border border-line flex items-center justify-between gap-3 transition">
      <div class="min-w-0">
        <p class="text-sm font-bold text-white truncate">${escapeHtml(ex.name)}</p>
        <p class="text-xs text-slate-400">${escapeHtml(ex.muscle)} &middot; ${escapeHtml(ex.equipment)}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        ${pr ? `<span class="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-[11px] font-bold text-amber-300">PR: ${formatWeight(pr.maxWeightKg)} ${state.unit} &times; ${pr.repsAtMax}</span>` : ''}
        <span class="px-2.5 py-1 rounded-lg bg-indigo-600/20 text-indigo-300 text-xs font-bold">+ Add</span>
      </div>
    </button>
  `;
  }).join('');

  list.querySelectorAll('.picker-item-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ex = findExercise(btn.dataset.exId);
      if (!ex || !state.activeWorkout) return;
      state.activeWorkout.exercises.forEach((e) => { e.collapsed = true; });
      state.activeWorkout.exercises.push(buildWorkoutExercise(ex));
      persistActiveWorkout();
      renderActiveWorkoutExercises();
      renderExercisesLibrary();
      $('picker-modal').classList.add('hidden');
      const pr = prs.get(ex.id);
      const prText = pr ? ` • PR: ${formatWeight(pr.maxWeightKg)} ${state.unit} × ${pr.repsAtMax}` : '';
      showToast(`Added ${ex.name}${prText}`, 'success');
    });
  });
}

// ----------------------------------------------------------------------------
// Workout History + Export/Import
// ----------------------------------------------------------------------------
function renderHistory() {
  const container = $('history-list');
  if (!state.workouts.length) {
    container.innerHTML = `<div class="card p-10 text-center text-slate-400 text-sm">No workouts logged yet. Start your first session!</div>`;
    return;
  }

  container.innerHTML = state.workouts.map((w) => {
    const dateStr = new Date(w.date).toLocaleString(undefined, {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const exercisesHtml = (w.exercises || []).map((ex) => {
      const setsRows = (ex.sets || []).map((s, idx) => {
        const volKg = (Number(s.weightKg) || 0) * (Number(s.reps) || 0);
        return `
          <tr class="border-t border-line/50">
            <td class="py-1.5 px-3 text-slate-400">${idx + 1}</td>
            <td class="py-1.5 px-3 capitalize text-slate-300">${escapeHtml(s.type || 'normal')}</td>
            <td class="py-1.5 px-3 font-semibold text-white">${formatWeight(s.weightKg)} ${state.unit}</td>
            <td class="py-1.5 px-3 font-semibold text-white">${s.reps}</td>
            <td class="py-1.5 px-3 text-emerald-400">${formatVolume(volKg)}</td>
          </tr>
        `;
      }).join('');

      return `
        <div class="mt-3 rounded-xl bg-base border border-line overflow-hidden">
          <div class="px-3 py-2 bg-panel2/40 flex items-center justify-between">
            <span class="text-xs font-bold text-white">${escapeHtml(ex.name)}</span>
            <span class="text-[11px] text-slate-400">${escapeHtml(ex.muscle || '')}</span>
          </div>
          <table class="w-full text-left text-xs">
            <thead class="text-[10px] uppercase text-slate-500">
              <tr>
                <th class="py-1.5 px-3">Set</th>
                <th class="py-1.5 px-3">Type</th>
                <th class="py-1.5 px-3">Weight</th>
                <th class="py-1.5 px-3">Reps</th>
                <th class="py-1.5 px-3">Volume</th>
              </tr>
            </thead>
            <tbody>${setsRows}</tbody>
          </table>
        </div>
      `;
    }).join('');

    return `
      <div class="card p-5">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 class="text-base font-extrabold text-white">${escapeHtml(w.title)}</h3>
            <p class="text-xs text-slate-400 mt-0.5">${dateStr}</p>
          </div>
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-3 text-xs bg-base border border-line px-3 py-1.5 rounded-xl">
              <span class="text-emerald-400 font-bold">${formatVolume(w.totalVolumeKg || 0)}</span>
              <span class="text-slate-600">|</span>
              <span class="text-indigo-300 font-semibold">${w.totalSets || 0} sets</span>
            </div>
            <button data-workout-id="${escapeHtml(w.id)}" class="delete-workout-btn p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition" title="Delete workout">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
        ${w.notes ? `<p class="mt-2.5 text-xs text-slate-300 italic">"${escapeHtml(w.notes)}"</p>` : ''}
        ${exercisesHtml}
      </div>
    `;
  }).join('');

  lucide.createIcons();
  container.querySelectorAll('.delete-workout-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (confirm('Delete this workout permanently?')) {
        await deleteWorkoutRecord(btn.dataset.workoutId);
        showToast('Workout deleted', 'info');
      }
    });
  });
}

function exportCSV() {
  if (!state.workouts.length) {
    showToast('No workouts to export yet.', 'warning');
    return;
  }
  const rows = [['Date', 'Workout', 'Exercise', 'Muscle', 'Set', 'Type', `Weight (${state.unit})`, 'Reps', `Volume (${state.unit})`]];
  state.workouts.forEach((w) => {
    (w.exercises || []).forEach((ex) => {
      (ex.sets || []).forEach((s, idx) => {
        const wt = formatWeight(s.weightKg);
        const reps = Number(s.reps) || 0;
        rows.push([
          w.date.slice(0, 10),
          `"${(w.title || '').replace(/"/g, '""')}"`,
          `"${(ex.name || '').replace(/"/g, '""')}"`,
          ex.muscle || '',
          idx + 1,
          s.type || 'normal',
          wt,
          reps,
          Number((wt * reps).toFixed(1))
        ]);
      });
    });
  });
  const csv = rows.map((r) => r.join(',')).join('\n');
  downloadBlob(csv, `replog_workouts_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv');
}

function exportJSON() {
  const payload = {
    exportedAt: new Date().toISOString(),
    unit: state.unit,
    workouts: state.workouts,
    customExercises: state.customExercises,
    bodyMetrics: state.bodyMetrics
  };
  downloadBlob(JSON.stringify(payload, null, 2), `replog_backup_${new Date().toISOString().slice(0, 10)}.json`, 'application/json');
}

function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ----------------------------------------------------------------------------
// Body Metrics
// ----------------------------------------------------------------------------
function renderBodyMetrics() {
  document.querySelectorAll('.unit-label').forEach((el) => (el.textContent = state.unit));
  const tbody = $('metrics-table-body');

  if (!state.bodyMetrics.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="px-4 py-8 text-center text-slate-500">No body metrics logged yet.</td></tr>`;
  } else {
    tbody.innerHTML = state.bodyMetrics.map((m) => `
      <tr>
        <td class="px-4 py-3 font-semibold">${escapeHtml(m.date)}</td>
        <td class="px-4 py-3 font-bold text-white">${formatWeight(m.weightKg)} ${state.unit}</td>
        <td class="px-4 py-3">${m.bodyFat ? m.bodyFat + '%' : '—'}</td>
        <td class="px-4 py-3">${m.chest ? m.chest + ' cm' : '—'}</td>
        <td class="px-4 py-3">${m.waist ? m.waist + ' cm' : '—'}</td>
        <td class="px-4 py-3">${m.arms ? m.arms + ' cm' : '—'}</td>
        <td class="px-4 py-3">${m.thighs ? m.thighs + ' cm' : '—'}</td>
        <td class="px-4 py-3 text-right">
          <button data-metric-id="${escapeHtml(m.id)}" class="delete-metric-btn text-slate-400 hover:text-rose-400">Delete</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.delete-metric-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await deleteBodyMetricRecord(btn.dataset.metricId);
        showToast('Entry removed', 'info');
      });
    });
  }

  // Chart
  const ctx = $('chart-bodyweight');
  if (!ctx) return;
  const asc = [...state.bodyMetrics].sort((a, b) => new Date(a.date) - new Date(b.date));
  if (state.charts.bodyweight) state.charts.bodyweight.destroy();
  state.charts.bodyweight = new Chart(ctx, {
    type: 'line',
    data: {
      labels: asc.map((m) => m.date),
      datasets: [{
        label: `Bodyweight (${state.unit})`,
        data: asc.map((m) => formatWeight(m.weightKg)),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        fill: true,
        tension: 0.3,
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        y: { grid: { color: '#1e293b' }, ticks: { color: '#94a3b8', font: { size: 11 } } }
      }
    }
  });
}

// ----------------------------------------------------------------------------
// Today's Daily Track Report & Male/Female Targeted Body Map
// ----------------------------------------------------------------------------
function getLocalDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function updateGenderButtons() {
  const maleBtn = $('gender-male-btn');
  const femaleBtn = $('gender-female-btn');
  if (!maleBtn || !femaleBtn) return;

  maleBtn.className = state.gender === 'male'
    ? 'gender-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white transition'
    : 'gender-btn px-3 py-1.5 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition';
  femaleBtn.className = state.gender === 'female'
    ? 'gender-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white transition'
    : 'gender-btn px-3 py-1.5 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition';
}

async function setGender(gender) {
  state.gender = gender;
  localStorage.setItem('replog_gender', gender);
  updateGenderButtons();
  renderTodayReport();
  if (state.user && state.db) {
    try {
      await setDoc(doc(state.db, 'users', state.user.uid, 'profile', 'settings'), { gender }, { merge: true });
    } catch (_) {}
  }
}

function buildBodyAnatomySVG(gender, targetedSet) {
  const isFullBody = targetedSet.has('Full Body');
  const cls = (...muscles) => {
    if (isFullBody || muscles.some((m) => targetedSet.has(m))) return 'muscle-region targeted';
    return 'muscle-region';
  };

  const defs = `
    <defs>
      <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f1c29f" />
        <stop offset="50%" stop-color="#dea17b" />
        <stop offset="100%" stop-color="#c4815b" />
      </linearGradient>
    </defs>
  `;

  if (gender === 'female') {
    return `
      <div class="grid grid-cols-2 gap-4 w-full max-w-md mx-auto">
        <!-- FEMALE FRONT -->
        <div class="flex flex-col items-center">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Front</span>
          <svg viewBox="0 0 200 380" class="w-full max-w-[175px] h-auto" aria-label="Female Front Anatomy">
            ${defs}
            <!-- Head, Hair & Neck -->
            <ellipse cx="100" cy="30" rx="16" ry="20" class="body-skin" />
            <path d="M93 48 L107 48 L109 62 L91 62 Z" class="body-skin" />
            <!-- Realistic Female Body Silhouette (Skin) -->
            <path d="M70 64 Q100 58 130 64 Q142 68 144 84 L152 128 L160 172 L151 176 L140 132 L132 95 L122 128 Q119 144 134 176 Q137 195 130 258 L124 345 L110 345 L106 258 L102 195 L98 195 L94 258 L90 345 L76 345 L70 258 Q63 195 66 176 Q81 144 78 128 L68 95 L60 132 L49 176 L40 172 L48 128 L56 84 Q58 68 70 64 Z" class="body-skin" />

            <!-- SUB-MUSCLES (FRONT) -->
            <!-- Traps -->
            <path d="M84 58 L93 52 L93 64 L76 66 Z" class="${cls('Traps')}"><title>Traps</title></path>
            <path d="M116 58 L107 52 L107 64 L124 66 Z" class="${cls('Traps')}"><title>Traps</title></path>
            <!-- Side Delts -->
            <ellipse cx="62" cy="76" rx="7" ry="11" transform="rotate(14 62 76)" class="${cls('Side Delts', 'Shoulders')}"><title>Side Delts</title></ellipse>
            <ellipse cx="138" cy="76" rx="7" ry="11" transform="rotate(-14 138 76)" class="${cls('Side Delts', 'Shoulders')}"><title>Side Delts</title></ellipse>
            <!-- Front Delts -->
            <ellipse cx="70" cy="76" rx="7" ry="10" class="${cls('Front Delts', 'Shoulders')}"><title>Front Delts</title></ellipse>
            <ellipse cx="130" cy="76" rx="7" ry="10" class="${cls('Front Delts', 'Shoulders')}"><title>Front Delts</title></ellipse>
            <!-- Upper Chest -->
            <path d="M76 70 Q88 66 99 72 L99 81 L75 81 Z" class="${cls('Upper Chest', 'Chest')}"><title>Upper Chest</title></path>
            <path d="M124 70 Q112 66 101 72 L101 81 L125 81 Z" class="${cls('Upper Chest', 'Chest')}"><title>Upper Chest</title></path>
            <!-- Mid Chest -->
            <path d="M75 82 L99 82 L99 93 Q85 95 75 91 Z" class="${cls('Mid Chest', 'Chest')}"><title>Mid Chest</title></path>
            <path d="M125 82 L101 82 L101 93 Q115 95 125 91 Z" class="${cls('Mid Chest', 'Chest')}"><title>Mid Chest</title></path>
            <!-- Lower Chest -->
            <path d="M77 93 Q88 97 99 94 L99 101 Q87 103 78 99 Z" class="${cls('Lower Chest', 'Chest')}"><title>Lower Chest</title></path>
            <path d="M123 93 Q112 97 101 94 L101 101 Q113 103 122 99 Z" class="${cls('Lower Chest', 'Chest')}"><title>Lower Chest</title></path>
            <!-- Upper Abs -->
            <rect x="89" y="104" width="22" height="25" rx="6" class="${cls('Upper Abs', 'Abs & Core')}"><title>Upper Abs</title></rect>
            <!-- Lower Abs -->
            <path d="M90 131 L110 131 L107 158 Q100 164 93 158 Z" class="${cls('Lower Abs', 'Abs & Core')}"><title>Lower Abs</title></path>
            <!-- Obliques -->
            <path d="M79 112 L88 112 L89 152 L80 148 Z" class="${cls('Obliques', 'Abs & Core')}"><title>Obliques</title></path>
            <path d="M121 112 L112 112 L111 152 L120 148 Z" class="${cls('Obliques', 'Abs & Core')}"><title>Obliques</title></path>
            <!-- Biceps -->
            <ellipse cx="58" cy="108" rx="6.5" ry="17" transform="rotate(10 58 108)" class="${cls('Biceps')}"><title>Biceps</title></ellipse>
            <ellipse cx="142" cy="108" rx="6.5" ry="17" transform="rotate(-10 142 108)" class="${cls('Biceps')}"><title>Biceps</title></ellipse>
            <!-- Forearms -->
            <ellipse cx="50" cy="148" rx="5" ry="18" transform="rotate(12 50 148)" class="${cls('Forearms')}"><title>Forearms</title></ellipse>
            <ellipse cx="150" cy="148" rx="5" ry="18" transform="rotate(-12 150 148)" class="${cls('Forearms')}"><title>Forearms</title></ellipse>
            <!-- Quads -->
            <path d="M71 182 Q84 178 96 186 L93 254 L74 254 Z" class="${cls('Quads')}"><title>Quads</title></path>
            <path d="M129 182 Q116 178 104 186 L107 254 L126 254 Z" class="${cls('Quads')}"><title>Quads</title></path>
            <!-- Calves (front subtle) -->
            <path d="M76 266 L89 266 L87 332 L79 332 Z" class="${cls('Calves')}"><title>Calves</title></path>
            <path d="M124 266 L111 266 L113 332 L121 332 Z" class="${cls('Calves')}"><title>Calves</title></path>
          </svg>
        </div>

        <!-- FEMALE BACK -->
        <div class="flex flex-col items-center">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Back</span>
          <svg viewBox="0 0 200 380" class="w-full max-w-[175px] h-auto" aria-label="Female Back Anatomy">
            ${defs}
            <ellipse cx="100" cy="30" rx="16" ry="20" class="body-skin" />
            <path d="M93 48 L107 48 L109 62 L91 62 Z" class="body-skin" />
            <path d="M70 64 Q100 58 130 64 Q142 68 144 84 L152 128 L160 172 L151 176 L140 132 L132 95 L122 128 Q119 144 134 176 Q137 195 130 258 L124 345 L110 345 L106 258 L102 195 L98 195 L94 258 L90 345 L76 345 L70 258 Q63 195 66 176 Q81 144 78 128 L68 95 L60 132 L49 176 L40 172 L48 128 L56 84 Q58 68 70 64 Z" class="body-skin" />

            <!-- SUB-MUSCLES (BACK) -->
            <!-- Traps -->
            <path d="M84 58 L100 52 L116 58 L112 80 L100 88 L88 80 Z" class="${cls('Traps')}"><title>Traps</title></path>
            <!-- Rear Delts -->
            <ellipse cx="66" cy="76" rx="9" ry="11" class="${cls('Rear Delts', 'Shoulders')}"><title>Rear Delts</title></ellipse>
            <ellipse cx="134" cy="76" rx="9" ry="11" class="${cls('Rear Delts', 'Shoulders')}"><title>Rear Delts</title></ellipse>
            <!-- Lats -->
            <path d="M74 86 L88 86 L86 126 L77 120 Z" class="${cls('Lats', 'Back')}"><title>Lats</title></path>
            <path d="M126 86 L112 86 L114 126 L123 120 Z" class="${cls('Lats', 'Back')}"><title>Lats</title></path>
            <!-- Mid Back -->
            <rect x="89" y="88" width="22" height="32" rx="5" class="${cls('Mid Back', 'Back')}"><title>Mid Back</title></rect>
            <!-- Lower Back -->
            <path d="M86 123 L114 123 L112 146 L88 146 Z" class="${cls('Lower Back', 'Back')}"><title>Lower Back</title></path>
            <!-- Triceps -->
            <ellipse cx="58" cy="108" rx="6.5" ry="17" transform="rotate(10 58 108)" class="${cls('Triceps')}"><title>Triceps</title></ellipse>
            <ellipse cx="142" cy="108" rx="6.5" ry="17" transform="rotate(-10 142 108)" class="${cls('Triceps')}"><title>Triceps</title></ellipse>
            <!-- Forearms -->
            <ellipse cx="50" cy="148" rx="5" ry="18" transform="rotate(12 50 148)" class="${cls('Forearms')}"><title>Forearms</title></ellipse>
            <ellipse cx="150" cy="148" rx="5" ry="18" transform="rotate(-12 150 148)" class="${cls('Forearms')}"><title>Forearms</title></ellipse>
            <!-- Glutes -->
            <ellipse cx="84" cy="172" rx="15" ry="18" class="${cls('Glutes')}"><title>Glutes</title></ellipse>
            <ellipse cx="116" cy="172" rx="15" ry="18" class="${cls('Glutes')}"><title>Glutes</title></ellipse>
            <!-- Hamstrings -->
            <path d="M72 194 L95 194 L92 256 L75 256 Z" class="${cls('Hamstrings')}"><title>Hamstrings</title></path>
            <path d="M128 194 L105 194 L108 256 L125 256 Z" class="${cls('Hamstrings')}"><title>Hamstrings</title></path>
            <!-- Calves -->
            <ellipse cx="83" cy="296" rx="8.5" ry="30" class="${cls('Calves')}"><title>Calves</title></ellipse>
            <ellipse cx="117" cy="296" rx="8.5" ry="30" class="${cls('Calves')}"><title>Calves</title></ellipse>
          </svg>
        </div>
      </div>
    `;
  }

  // MALE (Realistic Anatomical Proportions)
  return `
    <div class="grid grid-cols-2 gap-4 w-full max-w-md mx-auto">
      <!-- MALE FRONT -->
      <div class="flex flex-col items-center">
        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Front</span>
        <svg viewBox="0 0 200 380" class="w-full max-w-[175px] h-auto" aria-label="Male Front Anatomy">
          ${defs}
          <!-- Head & Neck -->
          <ellipse cx="100" cy="28" rx="17" ry="21" class="body-skin" />
          <path d="M90 47 L110 47 L113 62 L87 62 Z" class="body-skin" />
          <!-- Realistic Male Body Silhouette (Skin) -->
          <path d="M62 64 Q100 56 138 64 Q152 68 154 86 L160 132 L166 178 L155 182 L145 136 L138 98 L128 140 L127 176 L130 258 L124 348 L109 348 L105 258 L102 192 L98 192 L95 258 L91 348 L76 348 L70 258 L73 176 L72 140 L62 98 L55 136 L45 182 L34 178 L40 132 L46 86 Q48 68 62 64 Z" class="body-skin" />

          <!-- SUB-MUSCLES (FRONT) -->
          <!-- Traps -->
          <path d="M82 58 L91 50 L91 64 L70 66 Z" class="${cls('Traps')}"><title>Traps</title></path>
          <path d="M118 58 L109 50 L109 64 L130 66 Z" class="${cls('Traps')}"><title>Traps</title></path>
          <!-- Side Delts -->
          <ellipse cx="54" cy="78" rx="8" ry="13" transform="rotate(10 54 78)" class="${cls('Side Delts', 'Shoulders')}"><title>Side Delts</title></ellipse>
          <ellipse cx="146" cy="78" rx="8" ry="13" transform="rotate(-10 146 78)" class="${cls('Side Delts', 'Shoulders')}"><title>Side Delts</title></ellipse>
          <!-- Front Delts -->
          <ellipse cx="64" cy="78" rx="8" ry="11" class="${cls('Front Delts', 'Shoulders')}"><title>Front Delts</title></ellipse>
          <ellipse cx="136" cy="78" rx="8" ry="11" class="${cls('Front Delts', 'Shoulders')}"><title>Front Delts</title></ellipse>
          <!-- Upper Chest -->
          <path d="M71 70 L99 72 L99 82 L71 81 Z" class="${cls('Upper Chest', 'Chest')}"><title>Upper Chest</title></path>
          <path d="M129 70 L101 72 L101 82 L129 81 Z" class="${cls('Upper Chest', 'Chest')}"><title>Upper Chest</title></path>
          <!-- Mid Chest -->
          <path d="M71 83 L99 83 L99 95 L72 94 Z" class="${cls('Mid Chest', 'Chest')}"><title>Mid Chest</title></path>
          <path d="M129 83 L101 83 L101 95 L128 94 Z" class="${cls('Mid Chest', 'Chest')}"><title>Mid Chest</title></path>
          <!-- Lower Chest -->
          <path d="M73 96 L99 96 L99 104 Q85 106 74 102 Z" class="${cls('Lower Chest', 'Chest')}"><title>Lower Chest</title></path>
          <path d="M127 96 L101 96 L101 104 Q115 106 126 102 Z" class="${cls('Lower Chest', 'Chest')}"><title>Lower Chest</title></path>
          <!-- Upper Abs -->
          <rect x="86" y="108" width="28" height="28" rx="6" class="${cls('Upper Abs', 'Abs & Core')}"><title>Upper Abs</title></rect>
          <!-- Lower Abs -->
          <path d="M87 138 L113 138 L110 168 Q100 174 90 168 Z" class="${cls('Lower Abs', 'Abs & Core')}"><title>Lower Abs</title></path>
          <!-- Obliques -->
          <path d="M74 114 L84 114 L85 162 L75 156 Z" class="${cls('Obliques', 'Abs & Core')}"><title>Obliques</title></path>
          <path d="M126 114 L116 114 L115 162 L125 156 Z" class="${cls('Obliques', 'Abs & Core')}"><title>Obliques</title></path>
          <!-- Biceps -->
          <ellipse cx="51" cy="112" rx="8.5" ry="19" transform="rotate(8 51 112)" class="${cls('Biceps')}"><title>Biceps</title></ellipse>
          <ellipse cx="149" cy="112" rx="8.5" ry="19" transform="rotate(-8 149 112)" class="${cls('Biceps')}"><title>Biceps</title></ellipse>
          <!-- Forearms -->
          <ellipse cx="44" cy="154" rx="6.5" ry="20" transform="rotate(10 44 154)" class="${cls('Forearms')}"><title>Forearms</title></ellipse>
          <ellipse cx="156" cy="154" rx="6.5" ry="20" transform="rotate(-10 156 154)" class="${cls('Forearms')}"><title>Forearms</title></ellipse>
          <!-- Quads -->
          <path d="M73 180 L97 184 L94 256 L73 256 Z" class="${cls('Quads')}"><title>Quads</title></path>
          <path d="M127 180 L103 184 L106 256 L127 256 Z" class="${cls('Quads')}"><title>Quads</title></path>
          <!-- Calves -->
          <path d="M76 266 L91 266 L88 336 L78 336 Z" class="${cls('Calves')}"><title>Calves</title></path>
          <path d="M124 266 L109 266 L112 336 L122 336 Z" class="${cls('Calves')}"><title>Calves</title></path>
        </svg>
      </div>

      <!-- MALE BACK -->
      <div class="flex flex-col items-center">
        <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Back</span>
        <svg viewBox="0 0 200 380" class="w-full max-w-[175px] h-auto" aria-label="Male Back Anatomy">
          ${defs}
          <ellipse cx="100" cy="28" rx="17" ry="21" class="body-skin" />
          <path d="M90 47 L110 47 L113 62 L87 62 Z" class="body-skin" />
          <path d="M62 64 Q100 56 138 64 Q152 68 154 86 L160 132 L166 178 L155 182 L145 136 L138 98 L128 140 L127 176 L130 258 L124 348 L109 348 L105 258 L102 192 L98 192 L95 258 L91 348 L76 348 L70 258 L73 176 L72 140 L62 98 L55 136 L45 182 L34 178 L40 132 L46 86 Q48 68 62 64 Z" class="body-skin" />

          <!-- SUB-MUSCLES (BACK) -->
          <!-- Traps -->
          <path d="M80 58 L100 50 L120 58 L115 84 L100 94 L85 84 Z" class="${cls('Traps')}"><title>Traps</title></path>
          <!-- Rear Delts -->
          <ellipse cx="59" cy="78" rx="10" ry="13" class="${cls('Rear Delts', 'Shoulders')}"><title>Rear Delts</title></ellipse>
          <ellipse cx="141" cy="78" rx="10" ry="13" class="${cls('Rear Delts', 'Shoulders')}"><title>Rear Delts</title></ellipse>
          <!-- Lats -->
          <path d="M68 88 L86 88 L84 134 L73 126 Z" class="${cls('Lats', 'Back')}"><title>Lats</title></path>
          <path d="M132 88 L114 88 L116 134 L127 126 Z" class="${cls('Lats', 'Back')}"><title>Lats</title></path>
          <!-- Mid Back -->
          <rect x="87" y="92" width="26" height="34" rx="5" class="${cls('Mid Back', 'Back')}"><title>Mid Back</title></rect>
          <!-- Lower Back -->
          <path d="M84 128 L116 128 L114 154 L86 154 Z" class="${cls('Lower Back', 'Back')}"><title>Lower Back</title></path>
          <!-- Triceps -->
          <ellipse cx="51" cy="112" rx="8.5" ry="19" transform="rotate(8 51 112)" class="${cls('Triceps')}"><title>Triceps</title></ellipse>
          <ellipse cx="149" cy="112" rx="8.5" ry="19" transform="rotate(-8 149 112)" class="${cls('Triceps')}"><title>Triceps</title></ellipse>
          <!-- Forearms -->
          <ellipse cx="44" cy="154" rx="6.5" ry="20" transform="rotate(10 44 154)" class="${cls('Forearms')}"><title>Forearms</title></ellipse>
          <ellipse cx="156" cy="154" rx="6.5" ry="20" transform="rotate(-10 156 154)" class="${cls('Forearms')}"><title>Forearms</title></ellipse>
          <!-- Glutes -->
          <ellipse cx="86" cy="174" rx="14" ry="16" class="${cls('Glutes')}"><title>Glutes</title></ellipse>
          <ellipse cx="114" cy="174" rx="14" ry="16" class="${cls('Glutes')}"><title>Glutes</title></ellipse>
          <!-- Hamstrings -->
          <path d="M73 194 L96 194 L93 258 L75 258 Z" class="${cls('Hamstrings')}"><title>Hamstrings</title></path>
          <path d="M127 194 L104 194 L107 258 L125 258 Z" class="${cls('Hamstrings')}"><title>Hamstrings</title></path>
          <!-- Calves -->
          <ellipse cx="84" cy="298" rx="9.5" ry="32" class="${cls('Calves')}"><title>Calves</title></ellipse>
          <ellipse cx="116" cy="298" rx="9.5" ry="32" class="${cls('Calves')}"><title>Calves</title></ellipse>
        </svg>
      </div>
    </div>
  `;
}

function renderTodayReport() {
  const dateLabel = $('today-date-label');
  if (!dateLabel) return;

  const today = new Date();
  const todayKey = getLocalDateKey(today);
  dateLabel.textContent = today.toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });

  // Gather today's saved workouts + completed sets from any active workout
  const todaySaved = state.workouts.filter((w) => getLocalDateKey(new Date(w.date)) === todayKey);
  const muscleCounts = new Map();
  const exerciseMap = new Map(); // exerciseId -> { name, muscle, setsCount, maxKg, volKg }
  let totalSets = 0;
  let totalVolKg = 0;
  let hasLiveSets = false;

  const ingestExercise = (ex, onlyDone = false) => {
    const sets = onlyDone ? (ex.sets || []).filter((s) => s.done) : (ex.sets || []);
    if (!sets.length) return;
    if (onlyDone) hasLiveSets = true;

    const muscle = ex.muscle || 'Other';
    const subMuscle = ex.subMuscle || getExerciseSubMuscle(ex);
    muscleCounts.set(subMuscle, (muscleCounts.get(subMuscle) || 0) + sets.length);

    const existing = exerciseMap.get(ex.exerciseId) || {
      name: ex.name,
      muscle,
      subMuscle,
      setsCount: 0,
      maxKg: 0,
      volKg: 0
    };

    sets.forEach((s) => {
      const wt = Number(s.weightKg) || 0;
      const reps = Number(s.reps) || 0;
      totalSets++;
      totalVolKg += wt * reps;
      existing.setsCount++;
      existing.volKg += wt * reps;
      if (wt > existing.maxKg) existing.maxKg = wt;
    });

    exerciseMap.set(ex.exerciseId, existing);
  };

  todaySaved.forEach((w) => (w.exercises || []).forEach((ex) => ingestExercise(ex, false)));
  if (state.activeWorkout) {
    (state.activeWorkout.exercises || []).forEach((ex) => ingestExercise(ex, true));
  }

  $('today-live-badge').classList.toggle('hidden', !hasLiveSets);
  $('today-kpi-muscles').textContent = muscleCounts.size;
  $('today-kpi-exercises').textContent = exerciseMap.size;
  $('today-kpi-sets').textContent = totalSets;
  $('today-kpi-volume').textContent = formatVolume(totalVolKg);

  // Reset selection if the previously selected exercise is no longer in today's list
  if (state.selectedTodayExerciseId && !exerciseMap.has(state.selectedTodayExerciseId)) {
    state.selectedTodayExerciseId = null;
  }

  const selectedEx = state.selectedTodayExerciseId ? exerciseMap.get(state.selectedTodayExerciseId) : null;
  const targetedSet = selectedEx ? new Set([selectedEx.subMuscle]) : new Set(muscleCounts.keys());

  // Update Body Map subtitle, reset button, and Cardio badge
  const mapSubtitle = $('today-map-subtitle');
  const resetBtn = $('today-reset-filter-btn');
  if (selectedEx) {
    mapSubtitle.innerHTML = `Showing <strong class="text-red-400">${escapeHtml(selectedEx.subMuscle)}</strong> for ${escapeHtml(selectedEx.name)}`;
    resetBtn.classList.remove('hidden');
  } else {
    mapSubtitle.textContent = 'Highlighted areas show all sub-muscles trained today';
    resetBtn.classList.add('hidden');
  }
  $('today-cardio-badge').classList.toggle('hidden', !targetedSet.has('Cardio'));

  // Render Body Anatomy SVG
  $('body-anatomy-container').innerHTML = buildBodyAnatomySVG(state.gender, targetedSet);

  // Render Targeted Muscle Pills
  const pillsEl = $('today-muscle-pills');
  if (!muscleCounts.size) {
    pillsEl.innerHTML = `<span class="text-xs text-slate-500">No muscles targeted yet today.</span>`;
  } else {
    pillsEl.innerHTML = [...muscleCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([muscle, count]) => {
        const isHighlighted = !selectedEx || selectedEx.subMuscle === muscle;
        return `
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition ${
            isHighlighted
              ? 'bg-red-500/15 border-red-500/40 text-red-300'
              : 'bg-base border-line text-slate-500 opacity-60'
          }">
            ${escapeHtml(muscle)}
            <span class="text-[10px] opacity-80 font-semibold">${count} ${count === 1 ? 'set' : 'sets'}</span>
          </span>
        `;
      }).join('');
  }

  // Render Exercise-Wise Targeted Muscles Breakdown
  const breakdownEl = $('today-exercises-breakdown');
  const exEntries = [...exerciseMap.entries()];
  if (!exEntries.length) {
    breakdownEl.innerHTML = `<div class="py-12 text-center text-xs text-slate-500">No sets completed today yet. Start a workout to see your daily report!</div>`;
  } else {
    breakdownEl.innerHTML = exEntries.map(([exId, item]) => {
      const isSelected = state.selectedTodayExerciseId === exId;
      return `
        <button type="button" data-today-ex-id="${escapeHtml(exId)}" class="today-ex-item w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 transition ${
          isSelected
            ? 'bg-indigo-500/15 border-indigo-500 shadow-md shadow-indigo-500/15'
            : 'bg-base border-line hover:border-slate-600 hover:bg-panel2/50'
        }">
          <div class="min-w-0">
            <p class="text-xs font-bold text-white truncate">${escapeHtml(item.name)}</p>
            <div class="flex flex-wrap items-center gap-1.5 mt-1">
              <span class="inline-flex items-center px-2 py-0.5 rounded-md bg-red-500/15 border border-red-500/35 text-[10px] font-bold text-red-300">
                ${escapeHtml(item.subMuscle)}
              </span>
              <span class="text-[11px] text-slate-400">${item.setsCount} ${item.setsCount === 1 ? 'set' : 'sets'}</span>
            </div>
          </div>
          <div class="text-right shrink-0">
            <p class="text-xs font-extrabold text-emerald-400">${formatVolume(item.volKg)}</p>
            ${item.maxKg > 0 ? `<p class="text-[10px] text-slate-400">Top: ${formatWeight(item.maxKg)} ${state.unit}</p>` : ''}
          </div>
        </button>
      `;
    }).join('');

    breakdownEl.querySelectorAll('.today-ex-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.todayExId;
        state.selectedTodayExerciseId = state.selectedTodayExerciseId === id ? null : id;
        renderTodayReport();
      });
    });
  }

  lucide.createIcons();
}

// ----------------------------------------------------------------------------
// Navigation & Unit Switching
// ----------------------------------------------------------------------------
function switchTab(tabName) {
  document.querySelectorAll('.tab-panel').forEach((el) => el.classList.add('hidden'));
  const target = $(`tab-${tabName}`);
  if (target) target.classList.remove('hidden');

  document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });

  if (tabName === 'dashboard') renderDashboard();
  if (tabName === 'today') renderTodayReport();
  if (tabName === 'exercises') renderExercisesLibrary();
  if (tabName === 'history') renderHistory();
  if (tabName === 'metrics') renderBodyMetrics();
}

function setUnit(unit) {
  state.unit = unit;
  localStorage.setItem('replog_unit', unit);

  $('unit-kg-btn').className = unit === 'kg'
    ? 'unit-btn px-2.5 py-1 text-xs font-bold rounded-md bg-indigo-600 text-white'
    : 'unit-btn px-2.5 py-1 text-xs font-bold rounded-md text-slate-400 hover:text-white';
  $('unit-lbs-btn').className = unit === 'lbs'
    ? 'unit-btn px-2.5 py-1 text-xs font-bold rounded-md bg-indigo-600 text-white'
    : 'unit-btn px-2.5 py-1 text-xs font-bold rounded-md text-slate-400 hover:text-white';
  $('mobile-unit-toggle').textContent = unit;

  renderAll();
  if (state.activeWorkout) renderActiveWorkoutExercises();
}

function renderAll() {
  renderDashboard();
  renderTodayReport();
  renderExercisesLibrary();
  renderHistory();
  renderBodyMetrics();
}

// ----------------------------------------------------------------------------
// Event Listeners & Boot
// ----------------------------------------------------------------------------
function bindGlobalEvents() {
  // Tabs
  document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Units
  $('unit-kg-btn').addEventListener('click', () => setUnit('kg'));
  $('unit-lbs-btn').addEventListener('click', () => setUnit('lbs'));
  $('mobile-unit-toggle').addEventListener('click', () => setUnit(state.unit === 'kg' ? 'lbs' : 'kg'));

  // Auth modal
  $('auth-action-btn').addEventListener('click', openAuthModal);
  $('mobile-auth-btn').addEventListener('click', openAuthModal);
  $('close-auth-modal').addEventListener('click', closeAuthModal);

  $('toggle-auth-mode-btn').addEventListener('click', () => {
    state.authMode = state.authMode === 'signin' ? 'signup' : 'signin';
    $('auth-modal-title').textContent = state.authMode === 'signin' ? 'Sign In to RepLog' : 'Create RepLog Account';
    $('auth-submit-btn').textContent = state.authMode === 'signin' ? 'Sign In' : 'Create Account';
    $('toggle-auth-mode-btn').textContent = state.authMode === 'signin' ? 'Need an account? Sign Up' : 'Already have an account? Sign In';
  });

  $('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('auth-error-msg');
    errEl.classList.add('hidden');
    if (!state.firebaseReady || !state.auth) {
      errEl.textContent = 'Firebase is not configured yet. Add your config to firebase-config.js.';
      errEl.classList.remove('hidden');
      return;
    }
    const email = $('auth-email').value.trim();
    const password = $('auth-password').value;
    try {
      if (state.authMode === 'signin') {
        await signInWithEmailAndPassword(state.auth, email, password);
      } else {
        await createUserWithEmailAndPassword(state.auth, email, password);
      }
      closeAuthModal();
    } catch (err) {
      errEl.textContent = err.message.replace('Firebase: ', '');
      errEl.classList.remove('hidden');
    }
  });

  $('google-signin-btn').addEventListener('click', async () => {
    const errEl = $('auth-error-msg');
    errEl.classList.add('hidden');
    if (!state.firebaseReady || !state.auth) {
      errEl.textContent = 'Firebase is not configured yet. Add your config to firebase-config.js.';
      errEl.classList.remove('hidden');
      return;
    }
    try {
      await signInWithPopup(state.auth, new GoogleAuthProvider());
      closeAuthModal();
    } catch (err) {
      errEl.textContent = err.message.replace('Firebase: ', '');
      errEl.classList.remove('hidden');
    }
  });

  $('reset-password-btn').addEventListener('click', async () => {
    const email = $('auth-email').value.trim();
    if (!state.firebaseReady || !state.auth) return;
    if (!email) {
      showToast('Enter your email above first.', 'warning');
      return;
    }
    try {
      await sendPasswordResetEmail(state.auth, email);
      showToast('Password reset email sent!', 'success');
    } catch (err) {
      showToast(err.message.replace('Firebase: ', ''), 'error');
    }
  });

  // Dashboard quick start & chart dropdown
  $('quick-start-workout-btn').addEventListener('click', () => switchTab('workout'));
  $('today-log-workout-btn').addEventListener('click', () => switchTab('workout'));
  $('gender-male-btn').addEventListener('click', () => setGender('male'));
  $('gender-female-btn').addEventListener('click', () => setGender('female'));
  $('today-reset-filter-btn').addEventListener('click', () => {
    state.selectedTodayExerciseId = null;
    renderTodayReport();
  });
  $('progression-exercise-select').addEventListener('change', renderExerciseProgressChart);

  // Workout controls
  $('start-blank-workout-btn').addEventListener('click', () => startWorkout(null));
  $('active-workout-title').addEventListener('input', (e) => {
    if (state.activeWorkout) {
      state.activeWorkout.title = e.target.value;
      persistActiveWorkout();
    }
  });
  $('active-workout-notes').addEventListener('input', (e) => {
    if (state.activeWorkout) {
      state.activeWorkout.notes = e.target.value;
      persistActiveWorkout();
    }
  });
  $('finish-workout-btn').addEventListener('click', finishWorkout);
  $('cancel-workout-btn').addEventListener('click', () => {
    if (confirm('Discard this active workout?')) {
      endActiveWorkoutSession();
      showToast('Workout discarded', 'info');
    }
  });

  // Rest timer modal & bar
  $('open-rest-timer-btn').addEventListener('click', () => $('rest-modal').classList.remove('hidden'));
  $('close-rest-modal').addEventListener('click', () => $('rest-modal').classList.add('hidden'));
  document.querySelectorAll('.rest-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      startRestTimer(Number(btn.dataset.restSec));
      $('rest-modal').classList.add('hidden');
    });
  });
  document.querySelectorAll('.rest-delta-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.restRemaining = Math.max(5, state.restRemaining + Number(btn.dataset.restDelta));
      updateRestDisplay();
    });
  });
  $('stop-rest-timer-btn').addEventListener('click', stopRestTimer);

  // Exercise picker modal
  $('add-exercise-to-workout-btn').addEventListener('click', () => {
    $('picker-search-input').value = '';
    $('picker-muscle-filter').value = 'All';
    renderPickerResults();
    $('picker-modal').classList.remove('hidden');
  });
  $('close-picker-modal').addEventListener('click', () => $('picker-modal').classList.add('hidden'));
  $('picker-search-input').addEventListener('input', renderPickerResults);
  $('picker-muscle-filter').addEventListener('change', renderPickerResults);

  // Library filters
  $('exercise-search-input').addEventListener('input', renderExercisesLibrary);
  $('exercise-muscle-filter').addEventListener('change', renderExercisesLibrary);
  $('exercise-equipment-filter').addEventListener('change', renderExercisesLibrary);

  // Custom Exercise modal
  $('open-custom-exercise-modal-btn').addEventListener('click', () => $('custom-exercise-modal').classList.remove('hidden'));
  $('close-custom-exercise-modal').addEventListener('click', () => $('custom-exercise-modal').classList.add('hidden'));
  $('custom-exercise-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ex = {
      id: 'custom-' + uid(),
      name: $('custom-ex-name').value.trim(),
      muscle: $('custom-ex-muscle').value,
      equipment: $('custom-ex-equipment').value,
      difficulty: 'Custom',
      cues: $('custom-ex-cues').value.trim(),
      custom: true
    };
    await saveCustomExerciseRecord(ex);
    e.target.reset();
    $('custom-exercise-modal').classList.add('hidden');
    showToast(`Created "${ex.name}"`, 'success');
  });

  // Export / Import
  $('export-csv-btn').addEventListener('click', exportCSV);
  $('export-json-btn').addEventListener('click', exportJSON);
  $('import-json-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (Array.isArray(data.workouts)) {
        for (const w of data.workouts) await saveWorkoutRecord(w);
      }
      if (Array.isArray(data.customExercises)) {
        for (const ex of data.customExercises) await saveCustomExerciseRecord(ex);
      }
      if (Array.isArray(data.bodyMetrics)) {
        for (const m of data.bodyMetrics) await saveBodyMetricRecord(m);
      }
      showToast('Backup imported successfully!', 'success');
    } catch (err) {
      showToast('Invalid JSON backup file.', 'error');
    }
    e.target.value = '';
  });

  // Body Metrics Form
  $('metric-date').value = new Date().toISOString().slice(0, 10);
  $('metrics-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const record = {
      id: uid(),
      date: $('metric-date').value,
      weightKg: toKg($('metric-weight').value),
      bodyFat: $('metric-bf').value ? Number($('metric-bf').value) : null,
      chest: $('metric-chest').value ? Number($('metric-chest').value) : null,
      waist: $('metric-waist').value ? Number($('metric-waist').value) : null,
      arms: $('metric-arms').value ? Number($('metric-arms').value) : null,
      thighs: $('metric-thighs').value ? Number($('metric-thighs').value) : null
    };
    await saveBodyMetricRecord(record);
    $('metric-weight').value = '';
    $('metric-bf').value = '';
    $('metric-chest').value = '';
    $('metric-waist').value = '';
    $('metric-arms').value = '';
    $('metric-thighs').value = '';
    showToast('Body check-in saved!', 'success');
  });
}

// Boot
document.addEventListener('DOMContentLoaded', () => {
  initExerciseFilters();
  renderTemplates();
  bindGlobalEvents();
  updateGenderButtons();
  setUnit(state.unit);
  restoreActiveWorkoutIfAny();
  initFirebase();
  lucide.createIcons();
});
