# 习惯打卡 App 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a personal habit tracking PWA with minimalist black/white theme for HarmonyOS mobile devices

**Architecture:** Single-page application (SPA) with vanilla HTML/CSS/JS, all data stored in localStorage, PWA for offline support and mobile home-screen installation. CSS Variables for theme switching between light/dark modes.

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), localStorage, PWA (Service Worker + manifest.json)

---

### Task 1: Project Scaffolding and Core HTML/CSS/JS Structure

**Files:**
- Create: `E:\claude code_out\habit-tracker\index.html`
- Create: `E:\claude code_out\habit-tracker\style.css`
- Create: `E:\claude code_out\habit-tracker\app.js`

- [ ] **Step 1: Create index.html — SPA shell with view container**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="theme-color" content="#fafafa" id="theme-color">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <link rel="manifest" href="manifest.json">
  <title>习惯打卡</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <!-- App shell -->
  <div id="app">
    <header id="app-header">
      <div id="page-title">今日</div>
    </header>
    <main id="page-content"></main>
    <nav id="bottom-nav">
      <div class="nav-item active" data-page="today">
        <span class="nav-icon">◉</span>
        <span class="nav-label">今日</span>
      </div>
      <div class="nav-item" data-page="stats">
        <span class="nav-icon">◈</span>
        <span class="nav-label">统计</span>
      </div>
      <div class="nav-item" data-page="habits">
        <span class="nav-icon">☰</span>
        <span class="nav-label">习惯</span>
      </div>
      <div class="nav-item" data-page="rewards">
        <span class="nav-icon">★</span>
        <span class="nav-label">奖励</span>
      </div>
      <div class="nav-item" data-page="settings">
        <span class="nav-icon">⚙</span>
        <span class="nav-label">设置</span>
      </div>
    </nav>
  </div>

  <!-- Modal overlay -->
  <div id="modal-overlay" class="hidden">
    <div id="modal-box">
      <div id="modal-content"></div>
    </div>
  </div>

  <!-- Toast notification -->
  <div id="toast" class="hidden"></div>

  <script src="quotes.js"></script>
  <script src="app.js"></script>
</body>
</html>
```

- [ ] **Step 2: Create style.css — CSS Variables and global styles**

```css
:root {
  --bg-primary: #fafafa;
  --bg-secondary: #ffffff;
  --bg-tertiary: #f0f0f0;
  --text-primary: #1a1a1a;
  --text-secondary: #666666;
  --text-muted: #999999;
  --border-color: #e0e0e0;
  --border-light: #eeeeee;
  --accent: #1a1a1a;
  --accent-text: #ffffff;
  --shadow: rgba(0,0,0,0.06);
  --completed-bg: #e8e8e8;
}

[data-theme="dark"] {
  --bg-primary: #1a1a1a;
  --bg-secondary: #222222;
  --bg-tertiary: #2a2a2a;
  --text-primary: #f0f0f0;
  --text-secondary: #aaaaaa;
  --text-muted: #777777;
  --border-color: #333333;
  --border-light: #2a2a2a;
  --accent: #f0f0f0;
  --accent-text: #1a1a1a;
  --shadow: rgba(0,0,0,0.2);
  --completed-bg: #2a2a2a;
}

* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { height: 100%; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }

body {
  background: var(--bg-primary);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
  transition: background 0.3s, color 0.3s;
}

#app {
  display: flex; flex-direction: column; height: 100vh; max-width: 480px; margin: 0 auto;
}

header {
  padding: 16px 20px 12px; border-bottom: 1px solid var(--border-light);
  background: var(--bg-primary); position: sticky; top: 0; z-index: 10;
}

#page-title { font-size: 20px; font-weight: 700; }

#page-content { flex: 1; overflow-y: auto; padding: 16px 20px; }

#bottom-nav {
  display: flex; border-top: 1px solid var(--border-color);
  background: var(--bg-secondary); padding: 6px 0 env(safe-area-inset-bottom, 6px) 0;
}

.nav-item {
  flex: 1; text-align: center; padding: 6px 0; cursor: pointer;
  color: var(--text-muted); transition: color 0.2s;
  -webkit-tap-highlight-color: transparent;
}
.nav-item.active { color: var(--accent); }
.nav-item .nav-icon { display: block; font-size: 20px; line-height: 1.4; }
.nav-item .nav-label { font-size: 10px; }

/* Modal */
#modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 100;
  display: flex; align-items: center; justify-content: center;
}
#modal-box {
  background: var(--bg-secondary); border-radius: 12px; padding: 24px;
  width: 85%; max-width: 360px; box-shadow: 0 4px 20px var(--shadow);
}
.hidden { display: none !important; }

/* Toast */
#toast {
  position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%);
  background: var(--accent); color: var(--accent-text); padding: 10px 20px;
  border-radius: 8px; font-size: 14px; z-index: 200;
  transition: opacity 0.3s;
}

