/* =====================================================================
   IronLog – Workout Progress Tracker
   Vanilla JS (ES2020+) + Firebase v10 Modular SDK (via CDN) + Chart.js

   DAFTAR ISI
   1. Konfigurasi Firebase & konstanta
   2. Utilitas (format, toast, modal, loading)
   3. Lapisan data (Firestore real-time  <->  Mode Demo localStorage)
   4. Autentikasi (Email/Password, Tamu, Demo)
   5. Perhitungan statistik (volume, streak, PR)
   6. Render: Dashboard, Riwayat, Rekor, Body Metrics
   7. Workout Logger
   8. Rest Timer
   9. Navigasi, event binding, dan boot
   10. Menu Belajar (perpustakaan gerakan, video, tips)
   ===================================================================== */
import { EXERCISES, GENERAL_TIPS } from './exercises.js';

/* =====================================================================
   1. KONFIGURASI FIREBASE
   ---------------------------------------------------------------------
   CARA MENGISI KREDENSIAL:
   1) Buka https://console.firebase.google.com  ->  "Add project".
   2) Project settings (ikon roda gigi) -> "Your apps" -> klik ikon Web (</>)
      -> daftarkan app -> salin nilai firebaseConfig ke bawah ini.
   3) Menu Build -> Authentication -> "Get started" -> tab "Sign-in method":
        - aktifkan "Email/Password"
        - aktifkan "Anonymous" (untuk tombol Tamu)
   4) Menu Build -> Firestore Database -> "Create database".
      Lalu pada tab "Rules" tempel aturan berikut agar data privat per-user:

        rules_version = '2';
        service cloud.firestore {
          match /databases/{database}/documents {
            match /users/{userId}/{document=**} {
              allow read, write: if request.auth != null && request.auth.uid == userId;
            }
          }
        }

   5) Jalankan lewat server lokal (BUKAN file://), mis.:
        npx serve .      atau      python3 -m http.server 8080
      Pastikan domain (localhost) ada di Authentication -> Settings -> Authorized domains.

   Struktur data:  users/{uid}/workouts/{id}   dan   users/{uid}/metrics/{id}
   ===================================================================== */
const firebaseConfig = {
  apiKey: "AIzaSyCx2USP3rTCumKS84TYFmUuhK-dXvxuqIc",
  authDomain: "personal-blog-1263b.firebaseapp.com",
  projectId: "personal-blog-1263b",
  storageBucket: "personal-blog-1263b.appspot.com",
  messagingSenderId: "552297105695",
  appId: "1:552297105695:web:e7733b857abe4d3e7e882a",
  measurementId: "G-H8EH3HZY84"
};

const FIREBASE_VERSION = '10.14.1';
const IS_FIREBASE_CONFIGURED = !!firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('ISI_');

const WEEKLY_GOAL = 4; // target sesi per minggu

const CATEGORIES = {
  Chest:     { label: 'Chest',     icon: 'heart-pulse',    cls: 'text-rose-300 bg-rose-500/10 border-rose-500/30' },
  Back:      { label: 'Back',      icon: 'move-vertical',  cls: 'text-sky-300 bg-sky-500/10 border-sky-500/30' },
  Legs:      { label: 'Legs',      icon: 'footprints',     cls: 'text-violet-300 bg-violet-500/10 border-violet-500/30' },
  Shoulders: { label: 'Shoulders', icon: 'mountain',       cls: 'text-amber-300 bg-amber-500/10 border-amber-500/30' },
  Arms:      { label: 'Arms',      icon: 'biceps-flexed',  cls: 'text-orange-300 bg-orange-500/10 border-orange-500/30' },
  Cardio:    { label: 'Cardio',    icon: 'activity',       cls: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30' },
};

const COMMON_EXERCISES = [
  'Bench Press', 'Incline Dumbbell Press', 'Chest Fly', 'Push Up', 'Dips',
  'Deadlift', 'Barbell Row', 'Lat Pulldown', 'Pull Up', 'Seated Cable Row',
  'Squat', 'Leg Press', 'Romanian Deadlift', 'Lunges', 'Leg Curl', 'Calf Raise',
  'Overhead Press', 'Lateral Raise', 'Face Pull', 'Rear Delt Fly',
  'Barbell Curl', 'Hammer Curl', 'Triceps Pushdown', 'Skull Crusher',
  'Treadmill', 'Cycling', 'Rowing Machine', 'Jump Rope',
];

const MAIN_LIFTS = [
  { id: 'bench',    label: 'Bench Press',    test: (k) => /bench/.test(k) },
  { id: 'squat',    label: 'Squat',          test: (k) => /squat/.test(k) && !/split|bulgarian|hack/.test(k) },
  { id: 'deadlift', label: 'Deadlift',       test: (k) => /deadlift/.test(k) && !/romanian|rdl|stiff/.test(k) },
  { id: 'ohp',      label: 'Overhead Press', test: (k) => /overhead|ohp|military/.test(k) },
];

const NAV = [
  { id: 'dashboard', icon: 'layout-dashboard', label: 'Dashboard' },
  { id: 'log',       icon: 'dumbbell',         label: 'Catat' },
  { id: 'timer',     icon: 'timer',            label: 'Timer' },
  { id: 'records',   icon: 'trophy',           label: 'Rekor' },
  { id: 'history',   icon: 'history',          label: 'Riwayat' },
  { id: 'body',      icon: 'scale',            label: 'Tubuh' },
];
NAV.splice(3, 0, { id: 'learn', icon: 'graduation-cap', label: 'Belajar' }); // menu tutorial & tips
NAV[0].short = 'Home'; // label pendek untuk navigasi bawah (mobile)
const VIEW_IDS = NAV.map((n) => n.id);

/* =====================================================================
   2. UTILITAS
   ===================================================================== */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const refreshIcons = () => { if (window.lucide) window.lucide.createIcons(); };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const fmtNum = (n, d = 1) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: d, minimumFractionDigits: 0 }).format(n);
const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; // tanggal LOKAL (bukan UTC)
const todayStr = () => toDateStr(new Date());
const parseDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmtDate = (s) => parseDate(s).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const fmtShort = (s) => { const [, m, d] = s.split('-'); return `${d}/${m}`; };
const normName = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const withTimeout = (p, ms = 7000) => Promise.race([p, new Promise((r) => setTimeout(() => r('timeout'), ms))]);
const genId = () => 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Senin sebagai awal minggu */
function mondayKey(date) {
  const x = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return toDateStr(x);
}

/* ---------- Preferensi (localStorage) ---------- */
const prefs = (() => {
  try { return { autoRest: true, sound: true, ...JSON.parse(localStorage.getItem('wpt_prefs') || '{}') }; }
  catch { return { autoRest: true, sound: true }; }
})();
const savePrefs = () => { try { localStorage.setItem('wpt_prefs', JSON.stringify(prefs)); } catch { /* abaikan */ } };

/* ---------- Toast ---------- */
function toast(message, type = 'success', duration = 3200) {
  const cfg = {
    success: { icon: 'check-circle-2', text: 'text-emerald-400', bar: 'bg-emerald-500' },
    error:   { icon: 'alert-circle',   text: 'text-rose-400',    bar: 'bg-rose-500' },
    warning: { icon: 'alert-triangle', text: 'text-amber-400',   bar: 'bg-amber-500' },
    info:    { icon: 'info',           text: 'text-sky-400',     bar: 'bg-sky-500' },
    delete:  { icon: 'trash-2',        text: 'text-rose-400',    bar: 'bg-rose-500' },
    pr:      { icon: 'trophy',         text: 'text-amber-400',   bar: 'bg-amber-500' },
  }[type] || { icon: 'info', text: 'text-sky-400', bar: 'bg-sky-500' };

  const el = document.createElement('div');
  el.className = 'toast pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border border-slate-700/70 bg-slate-900/95 px-4 py-3 shadow-xl shadow-black/40 backdrop-blur';
  el.innerHTML = `
    <i data-lucide="${cfg.icon}" class="mt-0.5 h-5 w-5 shrink-0 ${cfg.text}"></i>
    <p class="flex-1 text-sm text-slate-200">${esc(message)}</p>
    <button class="text-slate-500 transition hover:text-slate-200" aria-label="Tutup"><i data-lucide="x" class="h-4 w-4"></i></button>
    <span class="toast-bar absolute bottom-0 left-0 h-0.5 ${cfg.bar}" style="animation-duration:${duration}ms"></span>`;
  $('#toast-container').appendChild(el);
  refreshIcons();

  let gone = false;
  const dismiss = () => {
    if (gone) return; gone = true;
    el.classList.add('toast-out');
    el.addEventListener('animationend', () => el.remove(), { once: true });
    setTimeout(() => el.remove(), 500);
  };
  $('button', el).addEventListener('click', dismiss);
  setTimeout(dismiss, duration);
}

/* ---------- Modal konfirmasi (Promise<boolean>) ---------- */
function confirmDialog({ title = 'Hapus?', message = '', okText = 'Hapus' }) {
  return new Promise((resolve) => {
    const modal = $('#modal');
    $('#modal-title').textContent = title;
    $('#modal-msg').textContent = message;
    $('#modal-ok').textContent = okText;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    const close = (val) => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      $('#modal-ok').onclick = $('#modal-cancel').onclick = modal.onclick = null;
      document.removeEventListener('keydown', onKey);
      resolve(val);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(false); };
    document.addEventListener('keydown', onKey);
    $('#modal-ok').onclick = () => close(true);
    $('#modal-cancel').onclick = () => close(false);
    modal.onclick = (e) => { if (e.target === modal) close(false); };
  });
}

