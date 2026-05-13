// ===== Data Store =====
const Store = {
  _data: null,

  load() {
    let raw;
    try { raw = localStorage.getItem('habitTracker'); } catch(e) { raw = null; }
    if (raw) {
      try { this._data = JSON.parse(raw); } catch(e) { this._data = null; }
    }
    if (!this._data) {
      this._data = {
        habits: [],
        checkins: {},
        reward: { targetDays: 7, name: '', locked: false },
        rewardHistory: [],
        quotes: [],
        settings: { theme: 'system' }
      };
    }
    return this._data;
  },

  save() {
    try { localStorage.setItem('habitTracker', JSON.stringify(this._data)); } catch(e) {}
  },

  get() { return this._data; }
};

// ===== Modal =====
function showModal(html) {
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-overlay').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}
document.getElementById('modal-overlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeModal();
});

// ===== Toast =====
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2000);
}

// ===== Page Router =====
let currentPage = 'today';

function navigateTo(page) {
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  const titles = { today:'今日', stats:'统计', habits:'习惯', rewards:'奖励', settings:'设置' };
  document.getElementById('page-title').textContent = titles[page];
  renderPage(page);
}

document.querySelectorAll('.nav-item').forEach(el => {
  el.addEventListener('click', () => navigateTo(el.dataset.page));
});

// ===== Render Router =====
function renderPage(page) {
  const container = document.getElementById('page-content');
  if (page === 'today') renderToday(container);
  else if (page === 'stats') renderStats(container);
  else if (page === 'habits') renderHabits(container);
  else if (page === 'rewards') renderRewards(container);
  else if (page === 'settings') renderSettings(container);
}

// Stubs — will be implemented in later tasks
function renderToday(container) { container.innerHTML = '<div style="text-align:center;padding:40px 0;color:var(--text-muted);">今日打卡 — 加载中...</div>'; }
function renderStats(container) { container.innerHTML = ''; }
function renderHabits(container) { container.innerHTML = ''; }
function renderRewards(container) { container.innerHTML = ''; }
function renderSettings(container) { container.innerHTML = ''; }
function applyTheme(mode) {}

// ===== Init =====
function init() {
  Store.load();
  applyTheme(Store.get().settings.theme);
  navigateTo('today');
}
document.addEventListener('DOMContentLoaded', init);