/* Buttons */
.btn-primary {
  width: 100%; padding: 12px; background: var(--accent); color: var(--accent-text);
  border: none; border-radius: 8px; font-size: 15px; cursor: pointer;
}
.btn-primary:disabled { opacity: 0.3; cursor: not-allowed; }
.btn-danger { background: none; border: none; color: #e74c3c; font-size: 14px; cursor: pointer; }
```

- [ ] **Step 3: Create app.js — initial skeleton with page router, data store, and modal/toast helpers**

```javascript
// ===== Data Store =====
const Store = {
  _data: null,
  _dirty: false,

  load() {
    const raw = localStorage.getItem('habitTracker');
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
    localStorage.setItem('habitTracker', JSON.stringify(this._data));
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
const pages = ['today', 'stats', 'habits', 'rewards', 'settings'];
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

// ===== Init =====
function init() {
  Store.load();
  applyTheme(Store.get().settings.theme);
  navigateTo('today');
}
document.addEventListener('DOMContentLoaded', init);
```

- [ ] **Step 4: Create quotes.js — built-in quote library**

```javascript
const BUILTIN_QUOTES = [
  "千里之行，始于足下。",
  "不积跬步，无以至千里。",
  "业精于勤，荒于嬉。",
  "天行健，君子以自强不息。",
  "勿以恶小而为之，勿以善小而不为。",
  "读书破万卷，下笔如有神。",
  "宝剑锋从磨砺出，梅花香自苦寒来。",
  "少壮不努力，老大徒伤悲。",
  "黑发不知勤学早，白首方悔读书迟。",
  "书山有路勤为径，学海无涯苦作舟。",
  "路漫漫其修远兮，吾将上下而求索。",
  "滴水穿石，非一日之功。",
  "世上无难事，只怕有心人。",
  "一分耕耘，一分收获。",
  "有志者，事竟成。",
  "天将降大任于斯人也，必先苦其心志。",
  "学而不思则罔，思而不学则殆。",
  "温故而知新，可以为师矣。",
  "三人行，必有我师焉。",
  "知之者不如好之者，好之者不如乐之者。",
  "人生自古谁无死，留取丹心照汗青。",
  "长风破浪会有时，直挂云帆济沧海。",
  "天生我材必有用。",
  "会当凌绝顶，一览众山小。",
  "山重水复疑无路，柳暗花明又一村。",
  "沉舟侧畔千帆过，病树前头万木春。",
  "纸上得来终觉浅，绝知此事要躬行。",
  "问渠那得清如许，为有源头活水来。",
  "老当益壮，宁移白首之心。",
  "穷且益坚，不坠青云之志。",
  "博观而约取，厚积而薄发。",
  "古之立大事者，不惟有超世之才，亦必有坚忍不拔之志。",
  "贵有恒，何必三更眠五更起；最无益，只怕一日曝十日寒。",
  "日日行，不怕千万里；常常做，不怕千万事。",
  "天下大事，必作于细。",
  "合抱之木，生于毫末。",
  "九层之台，起于累土。",
  "胜人者有力，自胜者强。",
  "知不足者好学，耻下问者自满。",
  "学须静也，才须学也。",
  "非淡泊无以明志，非宁静无以致远。",
  "咬定青山不放松，立根原在破岩中。",
  "千磨万击还坚劲，任尔东西南北风。",
  "不经一番寒彻骨，怎得梅花扑鼻香。",
  "花开堪折直须折，莫待无花空折枝。",
  "明日复明日，明日何其多。我生待明日，万事成蹉跎。",
  "盛年不重来，一日难再晨。及时当勉励，岁月不待人。",
  "莫等闲，白了少年头，空悲切。",
  "志当存高远。",
  "心之所向，素履以往。"
];

function getRandomQuote(quotes) {
  const all = [...BUILTIN_QUOTES, ...quotes];
  return all.length > 0 ? all[Math.floor(Math.random() * all.length)] : '';
}
```

- [ ] **Step 5: Verify in browser** — Open `E:\claude code_out\habit-tracker\index.html` in browser, confirm SPA shell with 5-tab navigation shows, no console errors

- [ ] **Step 6: Commit**

```bash
git init
git add index.html style.css app.js quotes.js
git commit -m "feat: project scaffold with SPA shell, CSS theme system, and page router"
```


### Task 2: Data Store — Complete CRUD Operations

**Files:**
- Modify: `E:\claude code_out\habit-tracker\app.js` (replace Store stub with full implementation)

- [ ] **Step 1: Implement full Store with all data operations**

Add to `app.js` after the Store.load() method:

```javascript
// ===== Store — Full Implementation =====
const Store = {
  _data: null,

  load() {
    const raw = localStorage.getItem('habitTracker');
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
    localStorage.setItem('habitTracker', JSON.stringify(this._data));
  },

  get() { return this._data; },

  // Habits
  addHabit(name) {
    const habit = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: name.trim(), createdAt: new Date().toISOString().slice(0, 10), sortOrder: this._data.habits.length };
    this._data.habits.push(habit);
    this.save(); return habit;
  },

  updateHabit(id, name) {
    const h = this._data.habits.find(h => h.id === id);
    if (h) { h.name = name.trim(); this.save(); }
  },

  deleteHabit(id) {
    this._data.habits = this._data.habits.filter(h => h.id !== id);
    Object.keys(this._data.checkins).forEach(date => {
      this._data.checkins[date] = this._data.checkins[date].filter(hid => hid !== id);
    });
    this.save();
  },

  // Check-ins
  toggleCheckin(habitId, date) {
    if (!this._data.checkins[date]) this._data.checkins[date] = [];
    const idx = this._data.checkins[date].indexOf(habitId);
    if (idx === -1) {
      this._data.checkins[date].push(habitId);
    } else {
      this._data.checkins[date].splice(idx, 1);
    }
    this.save();
  },

  isChecked(habitId, date) {
    return this._data.checkins[date] && this._data.checkins[date].includes(habitId);
  },

  // Streak calculation (per habit)
  getHabitStreak(habitId) {
    let streak = 0;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    // Check if checked today — if not, start from yesterday
    const today = d.toISOString().slice(0, 10);
    if (!this.isChecked(habitId, today)) {
      d.setDate(d.getDate() - 1);
    }
    while (true) {
      const dateStr = d.toISOString().slice(0, 10);
      if (this.isChecked(habitId, dateStr)) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return streak;
  },

  // Overall active streak (for rewards)
  getActiveStreak() {
    let streak = 0;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const today = d.toISOString().slice(0, 10);
    const todayActive = this._data.checkins[today] && this._data.checkins[today].length > 0;
    if (!todayActive) {
      d.setDate(d.getDate() - 1);
    }
    while (true) {
      const dateStr = d.toISOString().slice(0, 10);
      const arr = this._data.checkins[dateStr];
      if (arr && arr.length > 0) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return streak;
  },

  // Monthly stats
  getMonthStats(year, month) {
    const m = String(month).padStart(2, '0');
    let checkedDays = 0, totalDays = 0;
    const daysInMonth = new Date(year, month, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${m}-${String(day).padStart(2, '0')}`;
      const arr = this._data.checkins[dateStr];
      if (arr && arr.length > 0) checkedDays++;
      if (dateStr <= new Date().toISOString().slice(0, 10)) totalDays++;
    }
    return { checkedDays, totalDays, rate: totalDays > 0 ? Math.round(checkedDays / totalDays * 100) : 0 };
  },

  // Total check-in days (any habit)
  getTotalActiveDays() {
    return Object.values(this._data.checkins).filter(arr => arr.length > 0).length;
  },

  // Reward
  setReward(targetDays, name) {
    this._data.reward = { targetDays, name: name.trim(), locked: true };
    this.save();
  },

  claimReward() {
    const r = this._data.reward;
    if (r.locked && this.getActiveStreak() >= r.targetDays) {
      this._data.rewardHistory.push({
        targetDays: r.targetDays,
        name: r.name,
        achievedAt: new Date().toISOString().slice(0, 10)
      });
      this._data.reward = { targetDays: 7, name: '', locked: false };
      this.save();
      return true;
    }
    return false;
  },

  // Quotes
  addQuote(text) {
    this._data.quotes.push(text.trim());
    this.save();
  },

  deleteQuote(index) {
    this._data.quotes.splice(index, 1);
    this.save();
  },

  // Settings
  updateSetting(key, value) {
    this._data.settings[key] = value;
    this.save();
    if (key === 'theme') applyTheme(value);
  },

  // Export
  exportData() {
    return JSON.stringify(this._data, null, 2);
  },

  // Reset
  resetAll() {
    localStorage.removeItem('habitTracker');
    this._data = null;
    this.load();
    this.save();
  }
};
```

Replace the stub Store in `app.js` with the full implementation above.

- [ ] **Step 2: Verify in browser** — Open browser console, run `Store.load()`, test `Store.addHabit('test')`, `Store.save()`, check localStorage, then `Store.deleteHabit(...)`, confirm no errors

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "feat: complete data store with CRUD, streaks, stats, and reward logic"
```


### Task 3: Theme System Implementation

**Files:**
- Modify: `E:\claude code_out\habit-tracker\app.js`

- [ ] **Step 1: Implement theme switching logic**

Add to `app.js` (before init):

```javascript
// ===== Theme =====
function applyTheme(mode) {
  const html = document.documentElement;
  const meta = document.getElementById('theme-color');
  if (mode === 'dark') {
    html.setAttribute('data-theme', 'dark');
    meta.content = '#1a1a1a';
  } else if (mode === 'light') {
    html.removeAttribute('data-theme');
    meta.content = '#fafafa';
  } else { // system
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) { html.setAttribute('data-theme', 'dark'); meta.content = '#1a1a1a'; }
    else { html.removeAttribute('data-theme'); meta.content = '#fafafa'; }
  }
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  const s = Store.get().settings.theme;
  if (s === 'system') applyTheme('system');
});
```

- [ ] **Step 2: Verify in browser** — Open browser, test `applyTheme('dark')` via console, page should turn dark; `applyTheme('light')` back to white; verify system mode works with OS theme change

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "feat: theme system with light/dark/system modes"
```


### Task 4: Home Page — Today Check-in

**Files:**
- Modify: `E:\claude code_out\habit-tracker\app.js`

- [ ] **Step 1: Implement renderToday() function**

Add to `app.js`:

```javascript
// ===== Today Page =====
function renderToday(container) {
  const data = Store.get();
  const today = new Date().toISOString().slice(0, 10);
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const d = new Date();
  const dateStr = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${weekdays[d.getDay()]}`;
  const quote = getRandomQuote(data.quotes);
  const streak = Store.getActiveStreak();
  const r = data.reward;

  let habitsHtml = '';
  if (data.habits.length === 0) {
    habitsHtml = '<div style="text-align:center;padding:40px 0;color:var(--text-muted);font-size:14px;">还没有习惯，去"习惯"页面添加吧</div>';
  } else {
    data.habits.forEach(h => {
      const checked = Store.isChecked(h.id, today);
      const hStreak = Store.getHabitStreak(h.id);
      habitsHtml += `
        <div class="habit-item" data-id="${h.id}">
          <div class="habit-info">
            <div class="habit-name">${h.name}</div>
            <div class="habit-streak">🔥 连续 ${hStreak} 天</div>
          </div>
          <div class="habit-check ${checked ? 'checked' : ''}" data-id="${h.id}">
            ${checked ? '✓' : ''}
          </div>
        </div>
      `;
    });
  }

  let rewardHtml = '';
  if (r.locked && r.name) {
    const progress = Math.min(streak / r.targetDays * 100, 100);
    rewardHtml = `
      <div class="reward-section">
        <div class="reward-header">
          <span>🎁 奖励进度</span>
          <span>${streak} / ${r.targetDays} 天</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>
        <div class="reward-desc">连续打卡 ${r.targetDays} 天 → ${r.name}</div>
        ${streak >= r.targetDays ? '<button class="btn-primary" onclick="claimReward()">领取奖励</button>' : ''}
      </div>
    `;
  } else if (!r.locked) {
    rewardHtml = '<div class="reward-section" style="color:var(--text-muted);font-size:13px;text-align:center;">去"奖励"页面设置你的第一个奖励目标</div>';
  }

  container.innerHTML = `
    <div class="today-header">
      <div class="today-date">${dateStr}</div>
      <div class="today-quote">"${quote}"</div>
    </div>
    <div class="habits-list">${habitsHtml}</div>
    ${rewardHtml}
  `;

  // Event listeners
  container.querySelectorAll('.habit-check').forEach(el => {
    el.addEventListener('click', function() {
      const id = this.dataset.id;
      Store.toggleCheckin(id, today);
      renderToday(container);
    });
  });
}

function claimReward() {
  if (Store.claimReward()) {
    showToast('🎉 奖励已领取！');
    renderPage('today');
  }
}
```

- [ ] **Step 2: Add CSS for today page styles**

Append to `style.css`:

```css
/* Today page */
.today-header { text-align: center; padding: 8px 0 16px; }
.today-date { font-size: 13px; color: var(--text-muted); margin-bottom: 8px; }
.today-quote { font-size: 15px; font-weight: 500; line-height: 1.6; color: var(--text-secondary); font-style: italic; padding: 0 8px; }

.habits-list { margin: 16px 0; }
.habit-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid var(--border-light); }
.habit-name { font-size: 15px; font-weight: 500; }
.habit-streak { font-size: 12px; color: var(--text-muted); margin-top: 2px; }
.habit-check { width: 30px; height: 30px; border-radius: 50%; border: 2px solid var(--border-color); display: flex; align-items: center; justify-content: center; font-size: 14px; cursor: pointer; transition: all 0.2s; color: var(--accent-text); }
.habit-check.checked { background: var(--accent); border-color: var(--accent); }

.reward-section { margin-top: 20px; padding: 16px; background: var(--bg-tertiary); border-radius: 10px; }
.reward-header { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 8px; }
.progress-bar { height: 4px; background: var(--border-color); border-radius: 2px; margin-bottom: 8px; overflow: hidden; }
.progress-fill { height: 100%; background: var(--accent); border-radius: 2px; transition: width 0.5s; }
.reward-desc { font-size: 12px; color: var(--text-secondary); margin-bottom: 8px; }
```

- [ ] **Step 3: Verify in browser** — Add default habits by running `Store.addHabit('早起 7:00')` and `Store.addHabit('阅读 30 分钟')` in console, then refresh and see habits listed. Click check circles to toggle. Verify streak display and empty state

- [ ] **Step 4: Commit**

```bash
git add app.js style.css
git commit -m "feat: today check-in page with habit list, streaks, quote, and reward progress"
```


### Task 5: Habit Management Page

**Files:**
- Modify: `E:\claude code_out\habit-tracker\app.js`

- [ ] **Step 1: Implement renderHabits()**

Add to `app.js`:

```javascript
// ===== Habits Page =====
function renderHabits(container) {
  const data = Store.get();
  let listHtml = '';
  if (data.habits.length === 0) {
    listHtml = '<div style="text-align:center;padding:40px 0;color:var(--text-muted);">还没有习惯，点击下方添加</div>';
  } else {
    data.habits.forEach((h, i) => {
      listHtml += `
        <div class="habit-mgmt-item">
          <span>${h.name}</span>
          <div class="habit-mgmt-actions">
            <button class="btn-icon" onclick="editHabit('${h.id}')">✎</button>
            <button class="btn-icon btn-danger-icon" onclick="deleteHabit('${h.id}')">✕</button>
          </div>
        </div>
      `;
    });
  }

  container.innerHTML = `
    <div class="habit-mgmt-list">${listHtml}</div>
    <button class="btn-primary" style="margin-top:16px;" onclick="showAddHabitModal()">+ 添加新习惯</button>
  `;
}

function showAddHabitModal() {
  showModal(`
    <h3 style="margin-bottom:16px;font-size:17px;">添加新习惯</h3>
    <input id="habit-input" class="modal-input" placeholder="输入习惯名称..." maxlength="30" autofocus>
    <div style="display:flex;gap:8px;margin-top:16px;">
      <button class="btn-primary" style="flex:1;" onclick="confirmAddHabit()">确定</button>
      <button class="btn-primary" style="flex:1;background:var(--bg-tertiary);color:var(--text-primary);" onclick="closeModal()">取消</button>
    </div>
  `);
  setTimeout(() => document.getElementById('habit-input').focus(), 100);
}

function confirmAddHabit() {
  const input = document.getElementById('habit-input');
  const name = input.value.trim();
  if (!name) { showToast('请输入习惯名称'); return; }
  Store.addHabit(name);
  closeModal();
  renderPage('habits');
  showToast('习惯已添加');
}

function editHabit(id) {
  const h = Store.get().habits.find(h => h.id === id);
  showModal(`
    <h3 style="margin-bottom:16px;font-size:17px;">编辑习惯</h3>
    <input id="habit-input" class="modal-input" value="${h.name}" maxlength="30" autofocus>
    <div style="display:flex;gap:8px;margin-top:16px;">
      <button class="btn-primary" style="flex:1;" onclick="confirmEditHabit('${id}')">保存</button>
      <button class="btn-primary" style="flex:1;background:var(--bg-tertiary);color:var(--text-primary);" onclick="closeModal()">取消</button>
    </div>
  `);
  setTimeout(() => document.getElementById('habit-input').focus(), 100);
}

function confirmEditHabit(id) {
  const input = document.getElementById('habit-input');
  const name = input.value.trim();
  if (!name) { showToast('请输入习惯名称'); return; }
  Store.updateHabit(id, name);
  closeModal();
  renderPage('habits');
  showToast('习惯已更新');
}

function deleteHabit(id) {
  const h = Store.get().habits.find(h => h.id === id);
  showModal(`
    <h3 style="margin-bottom:12px;font-size:17px;">删除习惯</h3>
    <p style="color:var(--text-secondary);font-size:14px;">确定删除「${h.name}」吗？打卡记录也会被清除。</p>
    <div style="display:flex;gap:8px;margin-top:16px;">
      <button class="btn-primary" style="flex:1;background:#e74c3c;" onclick="confirmDeleteHabit('${id}')">删除</button>
      <button class="btn-primary" style="flex:1;background:var(--bg-tertiary);color:var(--text-primary);" onclick="closeModal()">取消</button>
    </div>
  `);
}

function confirmDeleteHabit(id) {
  Store.deleteHabit(id);
  closeModal();
  renderPage('habits');
  showToast('习惯已删除');
}
```

- [ ] **Step 2: Add CSS for habits management**

Append to `style.css`:

```css
/* Habits management */
.habit-mgmt-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 0; border-bottom: 1px solid var(--border-light); font-size: 15px;
}
.habit-mgmt-actions { display: flex; gap: 8px; }
.btn-icon { background: none; border: none; font-size: 16px; cursor: pointer; padding: 4px 8px; color: var(--text-muted); }
.btn-danger-icon { color: #e74c3c; }
.modal-input {
  width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: 6px;
  font-size: 15px; background: var(--bg-primary); color: var(--text-primary); outline: none;
}
.modal-input:focus { border-color: var(--accent); }
```

- [ ] **Step 3: Verify in browser** — Navigate to "习惯" tab, add a new habit via modal, edit name, delete habit. Confirm empty state works

- [ ] **Step 4: Commit**

```bash
git add app.js style.css
git commit -m "feat: habit management page with add/edit/delete and modal dialogs"
```


### Task 6: Stats Page with Calendar

**Files:**
- Modify: `E:\claude code_out\habit-tracker\app.js`

- [ ] **Step 1: Implement renderStats()**

Add to `app.js`:

```javascript
// ===== Stats Page =====
function renderStats(container) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const monthStats = Store.getMonthStats(year, month);
  const totalDays = Store.getTotalActiveDays();
  const streak = Store.getActiveStreak();

  // Build calendar grid
  const firstDay = new Date(year, month - 1, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month, 0).getDate();
  const today = now.toISOString().slice(0, 10);
  const weekHeaders = ['日', '一', '二', '三', '四', '五', '六'];

  let calendarHtml = '<div class="cal-grid">';
  weekHeaders.forEach(w => { calendarHtml += `<div class="cal-weekday">${w}</div>`; });
  for (let i = 0; i < firstDay; i++) { calendarHtml += '<div></div>'; }
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const data = Store.get().checkins[dateStr];
    const checked = data && data.length > 0;
    const isToday = dateStr === today;
    const cls = checked ? 'cal-day checked' : 'cal-day';
    calendarHtml += `<div class="${cls}" ${isToday ? 'style="font-weight:700;"' : ''}>${day}</div>`;
  }
  calendarHtml += '</div>';

  container.innerHTML = `
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-value">${streak}</div>
        <div class="stat-label">当前连续</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${monthStats.rate}%</div>
        <div class="stat-label">本月完成率</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${totalDays}</div>
        <div class="stat-label">总打卡天数</div>
      </div>
    </div>
    <div class="cal-section">
      <div class="cal-title">${year}年${month}月</div>
      ${calendarHtml}
    </div>
  `;
}
```

- [ ] **Step 2: Add CSS for stats page**

Append to `style.css`:

```css
/* Stats */
.stats-cards { display: flex; gap: 10px; margin-bottom: 20px; }
.stat-card { flex: 1; text-align: center; padding: 16px 8px; background: var(--bg-tertiary); border-radius: 10px; }
.stat-value { font-size: 26px; font-weight: 700; margin-bottom: 4px; }
.stat-label { font-size: 11px; color: var(--text-muted); }

.cal-section { margin-top: 4px; }
.cal-title { font-size: 14px; font-weight: 600; margin-bottom: 10px; }
.cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; }
.cal-weekday { font-size: 11px; color: var(--text-muted); padding: 6px 0; }
.cal-day { font-size: 13px; padding: 8px 0; border-radius: 50%; }
.cal-day.checked { background: var(--accent); color: var(--accent-text); }
```

- [ ] **Step 3: Verify in browser** — Navigate to "统计" tab. Check that stats cards show correct values. Calendar should highlight days with check-ins. Check empty state

- [ ] **Step 4: Commit**

```bash
git add app.js style.css
git commit -m "feat: stats page with metrics cards and monthly calendar"
```


### Task 7: Rewards Page

**Files:**
- Modify: `E:\claude code_out\habit-tracker\app.js`

- [ ] **Step 1: Implement renderRewards()**

Add to `app.js`:

```javascript
// ===== Rewards Page =====
function renderRewards(container) {
  const data = Store.get();
  const r = data.reward;
  const streak = Store.getActiveStreak();

  let currentHtml = '';
  if (r.locked && r.name) {
    const progress = Math.min(streak / r.targetDays * 100, 100);
    currentHtml = `
      <div class="reward-current">
        <div class="reward-label">🎯 当前奖励目标</div>
        <div class="reward-card">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <span>连续打卡</span>
            <span style="font-weight:600;">${r.targetDays} 天</span>
          </div>
          <div class="progress-bar" style="margin:8px 0;"><div class="progress-fill" style="width:${progress}%"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-secondary);">
            <span>已打卡 ${streak} 天</span>
            <span>奖励：${r.name}</span>
          </div>
          ${streak >= r.targetDays ? '<button class="btn-primary" style="margin-top:10px;" onclick="claimReward()">🎉 领取奖励</button>' : ''}
        </div>
      </div>
      <div class="reward-locked-note">当前奖励未完成，暂不可设置新奖励</div>
    `;
  } else {
    currentHtml = `
      <div class="reward-current">
        <div class="reward-label">🎯 设置新奖励</div>
        <div class="reward-card">
          <div style="margin-bottom:12px;">
            <label style="font-size:13px;color:var(--text-secondary);display:block;margin-bottom:4px;">目标天数</label>
            <input id="reward-days" class="modal-input" type="number" min="1" max="365" value="7">
          </div>
          <div style="margin-bottom:12px;">
            <label style="font-size:13px;color:var(--text-secondary);display:block;margin-bottom:4px;">奖励名称</label>
            <input id="reward-name" class="modal-input" placeholder="例如：买一本书" maxlength="50">
          </div>
          <button class="btn-primary" onclick="confirmSetReward()">设置奖励</button>
        </div>
      </div>
    `;
  }

  let historyHtml = '';
  if (data.rewardHistory.length > 0) {
    historyHtml = '<div class="reward-label" style="margin-top:20px;">📋 奖励历史</div>';
    data.rewardHistory.slice().reverse().forEach(h => {
      historyHtml += `<div class="reward-history-item">✅ 连续 ${h.targetDays} 天 → ${h.name} <span class="reward-date">${h.achievedAt}</span></div>`;
    });
  } else {
    historyHtml = '<div style="text-align:center;padding:20px 0;color:var(--text-muted);font-size:13px;">还没有完成的奖励记录</div>';
  }

  container.innerHTML = currentHtml + historyHtml;
}