/* ---------- Tombol dengan spinner ---------- */
function setBusy(btn, busy, busyText = 'Menyimpan…') {
  if (!btn) return;
  if (busy) {
    btn.dataset.html = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span><span>${busyText}</span>`;
  } else {
    btn.disabled = false;
    if (btn.dataset.html) btn.innerHTML = btn.dataset.html;
    refreshIcons();
  }
}

const skeletonList = (n = 3, h = 'h-24') => Array.from({ length: n }, () => `<div class="skeleton ${h} w-full rounded-2xl"></div>`).join('');

/* ---------- Pesan error ramah ---------- */
const AUTH_ERRORS = {
  'auth/invalid-credential': 'Email atau password salah.',
  'auth/wrong-password': 'Email atau password salah.',
  'auth/user-not-found': 'Akun dengan email ini tidak ditemukan.',
  'auth/invalid-email': 'Format email tidak valid.',
  'auth/email-already-in-use': 'Email sudah terdaftar. Silakan masuk.',
  'auth/weak-password': 'Password terlalu lemah (minimal 6 karakter).',
  'auth/missing-password': 'Password wajib diisi.',
  'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.',
  'auth/network-request-failed': 'Koneksi bermasalah. Periksa internet Anda.',
  'auth/operation-not-allowed': 'Metode login ini belum diaktifkan di Firebase Console.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'API key Firebase tidak valid. Periksa firebaseConfig.',
  'auth/invalid-api-key': 'API key Firebase tidak valid. Periksa firebaseConfig.',
  'auth/unauthorized-domain': 'Domain ini belum diizinkan. Tambahkan di Authentication → Settings → Authorized domains.',
};
function firestoreErrorMsg(e) {
  switch (e?.code) {
    case 'permission-denied': return 'Akses ditolak Firestore. Periksa Security Rules di Firebase Console.';
    case 'unavailable': return 'Server tidak terjangkau. Periksa koneksi internet — data akan sinkron saat online.';
    case 'unauthenticated': return 'Sesi login berakhir. Silakan masuk kembali.';
    case 'failed-precondition': return 'Firestore belum dibuat / konfigurasi belum lengkap di Firebase Console.';
    default: return e?.message || 'Terjadi kesalahan tak terduga.';
  }
}

/* =====================================================================
   STATE GLOBAL
   ===================================================================== */
const state = {
  mode: null,            // 'firebase' | 'local'
  user: null,
  workouts: [],
  metrics: [],
  loaded: { workouts: false, metrics: false },
  unsubs: [],
  view: 'dashboard',
  filters: { cat: 'all', q: '', month: '' },
  editingId: null,
  draft: null,
  chartMetric: '__volume',
};
let fb = null;           // { app, auth, db, authM, fsM }
const charts = {};

const sortedWorkouts = () => [...state.workouts].sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));
const sortedMetrics  = () => [...state.metrics].sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));

/* =====================================================================
   3. LAPISAN DATA
   Satu antarmuka (subscribe / save / remove) dengan dua implementasi:
   - Firestore (onSnapshot real-time)  -> user login / tamu anonim
   - localStorage                       -> Mode Demo (tanpa Firebase)
   ===================================================================== */
async function initFirebase() {
  if (!IS_FIREBASE_CONFIGURED) return null;
  // Import dinamis supaya Mode Demo tetap jalan walau CDN Firebase gagal dimuat.
  const base = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;
  const [appM, authM, fsM] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-firestore.js`),
  ]);
  const app = appM.initializeApp(firebaseConfig);
  let db;
  try {
    // Cache offline persisten: data dari sesi sebelumnya tampil instan, server menyusul.
    // experimentalAutoDetectLongPolling: jika koneksi streaming (WebChannel) diblokir/lambat oleh
    // jaringan/ISP/proxy, SDK otomatis pindah ke long-polling. Ini penyebab umum "loading lama".
    db = fsM.initializeFirestore(app, {
      localCache: fsM.persistentLocalCache({ tabManager: fsM.persistentMultipleTabManager() }),
      experimentalAutoDetectLongPolling: true,
    });
  } catch (e) {
    console.warn('Persistent cache tidak tersedia, memakai cache memori.', e);
    try { db = fsM.initializeFirestore(app, { experimentalAutoDetectLongPolling: true }); }
    catch { db = fsM.getFirestore(app); }
  }
  return { app, auth: authM.getAuth(app), db, authM, fsM };
}

/* ---------- Implementasi localStorage ---------- */
const localListeners = { workouts: new Set(), metrics: new Set() };
const LS = (kind) => `wpt_local_${kind}`;
function localRead(kind) { try { return JSON.parse(localStorage.getItem(LS(kind)) || '[]'); } catch { return []; } }
function localWrite(kind, arr) {
  localStorage.setItem(LS(kind), JSON.stringify(arr));
  localListeners[kind].forEach((cb) => cb(arr.slice()));
}

const dataLayer = {
  subscribe(kind, onData, onError) {
    if (state.mode === 'firebase') {
      const col = fb.fsM.collection(fb.db, 'users', state.user.uid, kind);
      return fb.fsM.onSnapshot(col, (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })), { fromCache: snap.metadata.fromCache }), onError);
    }
    localListeners[kind].add(onData);
    const t = setTimeout(() => onData(localRead(kind)), 450); // simulasi loading agar skeleton terlihat
    return () => { clearTimeout(t); localListeners[kind].delete(onData); };
  },

  async save(kind, id, data) {
    if (state.mode === 'firebase') {
      const col = fb.fsM.collection(fb.db, 'users', state.user.uid, kind);
      if (id) { await fb.fsM.setDoc(fb.fsM.doc(col, id), data); return id; }
      const ref = await fb.fsM.addDoc(col, data);
      return ref.id;
    }
    const arr = localRead(kind);
    if (id) { const i = arr.findIndex((x) => x.id === id); if (i >= 0) arr[i] = { ...data, id }; else arr.push({ ...data, id }); }
    else { id = genId(); arr.push({ ...data, id }); }
    localWrite(kind, arr);
    return id;
  },

  async remove(kind, id) {
    if (state.mode === 'firebase') {
      await fb.fsM.deleteDoc(fb.fsM.doc(fb.db, 'users', state.user.uid, kind, id));
      return;
    }
    localWrite(kind, localRead(kind).filter((x) => x.id !== id));
  },
};

function startSync() {
  stopSync();
  state.loaded = { workouts: false, metrics: false };
  state.workouts = []; state.metrics = [];
  hideSyncError();
  renderAll();

  // Pengukuran waktu muat + peringatan jika terlalu lama (lihat juga tab Console di DevTools).
  const t0 = performance.now();
  state.slowTimer = setTimeout(() => {
    if (!(state.loaded.workouts && state.loaded.metrics)) {
      showSyncError('Memuat data lebih lama dari biasa. Kemungkinan koneksi lambat atau region database Firestore jauh dari Anda. Data tetap akan muncul begitu server merespons.');
    }
  }, 6000);

  state.unsubs = ['workouts', 'metrics'].map((kind) =>
    dataLayer.subscribe(
      kind,
      (items, meta) => {
        console.info(`[sync] ${kind}: ${items.length} dokumen dalam ${Math.round(performance.now() - t0)} ms${meta?.fromCache ? ' (dari cache)' : ''}`);
        state[kind] = items; state.loaded[kind] = true; hideSyncError(); renderAll();
      },
      (err) => { console.error(`[Firestore:${kind}]`, err); state.loaded[kind] = true; showSyncError(firestoreErrorMsg(err)); renderAll(); },
    ),
  );
}
function stopSync() { clearTimeout(state.slowTimer); state.unsubs.forEach((u) => { try { u(); } catch { /* abaikan */ } }); state.unsubs = []; }
function showSyncError(msg) { $('#sync-error-text').textContent = msg; $('#sync-error').classList.remove('hidden'); $('#sync-error').classList.add('flex'); }
function hideSyncError() { $('#sync-error').classList.add('hidden'); $('#sync-error').classList.remove('flex'); }

/** Jalankan operasi tulis dengan penanganan error + dukungan offline (timeout = antre lokal). */
async function persist(op, { okMsg, okType = 'success', offlineMsg }) {
  try {
    const res = await withTimeout(op(), 7000);
    if (res === 'timeout') toast(offlineMsg || 'Tersimpan di perangkat dan akan disinkronkan saat online.', 'info', 4200);
    else toast(okMsg, okType);
    return true;
  } catch (err) {
    console.error(err);
    toast(firestoreErrorMsg(err), 'error', 5000);
    return false;
  }
}

/* ---------- Data demo (Mode Demo pertama kali) ---------- */
function seedDemoData() {
  if (localStorage.getItem(LS('workouts')) !== null) return;
  const plan = {
    Chest:     [['Bench Press', 60, 10], ['Incline Dumbbell Press', 22, 10]],
    Back:      [['Deadlift', 90, 6], ['Lat Pulldown', 50, 10]],
    Legs:      [['Squat', 80, 8], ['Leg Press', 140, 12]],
    Shoulders: [['Overhead Press', 35, 8], ['Lateral Raise', 10, 12]],
  };
  const cats = Object.keys(plan);
  const offsets = [33, 31, 29, 27, 24, 22, 20, 17, 15, 13, 10, 8, 6, 3, 1];
  const progress = {};
  const workouts = offsets.map((off, i) => {
    const cat = cats[i % cats.length];
    progress[cat] = (progress[cat] ?? -1) + 1;
    const d = new Date(); d.setDate(d.getDate() - off);
    const exercises = plan[cat].map(([name, base, reps]) => ({
      name,
      sets: [0, 1, 2].map(() => ({ reps, weight: base + progress[cat] * 2.5, done: true })),
    }));
    const w = { id: 'demo' + i, date: toDateStr(d), category: cat, notes: '', exercises, ts: Date.now() - off * 864e5 };
    w.totalVolume = workoutVolume(w);
    return w;
  });
  const metrics = [72.4, 72.9, 72.6, 73.3, 73.1, 73.8, 74.0].map((w, i) => {
    const d = new Date(); d.setDate(d.getDate() - (36 - i * 5));
    return { id: 'dm' + i, date: toDateStr(d), weight: w, note: i === 6 ? 'Badan terasa lebih bertenaga' : '', ts: Date.now() - (36 - i * 5) * 864e5 };
  });
  localStorage.setItem(LS('workouts'), JSON.stringify(workouts));
  localStorage.setItem(LS('metrics'), JSON.stringify(metrics));
}

/* =====================================================================
   4. AUTENTIKASI
   ===================================================================== */
let authTab = 'login';

function showBoot(on) { $('#boot-loader').classList.toggle('hidden', !on); }
function showAuth() {
  showBoot(false);
  stopSync();
  state.user = null; state.mode = null;
  $('#app').classList.add('hidden');
  const a = $('#auth-screen'); a.classList.remove('hidden'); a.classList.add('flex');
  $('#auth-config-notice').classList.toggle('hidden', IS_FIREBASE_CONFIGURED && !!fb);
  refreshIcons();
}
function showApp() {
  showBoot(false);
  const a = $('#auth-screen'); a.classList.add('hidden'); a.classList.remove('flex');
  $('#app').classList.remove('hidden');
  refreshIcons();
}

function startSession(mode, user) {
  state.mode = mode; state.user = user;
  state.editingId = null;
  loadDraft();
  showApp();
  renderUser();
  routeFromHash();
  renderLogger();
  startSync();
}

function enterLocalMode() {
  localStorage.setItem('wpt_demo_active', '1');
  seedDemoData();
  startSession('local', { uid: 'local-demo', isAnonymous: true, displayName: 'Tamu Demo', email: null });
}

function handleAuthUser(user) {
  if (user) { startSession('firebase', user); return; }
  if (state.mode === 'local') return;
  if (localStorage.getItem('wpt_demo_active') === '1') enterLocalMode(); else showAuth();
}

function setAuthTab(tab) {
  authTab = tab;
  $$('.auth-tab').forEach((b) => b.dataset.active = String(b.dataset.tab === tab));
  $('#auth-name-wrap').classList.toggle('hidden', tab !== 'register');
  $('#auth-submit').textContent = tab === 'register' ? 'Buat Akun' : 'Masuk';
  $('#auth-password').autocomplete = tab === 'register' ? 'new-password' : 'current-password';
  showAuthError('');
}
function showAuthError(msg) { const el = $('#auth-error'); el.textContent = msg; el.classList.toggle('hidden', !msg); }

async function submitAuth(e) {
  e.preventDefault();
  showAuthError('');
  if (!fb) return showAuthError('Firebase belum dikonfigurasi. Gunakan Mode Demo atau isi firebaseConfig di app.js.');
  const email = $('#auth-email').value.trim();
  const pw = $('#auth-password').value;
  const name = $('#auth-name').value.trim();
  if (!email || !pw) return showAuthError('Email dan password wajib diisi.');
  const btn = $('#auth-submit');
  setBusy(btn, true, authTab === 'register' ? 'Membuat akun…' : 'Masuk…');
  try {
    if (authTab === 'register') {
      const cred = await fb.authM.createUserWithEmailAndPassword(fb.auth, email, pw);
      if (name) { await fb.authM.updateProfile(cred.user, { displayName: name }); renderUser(); }
      toast('Akun berhasil dibuat. Selamat datang!');
    } else {
      await fb.authM.signInWithEmailAndPassword(fb.auth, email, pw);
      toast('Berhasil masuk. Semangat latihannya!');
    }
  } catch (err) {
    console.error(err);
    showAuthError(AUTH_ERRORS[err.code] || err.message || 'Gagal memproses autentikasi.');
  } finally {
    setBusy(btn, false);
    btn.textContent = authTab === 'register' ? 'Buat Akun' : 'Masuk';
  }
}

async function guestLogin() {
  showAuthError('');
  const btn = $('#auth-guest');
  setBusy(btn, true, 'Menyiapkan…');
  try {
    if (fb) {
      try { await fb.authM.signInAnonymously(fb.auth); toast('Masuk sebagai Tamu. Data tersimpan di akun anonim.', 'info'); return; }
      catch (err) {
        console.warn(err);
        if (err.code !== 'auth/operation-not-allowed' && err.code !== 'auth/admin-restricted-operation') {
          showAuthError(AUTH_ERRORS[err.code] || err.message); return;
        }
        toast('Login Anonim belum diaktifkan di Firebase; memakai Mode Demo lokal.', 'warning', 4500);
      }
    }
    enterLocalMode();
  } finally { setBusy(btn, false); }
}

async function logout() {
  const wasLocal = state.mode === 'local';
  try {
    if (wasLocal) {
      localStorage.removeItem('wpt_demo_active');
      showAuth();
      toast('Keluar dari Mode Demo. Data demo tetap tersimpan di perangkat ini.', 'info', 4000);
    } else {
      await fb.authM.signOut(fb.auth);
      toast('Anda telah keluar.', 'info');
    }
  } catch (err) { console.error(err); toast('Gagal keluar: ' + (err.message || err), 'error'); }
}

function renderUser() {
  const u = state.user; if (!u) return;
  const name = u.displayName || (u.email ? u.email.split('@')[0] : u.isAnonymous ? 'Tamu' : 'Atlet');
  const mode = state.mode === 'local' ? 'Demo lokal' : u.isAnonymous ? 'Tamu (anonim)' : u.email;
  ['d', 'm'].forEach((s) => { $(`#user-name-${s}`).textContent = name; $(`#user-mode-${s}`).textContent = mode; });
  const h = new Date().getHours();
  const hi = h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam';
  $('#greeting').textContent = `${hi}, ${name} 👋`;
}

/* =====================================================================
   5. PERHITUNGAN STATISTIK
   ===================================================================== */
const workoutVolume = (w) => w.category === 'Cardio' ? 0 :
  (w.exercises || []).reduce((a, e) => a + (e.sets || []).reduce((b, s) => b + (s.done ? (Number(s.reps) || 0) * (Number(s.weight) || 0) : 0), 0), 0);

function computeStreak(workouts) {
  const weeks = new Set(workouts.map((w) => mondayKey(parseDate(w.date))));
  const cursor = parseDate(mondayKey(new Date()));
  if (!weeks.has(toDateStr(cursor))) cursor.setDate(cursor.getDate() - 7); // minggu ini belum latihan -> streak belum putus
  let n = 0;
  while (weeks.has(toDateStr(cursor))) { n++; cursor.setDate(cursor.getDate() - 7); }
  return n;
}

const est1RM = (w, r) => (r <= 1 ? w : w * (1 + r / 30)); // Epley

/** Peta gerakan -> rekor (berat maksimum & estimasi 1RM) dari set yang dicentang */
function computeRecords(workouts) {
  const map = new Map();
  for (const w of workouts) {
    if (w.category === 'Cardio') continue;
    for (const ex of w.exercises || []) {
      const key = normName(ex.name); if (!key) continue;
      for (const s of ex.sets || []) {
        const wt = Number(s.weight) || 0, rp = Number(s.reps) || 0;
        if (!s.done || wt <= 0 || rp <= 0) continue;
        const rec = map.get(key) || { key, name: ex.name, maxWeight: 0, maxReps: 0, maxDate: '', e1rm: 0, e1rmDate: '', sets: 0 };
        rec.sets++;
        if (wt > rec.maxWeight || (wt === rec.maxWeight && rp > rec.maxReps)) { rec.maxWeight = wt; rec.maxReps = rp; rec.maxDate = w.date; }
        const e = est1RM(wt, rp);
        if (e > rec.e1rm) { rec.e1rm = e; rec.e1rmDate = w.date; }
        map.set(key, rec);
      }
    }
  }
  return map;
}

/* =====================================================================
   6. RENDER
   ===================================================================== */
function renderAll() {
  renderUser();
  renderDashboard();
  renderRecords();
  renderHistory();
  renderBody();
  updateExerciseDatalist();
  refreshIcons();
}