function confirmSetReward() {
  const days = parseInt(document.getElementById('reward-days').value);
  const name = document.getElementById('reward-name').value.trim();
  if (!days || days < 1) { showToast('请输入有效的目标天数'); return; }
  if (!name) { showToast('请输入奖励名称'); return; }
  Store.setReward(days, name);
  renderPage('rewards');
  showToast('奖励已设置，完成前不可修改');
}
```

- [ ] **Step 2: Add CSS for rewards page**

Append to `style.css`:

```css
/* Rewards */
.reward-label { font-size: 14px; font-weight: 600; margin-bottom: 10px; }
.reward-card { background: var(--bg-secondary); padding: 14px; border-radius: 8px; border: 1px solid var(--border-light); }
.reward-locked-note { text-align: center; font-size: 12px; color: var(--text-muted); margin-top: 8px; }
.reward-history-item { background: var(--bg-tertiary); padding: 10px 12px; border-radius: 6px; font-size: 13px; margin-bottom: 6px; }
.reward-date { float: right; color: var(--text-muted); font-size: 11px; }
```

- [ ] **Step 3: Verify in browser** — Navigate to "奖励" tab. Test setting a reward. Verify button disables after setting. Test claiming reward when streak >= target. Verify history shows

- [ ] **Step 4: Commit**

```bash
git add app.js style.css
git commit -m "feat: rewards page with goal setting, progress tracking, and history"
```


### Task 8: Settings Page

**Files:**
- Modify: `E:\claude code_out\habit-tracker\app.js`

- [ ] **Step 1: Implement renderSettings()**

Add to `app.js`:

```javascript
// ===== Settings Page =====
function renderSettings(container) {
  const data = Store.get();
  const themeMap = { system: '跟随系统', light: '浅色', dark: '深色' };

  container.innerHTML = `
    <div class="settings-list">
      <div class="setting-item" onclick="showThemeModal()">
        <span>主题模式</span>
        <span class="setting-value">${themeMap[data.settings.theme]} 〉</span>
      </div>
      <div class="setting-item" onclick="showQuotesModal()">
        <span>名言库管理</span>
        <span class="setting-value">${BUILTIN_QUOTES.length + data.quotes.length} 条 〉</span>
      </div>
      <div class="setting-item" onclick="exportData()">
        <span>导出数据</span>
        <span class="setting-value">〉</span>
      </div>
      <div class="setting-item" onclick="showResetModal()" style="color:#e74c3c;">
        <span>重置所有数据</span>
        <span class="setting-value">〉</span>
      </div>
      <div class="setting-item" style="border:none;">
        <span>关于</span>
        <span class="setting-value">v1.0.0</span>
      </div>
    </div>
  `;
}