/* ---------- Count-up animasi angka ---------- */
function countUp(el, to, decimals = 0) {
  const from = Number(el.dataset.v ?? 0);
  el.dataset.v = to;
  const fmt = (v) => new Intl.NumberFormat('id-ID', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(v);
  if (from === to) { el.textContent = fmt(to); return; }
  const start = performance.now(), dur = 700;
  const step = (t) => {
    const p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(from + (to - from) * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function setStat(id, value, loaded, decimals = 0) {
  const el = $('#' + id);
  el.classList.toggle('skeleton', !loaded);
  if (loaded) countUp(el, value, decimals); else el.textContent = '0000';
}

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const loaded = state.loaded.workouts && state.loaded.metrics;
  const ws = sortedWorkouts(), ms = sortedMetrics();
  const now = new Date();
  const ym = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
  const monthWs = ws.filter((w) => w.date.startsWith(ym));
  const volume = monthWs.reduce((a, w) => a + workoutVolume(w), 0);
  const streak = computeStreak(ws);
  const weekKey = mondayKey(now);
  const weekCount = ws.filter((w) => mondayKey(parseDate(w.date)) === weekKey).length;

  setStat('stat-sessions', monthWs.length, loaded);
  setStat('stat-volume', Math.round(volume), loaded);
  setStat('stat-streak', streak, loaded);
  setStat('stat-weight', ms[0]?.weight ?? 0, loaded, 1);

  $('#stat-sessions-sub').textContent = loaded ? `${ws.length} sesi total` : '';
  $('#stat-volume-sub').textContent = loaded ? (monthWs.length ? `≈ ${fmtNum(volume / monthWs.length, 0)} kg / sesi` : 'Belum ada sesi') : '';
  $('#stat-streak-sub').textContent = loaded ? (streak ? 'Minggu berturut-turut' : 'Mulai streak minggu ini!') : '';
  if (loaded) {
    if (ms.length > 1) {
      const diff = ms[0].weight - ms[1].weight;
      $('#stat-weight-sub').innerHTML = `<span class="${diff > 0 ? 'text-amber-400' : diff < 0 ? 'text-emerald-400' : ''}">${diff > 0 ? '▲' : diff < 0 ? '▼' : '•'} ${fmtNum(Math.abs(diff))} kg</span> dari catatan sebelumnya`;
    } else $('#stat-weight-sub').textContent = ms.length ? 'Catatan pertama' : 'Belum ada data';
  } else $('#stat-weight-sub').textContent = '';

  // Target mingguan (progress bar beranimasi)
  const pct = Math.min(100, (weekCount / WEEKLY_GOAL) * 100);
  requestAnimationFrame(() => { $('#goal-bar').style.width = loaded ? pct + '%' : '0%'; });
  $('#goal-text').textContent = loaded ? `${weekCount} / ${WEEKLY_GOAL} sesi` : '';
  $('#goal-msg').textContent = !loaded ? '' : weekCount >= WEEKLY_GOAL ? 'Target minggu ini tercapai. Mantap! 🔥'
    : `Tinggal ${WEEKLY_GOAL - weekCount} sesi lagi untuk mencapai target minggu ini.`;

  // Sesi terbaru
  const host = $('#recent-list');
  if (!state.loaded.workouts) host.innerHTML = skeletonList(3, 'h-20');
  else if (!ws.length) host.innerHTML = emptyState('dumbbell', 'Belum ada latihan', 'Catat sesi pertama Anda untuk mulai melihat progres.', 'log', 'Catat Latihan');
  else host.innerHTML = ws.slice(0, 3).map((w, i) => workoutCard(w, { compact: true, delay: i * 60 })).join('');

  renderCharts(ws, ms, loaded);
}

/* ---------- Chart.js ---------- */
function chartOptions(unit) {
  return {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    animation: { duration: 800, easing: 'easeOutQuart' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a', borderColor: '#334155', borderWidth: 1, titleColor: '#e2e8f0', bodyColor: '#cbd5e1', padding: 10, displayColors: false,
        callbacks: { label: (c) => ` ${fmtNum(c.parsed.y)} ${unit}` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748b', maxRotation: 0, autoSkip: true, maxTicksLimit: 7 } },
      y: { grid: { color: 'rgba(148,163,184,.08)' }, ticks: { color: '#64748b' }, beginAtZero: false },
    },
  };
}
function lineDataset(labels, data, color) {
  return {
    labels,
    datasets: [{
      data, borderColor: color, borderWidth: 2.5, tension: 0.35, pointRadius: 3.5, pointHoverRadius: 6,
      pointBackgroundColor: color, pointBorderColor: '#020617', pointBorderWidth: 2, fill: true,
      backgroundColor: (c) => {
        const { ctx, chartArea } = c.chart;
        if (!chartArea) return color + '22';
        const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
        g.addColorStop(0, color + '55'); g.addColorStop(1, color + '00');
        return g;
      },
    }],
  };
}
function drawChart(key, canvasSel, emptySel, labels, data, color, unit) {
  const empty = !data.length;
  $(emptySel).classList.toggle('hidden', !empty);
  charts[key]?.destroy(); charts[key] = null;
  if (empty || !window.Chart) return;
  window.Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
  charts[key] = new window.Chart($(canvasSel).getContext('2d'), { type: 'line', data: lineDataset(labels, data, color), options: chartOptions(unit) });
}

function renderCharts(ws, ms, loaded) {
  const chrono = [...ws].reverse();
  // Opsi dropdown: Volume + semua gerakan
  const sel = $('#chart-metric');
  const recs = [...computeRecords(ws).values()].sort((a, b) => a.name.localeCompare(b.name));
  const opts = [{ v: '__volume', t: 'Volume per sesi (kg)' }, ...recs.map((r) => ({ v: r.key, t: `Beban maks: ${r.name}` }))];
  if (!opts.some((o) => o.v === state.chartMetric)) state.chartMetric = '__volume';
  sel.innerHTML = opts.map((o) => `<option value="${esc(o.v)}" ${o.v === state.chartMetric ? 'selected' : ''}>${esc(o.t)}</option>`).join('');

  let labels = [], data = [], unit = 'kg';
  if (loaded) {
    if (state.chartMetric === '__volume') {
      const items = chrono.filter((w) => w.category !== 'Cardio').slice(-12);
      labels = items.map((w) => fmtShort(w.date)); data = items.map((w) => workoutVolume(w));
    } else {
      const items = [];
      for (const w of chrono) {
        const ex = (w.exercises || []).find((e) => normName(e.name) === state.chartMetric);
        const best = Math.max(0, ...((ex?.sets || []).filter((s) => s.done).map((s) => Number(s.weight) || 0)));
        if (ex && best > 0) items.push({ d: w.date, v: best });
      }
      const last = items.slice(-12);
      labels = last.map((i) => fmtShort(i.d)); data = last.map((i) => i.v);
    }
  }
  drawChart('main', '#chart-main', '#chart-main-empty', labels, data, '#10b981', unit);

  const bodyItems = [...ms].reverse().slice(-20);
  drawChart('body', '#chart-body', '#chart-body-empty', loaded ? bodyItems.map((m) => fmtShort(m.date)) : [], loaded ? bodyItems.map((m) => m.weight) : [], '#f59e0b', 'kg');
}

/* ---------- Empty state ---------- */
function emptyState(icon, title, text, goto, cta) {
  return `<div class="card list-item flex flex-col items-center px-6 py-10 text-center">
    <div class="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800/70 text-slate-500"><i data-lucide="${icon}" class="h-7 w-7"></i></div>
    <p class="font-display text-2xl font-semibold uppercase tracking-wide">${esc(title)}</p>
    <p class="mt-1 max-w-xs text-sm text-slate-500">${esc(text)}</p>
    ${goto ? `<button data-goto="${goto}" class="btn btn-primary mt-4">${esc(cta)}</button>` : ''}
  </div>`;
}

/* ---------- Kartu sesi latihan ---------- */
function fmtSet(s, cat) {
  if (cat === 'Cardio') return `${s.reps || 0} mnt${s.weight ? ' · ' + fmtNum(s.weight) + ' km' : ''}`;
  return `${s.reps}×${fmtNum(s.weight)}kg`;
}
function catBadge(cat) {
  const c = CATEGORIES[cat] || CATEGORIES.Chest;
  return `<span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${c.cls}"><i data-lucide="${c.icon}" class="h-3.5 w-3.5"></i>${esc(c.label)}</span>`;
}
function workoutCard(w, { compact = false, delay = 0 } = {}) {
  const exs = w.exercises || [];
  const totalSets = exs.reduce((a, e) => a + (e.sets || []).filter((s) => s.done).length, 0);
  const vol = workoutVolume(w);
  const stats = `<div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
      <span>${exs.length} gerakan</span><span>${totalSets} set</span>${w.category !== 'Cardio' ? `<span class="text-emerald-400">${fmtNum(vol, 0)} kg volume</span>` : ''}
    </div>`;
  const actions = compact ? '' : `<div class="flex shrink-0 gap-1">
      <button class="icon-btn" data-action="edit-workout" data-id="${esc(w.id)}" aria-label="Edit sesi"><i data-lucide="pencil" class="h-4 w-4"></i></button>
      <button class="icon-btn danger" data-action="delete-workout" data-id="${esc(w.id)}" aria-label="Hapus sesi"><i data-lucide="trash-2" class="h-4 w-4"></i></button>
    </div>`;
  const detail = compact ? '' : `<details class="mt-3 border-t border-slate-800 pt-3">
      <summary class="flex items-center justify-between text-sm text-slate-400 transition hover:text-slate-200"><span>Detail gerakan</span><i data-lucide="chevron-down" class="chev h-4 w-4"></i></summary>
      <div class="mt-3 space-y-3">
        ${exs.map((e) => `<div>
          <p class="text-sm font-semibold">${esc(e.name)}</p>
          <div class="mt-1.5 flex flex-wrap gap-1.5">${(e.sets || []).map((s) => `<span class="rounded-lg border px-2 py-1 text-xs tabular-nums ${s.done ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-slate-700 bg-slate-800/50 text-slate-500'}">${esc(fmtSet(s, w.category))}</span>`).join('')}</div>
        </div>`).join('')}
        ${w.notes ? `<p class="rounded-lg bg-slate-800/50 p-3 text-sm italic text-slate-400">“${esc(w.notes)}”</p>` : ''}
      </div></details>`;
  const preview = compact ? `<p class="mt-2 truncate text-xs text-slate-500">${esc(exs.map((e) => e.name).join(' · '))}</p>` : '';
  return `<article class="card list-item p-4" style="animation-delay:${delay}ms">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">${catBadge(w.category)}<p class="mt-2 text-sm font-semibold">${esc(fmtDate(w.date))}</p></div>${actions}
    </div>${stats}${preview}${detail}</article>`;
}

/* ---------- Riwayat ---------- */
function renderHistory() {
  // chip filter kategori
  const cats = ['all', ...Object.keys(CATEGORIES)];
  $('#history-cats').innerHTML = cats.map((c) => `<button class="chip" data-cat="${c}" data-active="${state.filters.cat === c}">${c === 'all' ? 'Semua' : c}</button>`).join('');

  const host = $('#history-list');
  const all = sortedWorkouts();
  if (!state.loaded.workouts) { host.innerHTML = skeletonList(4, 'h-28'); $('#history-count').textContent = 'Memuat…'; return; }
  const q = normName(state.filters.q);
  const list = all.filter((w) =>
    (state.filters.cat === 'all' || w.category === state.filters.cat) &&
    (!state.filters.month || w.date.startsWith(state.filters.month)) &&
    (!q || normName(w.notes).includes(q) || (w.exercises || []).some((e) => normName(e.name).includes(q))));
  $('#history-count').textContent = `${list.length} dari ${all.length} sesi`;
  host.innerHTML = list.length ? list.map((w, i) => workoutCard(w, { delay: Math.min(i, 8) * 40 })).join('')
    : emptyState('search-x', all.length ? 'Tidak ada hasil' : 'Belum ada riwayat', all.length ? 'Coba ubah filter pencarian Anda.' : 'Sesi yang Anda simpan akan muncul di sini.', all.length ? '' : 'log', 'Catat Latihan');
}

async function deleteWorkout(id) {
  const w = state.workouts.find((x) => x.id === id); if (!w) return;
  const ok = await confirmDialog({ title: 'Hapus sesi?', message: `Sesi ${w.category} tanggal ${fmtDate(w.date)} akan dihapus permanen.` });
  if (!ok) return;
  await persist(() => dataLayer.remove('workouts', id), { okMsg: 'Sesi latihan dihapus.', okType: 'delete', offlineMsg: 'Penghapusan akan disinkronkan saat online.' });
}
function editWorkout(id) {
  const w = state.workouts.find((x) => x.id === id); if (!w) return;
  state.editingId = id;
  state.draft = {
    date: w.date, category: w.category, notes: w.notes || '',
    exercises: (w.exercises || []).map((e) => ({ name: e.name, sets: (e.sets || []).map((s) => ({ reps: s.reps, weight: s.weight, done: !!s.done })) })),
  };
  renderLogger();
  location.hash = '#log';
  toast('Mode edit: ubah data lalu simpan.', 'info', 2500);
}

/* ---------- Personal Record ---------- */
function renderRecords() {
  const main = $('#records-main'), others = $('#records-others');
  if (!state.loaded.workouts) { main.innerHTML = skeletonList(4, 'h-36'); others.innerHTML = skeletonList(3, 'h-16'); return; }
  const recs = computeRecords(state.workouts);
  const bw = sortedMetrics()[0]?.weight;

  main.innerHTML = MAIN_LIFTS.map((lift, i) => {
    const matches = [...recs.values()].filter((r) => lift.test(r.key));
    const maxW = matches.reduce((b, r) => (r.maxWeight > (b?.maxWeight ?? 0) ? r : b), null);
    const maxE = matches.reduce((b, r) => (r.e1rm > (b?.e1rm ?? 0) ? r : b), null);
    if (!maxW) return `<div class="card list-item p-4" style="animation-delay:${i * 60}ms">
        <p class="font-display text-2xl font-semibold uppercase tracking-wide text-slate-300">${lift.label}</p>
        <p class="mt-3 text-sm text-slate-500">Belum ada data. Catat set ${lift.label} untuk melihat rekor Anda.</p></div>`;
    const ratio = bw ? maxE.e1rm / bw : 0;
    return `<div class="card list-item relative overflow-hidden p-4" style="animation-delay:${i * 60}ms">
      <i data-lucide="trophy" class="absolute -right-2 -top-2 h-20 w-20 text-amber-500/10"></i>
      <p class="font-display text-2xl font-semibold uppercase tracking-wide">${lift.label}</p>
      <div class="mt-3 grid grid-cols-2 gap-3">
        <div><p class="text-[11px] uppercase tracking-wider text-slate-500">Beban maks</p>
          <p class="font-display text-4xl font-bold text-amber-400">${fmtNum(maxW.maxWeight)}<span class="ml-1 text-sm text-slate-500">kg</span></p>
          <p class="text-xs text-slate-500">× ${maxW.maxReps} reps · ${esc(fmtShort(maxW.maxDate))}</p></div>
        <div><p class="text-[11px] uppercase tracking-wider text-slate-500">Estimasi 1RM</p>
          <p class="font-display text-4xl font-bold text-emerald-400">${fmtNum(maxE.e1rm)}<span class="ml-1 text-sm text-slate-500">kg</span></p>
          <p class="text-xs text-slate-500">${ratio ? fmtNum(ratio, 2) + '× berat badan' : esc(fmtShort(maxE.e1rmDate))}</p></div>
      </div></div>`;
  }).join('');

  const list = [...recs.values()].sort((a, b) => a.name.localeCompare(b.name));
  others.innerHTML = list.length ? list.map((r, i) => `<div class="card list-item flex items-center justify-between gap-3 p-3" style="animation-delay:${Math.min(i, 10) * 30}ms">
      <div class="min-w-0"><p class="truncate font-semibold">${esc(r.name)}</p><p class="text-xs text-slate-500">${r.sets} set tercatat · ${esc(fmtShort(r.maxDate))}</p></div>
      <div class="text-right tabular-nums"><p class="font-display text-2xl font-bold text-amber-400">${fmtNum(r.maxWeight)} <span class="text-xs text-slate-500">kg</span></p><p class="text-xs text-slate-500">1RM ≈ ${fmtNum(r.e1rm)} kg</p></div>
    </div>`).join('') : emptyState('trophy', 'Belum ada rekor', 'Centang set yang selesai agar rekor dihitung otomatis.', 'log', 'Catat Latihan');
}

/* ---------- Body Metrics ---------- */
function renderBody() {
  const list = $('#body-list'), sum = $('#body-summary');
  if (!state.loaded.metrics) { sum.innerHTML = skeletonList(3, 'h-20'); list.innerHTML = skeletonList(3, 'h-16'); return; }
  const ms = sortedMetrics();
  if (ms.length) {
    const cur = ms[0].weight, first = ms[ms.length - 1].weight, diff = cur - first;
    const box = (label, val, cls = '') => `<div class="card p-3 text-center"><p class="text-[10px] uppercase tracking-wider text-slate-500">${label}</p><p class="font-display text-3xl font-bold ${cls}">${val}</p></div>`;
    sum.innerHTML = box('Sekarang', fmtNum(cur) + ' kg') + box('Awal', fmtNum(first) + ' kg') + box('Perubahan', (diff > 0 ? '+' : '') + fmtNum(diff) + ' kg', diff > 0 ? 'text-amber-400' : diff < 0 ? 'text-emerald-400' : '');
  } else sum.innerHTML = '';

  list.innerHTML = ms.length ? ms.map((m, i) => {
    const prev = ms[i + 1]; const diff = prev ? m.weight - prev.weight : null;
    return `<div class="card list-item flex items-center gap-3 p-3" style="animation-delay:${Math.min(i, 10) * 30}ms">
      <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400"><i data-lucide="scale" class="h-5 w-5"></i></div>
      <div class="min-w-0 flex-1">
        <p class="font-display text-2xl font-semibold leading-none">${fmtNum(m.weight)} <span class="text-sm text-slate-500">kg</span>
          ${diff !== null && diff !== 0 ? `<span class="ml-2 text-xs font-sans font-medium ${diff > 0 ? 'text-amber-400' : 'text-emerald-400'}">${diff > 0 ? '▲' : '▼'} ${fmtNum(Math.abs(diff))}</span>` : ''}</p>
        <p class="mt-1 text-xs text-slate-500">${esc(fmtDate(m.date))}${m.note ? ' · ' + esc(m.note) : ''}</p>
      </div>
      <button class="icon-btn danger" data-action="delete-metric" data-id="${esc(m.id)}" aria-label="Hapus catatan"><i data-lucide="trash-2" class="h-4 w-4"></i></button>
    </div>`;
  }).join('') : emptyState('scale', 'Belum ada catatan', 'Catat berat badan pertama Anda lewat form di atas.', '', '');
}

async function saveMetric(e) {
  e.preventDefault();
  const date = $('#body-date').value;
  const weight = parseFloat($('#body-weight').value);
  if (!date) return toast('Pilih tanggal terlebih dahulu.', 'warning');
  if (!Number.isFinite(weight) || weight < 20 || weight > 400) return toast('Masukkan berat badan yang valid (20–400 kg).', 'warning');
  const btn = $('#btn-save-body');
  setBusy(btn, true);
  const ok = await persist(() => dataLayer.save('metrics', null, { date, weight, note: $('#body-note').value.trim(), ts: Date.now() }), { okMsg: 'Berat badan tersimpan.' });
  setBusy(btn, false);
  if (ok) { $('#body-weight').value = ''; $('#body-note').value = ''; }
}
async function deleteMetric(id) {
  const ok = await confirmDialog({ title: 'Hapus catatan?', message: 'Catatan berat badan ini akan dihapus permanen.' });
  if (ok) await persist(() => dataLayer.remove('metrics', id), { okMsg: 'Catatan dihapus.', okType: 'delete', offlineMsg: 'Penghapusan akan disinkronkan saat online.' });
}

/* =====================================================================
   7. WORKOUT LOGGER
   ===================================================================== */
const newSet = () => ({ reps: '', weight: '', done: false });
const newExercise = () => ({ name: '', sets: [newSet()] });
const newDraft = () => ({ date: todayStr(), category: 'Chest', notes: '', exercises: [newExercise()] });
const draftKey = () => `wpt_draft_${state.user?.uid || 'anon'}`;

function loadDraft() {
  try { state.draft = JSON.parse(localStorage.getItem(draftKey()) || 'null') || newDraft(); } catch { state.draft = newDraft(); }
}
function saveDraft() { if (!state.editingId) { try { localStorage.setItem(draftKey(), JSON.stringify(state.draft)); } catch { /* abaikan */ } } }
function resetDraft() { state.editingId = null; state.draft = newDraft(); try { localStorage.removeItem(draftKey()); } catch { /* abaikan */ } renderLogger(); }

function renderLogger() {
  if (!state.draft) return;
  const d = state.draft;
  $('#log-title').textContent = state.editingId ? 'Edit Sesi' : 'Catat Latihan';
  $('#log-cancel-edit').classList.toggle('hidden', !state.editingId);
  $('#log-date').value = d.date;
  $('#log-notes').value = d.notes;
  $('#opt-autorest').checked = prefs.autoRest;
  $('#category-chips').innerHTML = Object.values(CATEGORIES).map((c) =>
    `<button type="button" class="chip" data-cat="${c.label}" data-active="${d.category === c.label}"><i data-lucide="${c.icon}" class="h-3.5 w-3.5"></i>${c.label}</button>`).join('');
  $('#btn-save-workout').querySelector('span').textContent = state.editingId ? 'Perbarui Sesi' : 'Simpan Sesi';
  renderExercises();
}

function renderExercises() {
  const cardio = state.draft.category === 'Cardio';
  const [l1, l2] = cardio ? ['Menit', 'Km'] : ['Reps', 'Kg'];
  $('#exercise-list').innerHTML = state.draft.exercises.map((ex, i) => `
    <div class="card list-item p-4" data-ex="${i}">
      <div class="mb-3 flex items-center gap-2">
        <input list="exercise-datalist" data-field="name" class="input font-semibold" placeholder="Nama gerakan (mis. Bench Press)" value="${esc(ex.name)}" autocomplete="off" />
        <button type="button" class="icon-btn shrink-0" data-action="open-tutorial" aria-label="Lihat tutorial gerakan"><i data-lucide="circle-play" class="h-4 w-4"></i></button>
        <button type="button" class="icon-btn danger shrink-0" data-action="remove-ex" aria-label="Hapus gerakan"><i data-lucide="trash-2" class="h-4 w-4"></i></button>
      </div>
      <div class="mb-1 grid grid-cols-[1.75rem_1fr_1fr_2.75rem_1.75rem] gap-2 px-0.5 text-center text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        <span>Set</span><span>${l1}</span><span>${l2}</span><span>✓</span><span></span>
      </div>
      <div class="space-y-1.5">
        ${ex.sets.map((s, j) => `
          <div class="set-row grid grid-cols-[1.75rem_1fr_1fr_2.75rem_1.75rem] items-center gap-2 ${s.done ? 'is-done' : ''}" data-set="${j}">
            <span class="text-center text-xs font-bold text-slate-500">${j + 1}</span>
            <input type="number" inputmode="numeric" min="0" data-field="reps" class="input text-center" placeholder="0" value="${esc(s.reps)}" />
            <input type="number" inputmode="decimal" min="0" step="0.5" data-field="weight" class="input text-center" placeholder="0" value="${esc(s.weight)}" />
            <button type="button" data-action="toggle-done" class="check-btn ${s.done ? 'checked' : ''}" aria-label="Tandai set selesai"><i data-lucide="check" class="h-5 w-5"></i></button>
            <button type="button" data-action="remove-set" class="text-slate-600 transition hover:text-rose-400" aria-label="Hapus set"><i data-lucide="x" class="mx-auto h-4 w-4"></i></button>
          </div>`).join('')}
      </div>
      <div class="mt-3 flex gap-2">
        <button type="button" data-action="add-set" class="btn btn-ghost !px-3 !py-2 text-xs"><i data-lucide="plus" class="h-3.5 w-3.5"></i>Set</button>
        <button type="button" data-action="mark-all" class="btn btn-ghost !px-3 !py-2 text-xs"><i data-lucide="check-check" class="h-3.5 w-3.5"></i>Semua selesai</button>
      </div>
    </div>`).join('');
  refreshIcons();
  updateLogSummary();
}

function updateLogSummary() {
  const d = state.draft; if (!d) return;
  const sets = d.exercises.flatMap((e) => e.sets);
  const done = sets.filter((s) => s.done).length;
  const vol = workoutVolume({ category: d.category, exercises: d.exercises.map((e) => ({ sets: e.sets.map((s) => ({ reps: Number(s.reps) || 0, weight: Number(s.weight) || 0, done: s.done })) })) });
  $('#log-summary').innerHTML = `<b class="text-slate-200">${done}/${sets.length}</b> set selesai${d.category !== 'Cardio' ? ` · <b class="text-emerald-400">${fmtNum(vol, 0)}</b> kg` : ''}`;
}

function updateExerciseDatalist() {
  const names = new Set(COMMON_EXERCISES);
  state.workouts.forEach((w) => (w.exercises || []).forEach((e) => e.name && names.add(e.name)));
  $('#exercise-datalist').innerHTML = [...names].sort().map((n) => `<option value="${esc(n)}"></option>`).join('');
}

function lastPerformance(name) {
  const key = normName(name); if (!key) return null;
  for (const w of sortedWorkouts()) {
    if (w.category === 'Cardio') continue;
    const ex = (w.exercises || []).find((e) => normName(e.name) === key);
    if (ex?.sets?.length) {
      const sets = ex.sets.filter((s) => s.done);
      const s = sets[sets.length - 1] || ex.sets[ex.sets.length - 1];
      return { reps: s.reps, weight: s.weight };
    }
  }
  return null;
}

async function saveWorkout() {
  const d = state.draft;
  if (!d.date) return toast('Pilih tanggal latihan.', 'warning');
  const exercises = d.exercises.map((ex) => ({
    name: ex.name.trim().replace(/\s+/g, ' '),
    sets: ex.sets
      .map((s) => ({ reps: Number(s.reps) || 0, weight: Number(String(s.weight).replace(',', '.')) || 0, done: !!s.done }))
      .filter((s) => s.reps > 0 || s.weight > 0 || s.done),
  })).filter((ex) => ex.name && ex.sets.length);

  if (!exercises.length) return toast('Tambahkan minimal satu gerakan dengan nama dan set.', 'warning');
  if (!exercises.some((e) => e.sets.some((s) => s.done))) return toast('Centang minimal satu set yang sudah selesai.', 'warning');

  const existing = state.workouts.find((w) => w.id === state.editingId);
  const payload = { date: d.date, category: d.category, notes: d.notes.trim(), exercises, totalVolume: 0, ts: existing?.ts ?? Date.now() };
  payload.totalVolume = workoutVolume(payload);

  // Deteksi PR baru (bandingkan sebelum & sesudah sesi ini)
  const others = state.workouts.filter((w) => w.id !== state.editingId);
  const before = computeRecords(others), after = computeRecords([...others, payload]);
  const prs = [];
  after.forEach((rec, key) => { const b = before.get(key); if (b && rec.maxWeight > b.maxWeight) prs.push(rec); });

  const btn = $('#btn-save-workout');
  setBusy(btn, true);
  const wasEdit = !!state.editingId;
  const ok = await persist(() => dataLayer.save('workouts', state.editingId, payload), { okMsg: wasEdit ? 'Sesi latihan diperbarui.' : 'Sesi latihan tersimpan. Kerja bagus! 💪' });
  setBusy(btn, false);
  if (!ok) return;

  prs.slice(0, 2).forEach((r, i) => setTimeout(() => toast(`PR baru! ${r.name}: ${fmtNum(r.maxWeight)} kg`, 'pr', 4500), 600 + i * 500));
  resetDraft();
  location.hash = wasEdit ? '#history' : '#dashboard';
}

/* =====================================================================
   8. REST TIMER
   ===================================================================== */
const CIRC = 2 * Math.PI * 88; // keliling lingkaran r=88
const timer = { preset: 90, total: 90, remainingMs: 90000, running: false, finished: false, endAt: 0, tick: null, ui: '' };
let audioCtx = null;

function unlockAudio() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch { /* abaikan */ }
}
function beep(freq, startAt, dur = 0.2) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + startAt;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.45, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(audioCtx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}

const fmtClock = (sec) => `${Math.floor(sec / 60)}:${pad(sec % 60)}`;

function renderTimer() {
  const secs = Math.ceil(timer.remainingMs / 1000);
  const frac = timer.total ? timer.remainingMs / (timer.total * 1000) : 0;
  $('#timer-time').textContent = fmtClock(secs);
  const prog = $('#timer-progress');
  prog.style.strokeDashoffset = String(CIRC * (1 - Math.max(0, Math.min(1, frac))));
  prog.classList.toggle('is-low', timer.running && secs <= 10);
  $('#timer-label').textContent = timer.finished ? 'Waktu habis!' : timer.running ? 'Istirahat' : secs < timer.total ? 'Dijeda' : 'Siap';

  const ui = timer.running ? 'pause' : (timer.remainingMs < timer.total * 1000 && timer.remainingMs > 0 ? 'resume' : 'start');
  if (ui !== timer.ui) {
    timer.ui = ui;
    const map = { pause: ['pause', 'Jeda'], resume: ['play', 'Lanjut'], start: ['play', 'Mulai'] }[ui];
    $('#btn-timer-toggle').innerHTML = `<i data-lucide="${map[0]}" class="h-4 w-4"></i><span>${map[1]}</span>`;
    refreshIcons();
  }
  $$('#timer-presets .preset-btn').forEach((b) => b.dataset.active = String(Number(b.dataset.preset) === timer.preset));

  const pill = $('#timer-pill');
  const showPill = timer.running && state.view !== 'timer';
  pill.classList.toggle('hidden', !showPill); pill.classList.toggle('flex', showPill); pill.classList.toggle('is-running', showPill);
  $('#timer-pill-time').textContent = fmtClock(secs);
  document.title = timer.running ? `⏱ ${fmtClock(secs)} – IronLog` : 'IronLog – Workout Progress Tracker';
}

function startTimer(sec) {
  unlockAudio();
  if (typeof sec === 'number') { timer.total = sec; timer.remainingMs = sec * 1000; }
  else if (timer.remainingMs <= 0) timer.remainingMs = timer.total * 1000;
  timer.running = true; timer.finished = false;
  timer.endAt = Date.now() + timer.remainingMs;
  clearInterval(timer.tick);
  timer.tick = setInterval(tickTimer, 200);
  $('#timer-box').classList.remove('timer-done');
  renderTimer();
}
function pauseTimer() { clearInterval(timer.tick); timer.running = false; timer.remainingMs = Math.max(0, timer.endAt - Date.now()); renderTimer(); }
function resetTimer() { clearInterval(timer.tick); timer.running = false; timer.finished = false; timer.total = timer.preset; timer.remainingMs = timer.preset * 1000; $('#timer-box').classList.remove('timer-done'); renderTimer(); }
function setPreset(sec) { timer.preset = sec; resetTimer(); unlockAudio(); }
function adjustTimer(deltaSec) {
  if (timer.finished) return;
  if (timer.running) { timer.endAt += deltaSec * 1000; timer.remainingMs = timer.endAt - Date.now(); }
  else timer.remainingMs += deltaSec * 1000;
  if (timer.remainingMs <= 0) { timer.remainingMs = 0; return timer.running ? finishTimer() : renderTimer(); }
  timer.total = Math.max(timer.total, Math.ceil(timer.remainingMs / 1000));
  renderTimer();
}
function tickTimer() {
  timer.remainingMs = Math.max(0, timer.endAt - Date.now());
  if (timer.remainingMs <= 0) return finishTimer();
  renderTimer();
}
function finishTimer() {
  clearInterval(timer.tick);
  timer.running = false; timer.finished = true; timer.remainingMs = 0;
  renderTimer();
  $('#timer-box').classList.add('timer-done');
  if (prefs.sound) {
    [880, 880, 1175].forEach((f, i) => beep(f, i * 0.28));
    if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 600]);
  }
  toast('Waktu istirahat selesai. Lanjut set berikutnya! 💥', 'warning', 4500);
  setTimeout(() => { if (timer.finished) { timer.finished = false; resetTimer(); } }, 6000);
}

/* =====================================================================
   9. NAVIGASI, EVENT, BOOT
   ===================================================================== */
/* =====================================================================
   10. MENU BELAJAR – perpustakaan gerakan, video tutorial, tips
   Data gerakan ada di exercises.js. Video: poster dulu, iframe YouTube
   (youtube-nocookie) baru dimuat saat diputar. Pengguna bisa menempelkan
   link YouTube sendiri per gerakan (tersimpan di perangkat ini).
   ===================================================================== */
const learnState = { cat: 'all', q: '' };
const CUSTOM_VIDEOS_KEY = 'wpt_custom_videos';

function readCustomVideos() { try { return JSON.parse(localStorage.getItem(CUSTOM_VIDEOS_KEY) || '{}'); } catch { return {}; } }
function writeCustomVideo(exId, videoId) {
  const m = readCustomVideos();
  if (videoId) m[exId] = videoId; else delete m[exId];
  try { localStorage.setItem(CUSTOM_VIDEOS_KEY, JSON.stringify(m)); } catch { /* abaikan */ }
}
const videoFor = (e) => readCustomVideos()[e.id] || e.videoId || null;
const youtubeSearchUrl = (e) => `https://www.youtube.com/results?search_query=${encodeURIComponent(e.name + ' proper form tutorial')}`;

/** Ambil ID video (11 karakter) dari berbagai bentuk link YouTube */
function parseYouTubeId(input) {
  const s = String(input || '').trim();
  const ID = /^[\w-]{11}$/;
  if (ID.test(s)) return s;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtu.be') { const id = u.pathname.slice(1).split('/')[0]; return ID.test(id) ? id : null; }
    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const v = u.searchParams.get('v'); if (v && ID.test(v)) return v;
      const m = u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/); if (m) return m[1];
    }
  } catch { /* bukan URL */ }
  return null;
}

function renderLearn() {
  $('#learn-general').innerHTML = GENERAL_TIPS.map((t) => `<li class="flex gap-2"><i data-lucide="check" class="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"></i><span>${esc(t)}</span></li>`).join('');
  $('#learn-cats').innerHTML = ['all', ...Object.keys(CATEGORIES)].map((c) => `<button class="chip" data-cat="${c}" data-active="${learnState.cat === c}">${c === 'all' ? 'Semua' : c}</button>`).join('');
  const q = normName(learnState.q);
  const list = EXERCISES.filter((e) =>
    (learnState.cat === 'all' || e.category === learnState.cat) &&
    (!q || normName(e.name).includes(q) || e.muscles.some((m) => normName(m).includes(q))));
  $('#learn-count').textContent = `${list.length} gerakan`;
  $('#learn-grid').innerHTML = list.length ? list.map((e, i) => `
    <button type="button" data-learn="${e.id}" class="card list-item w-full p-4 text-left transition hover:border-emerald-500/40 active:scale-[0.98]" style="animation-delay:${Math.min(i, 12) * 30}ms">
      <div class="flex items-center justify-between gap-2">${catBadge(e.category)}<span class="text-xs text-slate-500">${esc(e.level)}</span></div>
      <p class="mt-3 font-display text-2xl font-semibold uppercase tracking-wide">${esc(e.name)}</p>
      <p class="mt-0.5 text-xs text-slate-500">${esc(e.muscles.join(' · '))}</p>
      <p class="mt-3 flex items-center gap-1.5 text-xs ${videoFor(e) ? 'text-emerald-400' : 'text-slate-500'}">
        <i data-lucide="${videoFor(e) ? 'circle-play' : 'book-open'}" class="h-3.5 w-3.5"></i>${videoFor(e) ? 'Video tersedia' : 'Langkah, tips & kesalahan umum'}
      </p>
    </button>`).join('') : emptyState('search-x', 'Gerakan tidak ditemukan', 'Coba kata kunci lain atau pilih kategori berbeda.', '', '');
  refreshIcons();
}