function showThemeModal() {
  const current = Store.get().settings.theme;
  showModal(`
    <h3 style="margin-bottom:16px;font-size:17px;">主题模式</h3>
    <div class="theme-options">
      <div class="theme-option ${current === 'system' ? 'active' : ''}" onclick="selectTheme('system')">
        <div class="theme-dot" style="background:linear-gradient(135deg,#fff 50%,#1a1a1a 50%);border:1px solid #ccc;"></div>
        <span>跟随系统</span>
      </div>
      <div class="theme-option ${current === 'light' ? 'active' : ''}" onclick="selectTheme('light')">
        <div class="theme-dot" style="background:#fff;border:1px solid #ccc;"></div>
        <span>浅色</span>
      </div>
      <div class="theme-option ${current === 'dark' ? 'active' : ''}" onclick="selectTheme('dark')">
        <div class="theme-dot" style="background:#1a1a1a;"></div>
        <span>深色</span>
      </div>
    </div>
    <button class="btn-primary" style="margin-top:16px;" onclick="closeModal()">关闭</button>
  `);
}

function selectTheme(mode) {
  Store.updateSetting('theme', mode);
  showThemeModal(); // refresh
  showToast('主题已切换');
}

function showQuotesModal() {
  const data = Store.get();
  let listHtml = '';
  BUILTIN_QUOTES.forEach((q, i) => {
    listHtml += `<div class="quote-item"><span class="quote-text">${q}</span></div>`;
  });
  data.quotes.forEach((q, i) => {
    listHtml += `<div class="quote-item"><span class="quote-text">${q}</span><button class="btn-icon btn-danger-icon" onclick="deleteCustomQuote(${i})">✕</button></div>`;
  });

  showModal(`
    <h3 style="margin-bottom:12px;font-size:17px;">名言库 (${BUILTIN_QUOTES.length + data.quotes.length} 条)</h3>
    <div style="max-height:300px;overflow-y:auto;margin-bottom:12px;">${listHtml}</div>
    <div style="display:flex;gap:8px;">
      <input id="quote-input" class="modal-input" placeholder="添加自定义名言..." maxlength="100">
      <button class="btn-primary" style="flex-shrink:0;padding:12px 16px;width:auto;" onclick="confirmAddQuote()">添加</button>
    </div>
    <button class="btn-primary" style="margin-top:8px;background:var(--bg-tertiary);color:var(--text-primary);" onclick="closeModal()">关闭</button>
  `);
}