function learnDetailHTML(e) {
  const vid = videoFor(e);
  const hasCustom = !!readCustomVideos()[e.id];
  const rec = computeRecords(state.workouts).get(normName(e.name));
  const video = vid
    ? `<div class="video-box"><button type="button" class="video-poster" data-action="play-video" data-vid="${esc(vid)}" style="background-image:url('https://i.ytimg.com/vi/${esc(vid)}/hqdefault.jpg')" aria-label="Putar video tutorial"><span class="video-play"><i data-lucide="play" class="h-7 w-7"></i></span></button></div>`
    : `<div class="video-box flex flex-col items-center justify-center gap-2 p-4 text-center"><i data-lucide="video-off" class="h-8 w-8 text-slate-600"></i><p class="text-sm text-slate-400">Belum ada video tersemat untuk gerakan ini.</p></div>`;
  const list = (items, icon, cls) => items.map((t) => `<li class="flex gap-2.5"><i data-lucide="${icon}" class="mt-0.5 h-4 w-4 shrink-0 ${cls}"></i><span class="text-sm leading-relaxed text-slate-300">${esc(t)}</span></li>`).join('');
  return `
    <div class="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-800 bg-[#0b1220]/95 p-4 backdrop-blur">
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">${catBadge(e.category)}<span class="text-xs text-slate-500">${esc(e.level)} · ${esc(e.equipment)}</span></div>
        <h2 class="mt-2 font-display text-3xl font-bold uppercase tracking-wide">${esc(e.name)}</h2>
      </div>
      <button class="icon-btn shrink-0" data-action="close-sheet" aria-label="Tutup"><i data-lucide="x" class="h-5 w-5"></i></button>
    </div>
    <div class="space-y-6 p-4">
      <div class="flex flex-wrap gap-1.5">${e.muscles.map((m) => `<span class="rounded-full border border-slate-700 bg-slate-800/50 px-2.5 py-1 text-xs text-slate-300">${esc(m)}</span>`).join('')}</div>

      <div>
        ${video}
        <div class="mt-3 flex flex-wrap gap-2">
          <a href="${youtubeSearchUrl(e)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost !px-3 !py-2 text-xs"><i data-lucide="youtube" class="h-3.5 w-3.5"></i>Cari tutorial di YouTube</a>
          ${e.guide ? `<a href="${esc(e.guide.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost !px-3 !py-2 text-xs"><i data-lucide="book-open" class="h-3.5 w-3.5"></i>${esc(e.guide.title)}</a>` : ''}
        </div>
        <form id="learn-video-form" class="mt-3 flex gap-2" data-id="${e.id}" novalidate>
          <input id="learn-video-input" type="text" class="input !py-2 text-sm" placeholder="Tempel link YouTube untuk dipasang di sini" autocomplete="off" />
          <button type="submit" class="btn btn-ghost shrink-0 !py-2 text-xs">Pasang</button>
        </form>
        <p class="mt-1.5 text-xs text-slate-500">Video pilihan Anda tersimpan di perangkat ini.${hasCustom ? ' <button type="button" data-action="remove-video" class="text-rose-400 hover:underline">Hapus video kustom</button>' : ''}</p>
      </div>

      <div>
        <h3 class="mb-3 font-display text-xl font-semibold uppercase tracking-wide">Cara melakukan</h3>
        <ol class="space-y-3">${e.steps.map((s, i) => `<li class="flex gap-3"><span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-400">${i + 1}</span><p class="text-sm leading-relaxed text-slate-300">${esc(s)}</p></li>`).join('')}</ol>
      </div>

      <div>
        <h3 class="mb-3 flex items-center gap-2 font-display text-xl font-semibold uppercase tracking-wide"><i data-lucide="lightbulb" class="h-4 w-4 text-amber-400"></i>Tips</h3>
        <ul class="space-y-2">${list(e.tips, 'check', 'text-emerald-400')}</ul>
      </div>

      <div>
        <h3 class="mb-3 flex items-center gap-2 font-display text-xl font-semibold uppercase tracking-wide"><i data-lucide="circle-x" class="h-4 w-4 text-rose-400"></i>Kesalahan umum</h3>
        <ul class="space-y-2">${list(e.mistakes, 'x', 'text-rose-400')}</ul>
      </div>

      ${rec ? `<div class="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200"><i data-lucide="trophy" class="mr-1.5 inline h-4 w-4"></i>Rekor Anda: <b>${fmtNum(rec.maxWeight)} kg</b> × ${rec.maxReps} reps · estimasi 1RM ${fmtNum(rec.e1rm)} kg</div>` : ''}
      <p class="text-xs text-slate-500">Informasi ini bersifat umum. Jika terasa nyeri tajam atau Anda baru pertama kali mencoba beban berat, minta arahan pelatih.</p>
      <button class="btn btn-primary w-full" data-action="log-exercise" data-id="${e.id}"><i data-lucide="plus" class="h-4 w-4"></i>Catat gerakan ini</button>
    </div>`;
}

function renderLearnDetail() {
  const e = EXERCISES.find((x) => x.id === state.learnOpen); if (!e) return;
  const panel = $('#learn-sheet-panel'); const top = panel.scrollTop;
  $('#learn-sheet-body').innerHTML = learnDetailHTML(e);
  panel.scrollTop = top;
  refreshIcons();
}
function openLearn(id) {
  if (!EXERCISES.some((x) => x.id === id)) return;
  state.learnOpen = id;
  renderLearnDetail();
  $('#learn-sheet-panel').scrollTop = 0;
  const sheet = $('#learn-sheet'); sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeLearn() {
  state.learnOpen = null;
  const sheet = $('#learn-sheet'); sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  setTimeout(() => { if (!state.learnOpen) $('#learn-sheet-body').innerHTML = ''; }, 350); // hentikan video setelah animasi tutup
}

/** Tambahkan gerakan dari perpustakaan ke sesi Logger yang sedang dibuat */
function addExerciseToLogger(e) {
  const d = state.draft; if (!d) return;
  const first = d.exercises[0];
  const blank = d.exercises.length === 1 && !first.name.trim() && first.sets.every((s) => !s.reps && !s.weight && !s.done);
  let target = first;
  if (blank) d.category = e.category;
  else { target = newExercise(); d.exercises.push(target); }
  target.name = e.name;
  const prev = lastPerformance(e.name);
  if (prev) target.sets.forEach((s) => { s.reps = prev.reps; s.weight = prev.weight; });
  saveDraft(); renderLogger(); closeLearn();
  location.hash = '#log';
  toast(`“${e.name}” ditambahkan ke sesi.`, 'success', 2200);
}

/** Dari tombol di Logger: buka tutorial gerakan yang cocok, atau tampilkan pencarian di menu Belajar */
function openTutorialForName(name) {
  const key = normName(name);
  const match = key && EXERCISES.find((e) => normName(e.name) === key)
    || (key.length >= 4 && EXERCISES.find((e) => key.includes(normName(e.name)) || normName(e.name).includes(key)));
  if (match) { location.hash = '#learn'; openLearn(match.id); return; }
  learnState.cat = 'all'; learnState.q = name.trim();
  $('#learn-search').value = learnState.q;
  renderLearn();
  location.hash = '#learn';
  if (key) toast(`Belum ada tutorial khusus “${name.trim()}”. Menampilkan hasil pencarian.`, 'info', 3200);
}

function bindLearn() {
  $('#learn-cats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) { learnState.cat = b.dataset.cat; renderLearn(); } });
  $('#learn-search').addEventListener('input', (e) => { learnState.q = e.target.value; renderLearn(); });
  $('#learn-grid').addEventListener('click', (e) => { const b = e.target.closest('[data-learn]'); if (b) openLearn(b.dataset.learn); });

  const sheet = $('#learn-sheet');
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) return closeLearn();
    const b = e.target.closest('[data-action]'); if (!b) return;
    switch (b.dataset.action) {
      case 'close-sheet': closeLearn(); break;
      case 'play-video': {
        const box = b.closest('.video-box');
        box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.vid)}?autoplay=1&rel=0&playsinline=1" title="Video tutorial" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
        break;
      }
      case 'remove-video': writeCustomVideo(state.learnOpen, null); renderLearnDetail(); renderLearn(); toast('Video kustom dihapus.', 'delete', 2200); break;
      case 'log-exercise': { const ex = EXERCISES.find((x) => x.id === b.dataset.id); if (ex) addExerciseToLogger(ex); break; }
    }
  });
  sheet.addEventListener('submit', (e) => {
    if (e.target.id !== 'learn-video-form') return;
    e.preventDefault();
    const id = parseYouTubeId($('#learn-video-input').value);
    if (!id) return toast('Link YouTube tidak valid. Contoh: https://www.youtube.com/watch?v=…', 'warning', 3500);
    writeCustomVideo(e.target.dataset.id, id);
    renderLearnDetail(); renderLearn();
    toast('Video dipasang. Tekan tombol putar untuk menonton.', 'success', 2600);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && state.learnOpen) closeLearn(); });
  renderLearn();
}

function buildNav() {
  $('#nav-desktop').innerHTML = NAV.map((n) => `<a href="#${n.id}" data-nav="${n.id}" class="nav-link-d"><i data-lucide="${n.icon}" class="h-5 w-5"></i><span>${n.label}</span></a>`).join('');
  $('#nav-mobile').innerHTML = NAV.map((n) => `<a href="#${n.id}" data-nav="${n.id}" class="nav-link-m flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium text-slate-500 transition active:scale-90"><i data-lucide="${n.icon}" class="h-5 w-5"></i>${n.short || n.label}</a>`).join('');
}

function showView(id) {
  state.view = id;
  $$('.view').forEach((v) => {
    const on = v.id === `view-${id}`;
    v.classList.toggle('hidden', !on);
    if (on) { v.classList.remove('view-enter'); void v.offsetWidth; v.classList.add('view-enter'); }
  });
  $$('[data-nav]').forEach((a) => a.dataset.active = String(a.dataset.nav === id));
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  if (id === 'dashboard') requestAnimationFrame(() => Object.values(charts).forEach((c) => c?.resize()));
  renderTimer();
}
function routeFromHash() { const id = location.hash.slice(1); showView(VIEW_IDS.includes(id) ? id : 'dashboard'); }

function bindUI() {
  // Navigasi
  window.addEventListener('hashchange', () => { if (state.user) routeFromHash(); });
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]');
    if (g) { location.hash = '#' + g.dataset.goto; }
  });

  // Auth
  $$('.auth-tab').forEach((b) => b.addEventListener('click', () => setAuthTab(b.dataset.tab)));
  $('#auth-form').addEventListener('submit', submitAuth);
  $('#auth-guest').addEventListener('click', guestLogin);
  $('#auth-toggle-pw').addEventListener('click', () => {
    const i = $('#auth-password'); const show = i.type === 'password';
    i.type = show ? 'text' : 'password';
    $('#auth-toggle-pw').innerHTML = `<i data-lucide="${show ? 'eye-off' : 'eye'}" class="h-4 w-4"></i>`; refreshIcons();
  });
  $('#btn-logout-d').addEventListener('click', logout);
  $('#btn-logout-m').addEventListener('click', logout);

  // Dashboard
  $('#chart-metric').addEventListener('change', (e) => { state.chartMetric = e.target.value; renderDashboard(); });

  // Logger – field dasar
  $('#log-date').addEventListener('input', (e) => { state.draft.date = e.target.value; saveDraft(); });
  $('#log-notes').addEventListener('input', (e) => { state.draft.notes = e.target.value; saveDraft(); });
  $('#category-chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    state.draft.category = b.dataset.cat; saveDraft();
    $$('#category-chips .chip').forEach((c) => c.dataset.active = String(c.dataset.cat === b.dataset.cat));
    renderExercises();
  });
  $('#opt-autorest').addEventListener('change', (e) => { prefs.autoRest = e.target.checked; savePrefs(); });
  $('#btn-add-ex').addEventListener('click', () => {
    state.draft.exercises.push(newExercise()); saveDraft(); renderExercises();
    const last = $$('#exercise-list [data-ex]').at(-1);
    last?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('[data-field="name"]', last)?.focus({ preventScroll: true });
  });
  $('#btn-save-workout').addEventListener('click', saveWorkout);
  $('#log-cancel-edit').addEventListener('click', () => { resetDraft(); toast('Edit dibatalkan.', 'info', 2000); });

  // Logger – delegasi event pada daftar gerakan
  const list = $('#exercise-list');
  list.addEventListener('input', (e) => {
    const f = e.target.dataset.field; if (!f) return;
    const ex = state.draft.exercises[+e.target.closest('[data-ex]').dataset.ex];
    if (f === 'name') ex.name = e.target.value;
    else ex.sets[+e.target.closest('[data-set]').dataset.set][f] = e.target.value;
    saveDraft(); updateLogSummary();
  });
  list.addEventListener('change', (e) => {
    if (e.target.dataset.field !== 'name') return;
    const ex = state.draft.exercises[+e.target.closest('[data-ex]').dataset.ex];
    const prev = lastPerformance(ex.name);
    const first = ex.sets[0];
    if (prev && first && !first.reps && !first.weight && ex.sets.length === 1) {
      first.reps = prev.reps; first.weight = prev.weight; saveDraft(); renderExercises();
      toast(`Terisi dari sesi terakhir: ${fmtNum(prev.weight)} kg × ${prev.reps}`, 'info', 2400);
    }
  });
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]'); if (!btn) return;
    const exEl = btn.closest('[data-ex]'); const exIdx = +exEl.dataset.ex;
    const ex = state.draft.exercises[exIdx];
    const setEl = btn.closest('[data-set]'); const setIdx = setEl ? +setEl.dataset.set : -1;
    switch (btn.dataset.action) {
      case 'toggle-done': {
        const s = ex.sets[setIdx]; s.done = !s.done;
        btn.classList.toggle('checked', s.done); setEl.classList.toggle('is-done', s.done);
        if (s.done) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); if (navigator.vibrate) navigator.vibrate(20); }
        saveDraft(); updateLogSummary();
        if (s.done && prefs.autoRest) { startTimer(timer.preset); toast(`Rest timer ${timer.preset} detik dimulai.`, 'info', 1800); }
        break;
      }
      case 'add-set': {
        const prev = ex.sets.at(-1);
        ex.sets.push({ reps: prev?.reps ?? '', weight: prev?.weight ?? '', done: false });
        saveDraft(); renderExercises(); break;
      }
      case 'remove-set':
        if (ex.sets.length > 1) ex.sets.splice(setIdx, 1); else ex.sets[0] = newSet();
        saveDraft(); renderExercises(); break;
      case 'mark-all':
        { const all = ex.sets.every((s) => s.done); ex.sets.forEach((s) => (s.done = !all)); saveDraft(); renderExercises(); break; }
      case 'open-tutorial':
        openTutorialForName(ex.name); break;
      case 'remove-ex':
        if (state.draft.exercises.length > 1) state.draft.exercises.splice(exIdx, 1); else state.draft.exercises[0] = newExercise();
        saveDraft(); renderExercises(); break;
    }
  });

  // Timer
  $('#timer-presets').addEventListener('click', (e) => { const b = e.target.closest('[data-preset]'); if (b) setPreset(Number(b.dataset.preset)); });
  $('#btn-timer-toggle').addEventListener('click', () => (timer.running ? pauseTimer() : startTimer()));
  $('#btn-timer-reset').addEventListener('click', resetTimer);
  $('#btn-timer-minus').addEventListener('click', () => adjustTimer(-15));
  $('#btn-timer-plus').addEventListener('click', () => adjustTimer(15));
  $('#opt-sound').checked = prefs.sound;
  $('#opt-sound').addEventListener('change', (e) => { prefs.sound = e.target.checked; savePrefs(); if (e.target.checked) { unlockAudio(); beep(880, 0, 0.15); } });
  $('#timer-pill').addEventListener('click', () => { location.hash = '#timer'; });

  // Riwayat
  $('#history-cats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) { state.filters.cat = b.dataset.cat; renderHistory(); refreshIcons(); } });
  $('#history-search').addEventListener('input', (e) => { state.filters.q = e.target.value; renderHistory(); refreshIcons(); });
  $('#history-month').addEventListener('input', (e) => { state.filters.month = e.target.value; renderHistory(); refreshIcons(); });
  $('#history-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-action]'); if (!b) return;
    if (b.dataset.action === 'delete-workout') deleteWorkout(b.dataset.id);
    if (b.dataset.action === 'edit-workout') editWorkout(b.dataset.id);
  });

  // Body metrics
  $('#body-date').value = todayStr();
  $('#body-form').addEventListener('submit', saveMetric);
  $('#body-list').addEventListener('click', (e) => { const b = e.target.closest('[data-action="delete-metric"]'); if (b) deleteMetric(b.dataset.id); });

  // Menu Belajar
  bindLearn();

  // Status koneksi
  window.addEventListener('offline', () => toast('Anda offline. Perubahan akan disinkronkan saat kembali online.', 'warning', 4500));
  window.addEventListener('online', () => toast('Kembali online. Menyinkronkan data…', 'success', 2500));

  // Error global yang tidak tertangkap
  window.addEventListener('unhandledrejection', (e) => { console.error(e.reason); toast('Terjadi kesalahan: ' + (e.reason?.message || 'tidak diketahui'), 'error', 5000); });

  renderTimer();
}

async function boot() {
  buildNav();
  bindUI();
  refreshIcons();
  try {
    fb = await initFirebase();
  } catch (err) {
    console.error('Gagal memuat Firebase SDK:', err);
    fb = null;
    toast('Gagal memuat Firebase (cek koneksi/konfigurasi). Mode Demo tetap tersedia.', 'error', 5500);
  }
  if (fb) {
    fb.authM.onAuthStateChanged(fb.auth, handleAuthUser, (err) => {
      console.error(err); showAuth(); showAuthError(AUTH_ERRORS[err.code] || err.message);
    });
  } else if (localStorage.getItem('wpt_demo_active') === '1') {
    enterLocalMode();
  } else {
    showAuth();
  }
}

boot();