function confirmAddQuote() {
  const input = document.getElementById('quote-input');
  const text = input.value.trim();
  if (!text) { showToast('请输入名言'); return; }
  Store.addQuote(text);
  showQuotesModal();
  showToast('名言已添加');
}

function deleteCustomQuote(index) {
  Store.deleteQuote(index);
  showQuotesModal();
  showToast('名言已删除');
}

function exportData() {
  const json = Store.exportData();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `习惯打卡数据_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('数据已导出');
}

function showResetModal() {
  showModal(`
    <h3 style="margin-bottom:12px;font-size:17px;color:#e74c3c;">重置所有数据</h3>
    <p style="color:var(--text-secondary);font-size:14px;">此操作将清除所有习惯、打卡记录和设置，不可恢复。确定要重置吗？</p>
    <div style="display:flex;gap:8px;margin-top:16px;">
      <button class="btn-primary" style="flex:1;background:#e74c3c;" onclick="confirmReset()">确定重置</button>
      <button class="btn-primary" style="flex:1;background:var(--bg-tertiary);color:var(--text-primary);" onclick="closeModal()">取消</button>
    </div>
  `);
}

function confirmReset() {
  Store.resetAll();
  closeModal();
  navigateTo('today');
  showToast('数据已重置');
}
```

- [ ] **Step 2: Add CSS for settings page**

Append to `style.css`:

```css
/* Settings */
.settings-list { background: var(--bg-secondary); border-radius: 10px; overflow: hidden; }
.setting-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 16px; border-bottom: 1px solid var(--border-light); font-size: 14px; cursor: pointer;
}
.setting-value { color: var(--text-muted); font-size: 13px; }

/* Theme options */
.theme-options { display: flex; gap: 10px; }
.theme-option {
  flex: 1; text-align: center; padding: 14px 8px; border: 2px solid var(--border-color);
  border-radius: 10px; cursor: pointer; font-size: 13px; transition: border-color 0.2s;
}
.theme-option.active { border-color: var(--accent); }
.theme-dot { width: 32px; height: 32px; border-radius: 50%; margin: 0 auto 6px; }

/* Quotes modal */
.quote-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border-light); font-size: 13px; }
.quote-text { color: var(--text-secondary); line-height: 1.5; }
```

- [ ] **Step 3: Verify in browser** — Settings page: test theme switching (light/dark/system), test adding/deleting custom quotes, test data export (downloads JSON), test reset (clears all data)

- [ ] **Step 4: Commit**

```bash
git add app.js style.css
git commit -m "feat: settings page with theme, quotes management, export, and reset"
```


### Task 9: PWA Setup — manifest.json and Service Worker

**Files:**
- Create: `E:\claude code_out\habit-tracker\manifest.json`
- Create: `E:\claude code_out\habit-tracker\sw.js`
- Modify: `E:\claude code_out\habit-tracker\index.html` (add PWA meta tags)

- [ ] **Step 1: Create manifest.json**

```json
{
  "name": "习惯打卡",
  "short_name": "打卡",
  "description": "简约黑白风格的个人习惯打卡工具",
  "start_url": ".",
  "display": "standalone",
  "background_color": "#fafafa",
  "theme_color": "#fafafa",
  "orientation": "portrait",
  "icons": [
    {
      "src": "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 192 192'><rect width='192' height='192' rx='32' fill='%231a1a1a'/><text x='96' y='130' text-anchor='middle' font-size='100' fill='white'>✓</text></svg>",
      "sizes": "192x192",
      "type": "image/svg+xml"
    },
    {
      "src": "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><rect width='512' height='512' rx='64' fill='%231a1a1a'/><text x='256' y='340' text-anchor='middle' font-size='240' fill='white'>✓</text></svg>",
      "sizes": "512x512",
      "type": "image/svg+xml"
    }
  ]
}
```

- [ ] **Step 2: Create service worker sw.js**

```javascript
const CACHE = 'habit-tracker-v1';
const URLS = ['index.html', 'style.css', 'app.js', 'quotes.js', 'manifest.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match('index.html')))
  );
});
```

- [ ] **Step 3: Register service worker in index.html**

Add before closing `</body>` tag (before the script tags):

```html
<script>
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
</script>
```

- [ ] **Step 4: Verify PWA** — Serve the app via a local HTTP server and test in browser:
  - Chrome: Open DevTools → Application → Manifest, verify manifest loads
  - Check Service Worker is registered
  - Test offline mode (DevTools → Network → Offline)

```bash
# Quick local server for testing
npx serve "E:/claude code_out/habit-tracker" -p 3000
# Or use Python: python -m http.server 3000 -d "E:/claude code_out/habit-tracker"
```

- [ ] **Step 5: Commit**

```bash
git add manifest.json sw.js index.html
git commit -m "feat: PWA setup with manifest.json and service worker for offline support"
```


### Self-Review Checklist

**1. Spec coverage check:**
- ✅ Today page with habit check-in, daily quote, reward progress — Task 4
- ✅ Habit management (add/edit/delete) — Task 5
- ✅ Stats page with metrics and monthly calendar — Task 6
- ✅ Rewards page with locked reward setting and history — Task 7
- ✅ Settings page with theme, quotes, export, reset — Task 8
- ✅ Theme switching (light/dark/system) — Task 3
- ✅ Built-in quote library with custom add/delete — Task 1 (quotes.js) + Task 8 (management UI)
- ✅ Local data storage (localStorage) — Task 2
- ✅ PWA (manifest.json + service worker) — Task 9
- ✅ Bottom 5-tab navigation — Task 1
- ✅ Black/white minimalist style with CSS variables — Task 1 + Task 3

**2. Placeholder scan:** No TODOs, TBDs, or incomplete sections remain.

**3. Type/name consistency:** All function names, Store method names, and CSS classes are consistent across tasks.
