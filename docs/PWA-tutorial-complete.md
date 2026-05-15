# 📱 PWA 从零到部署：习惯打卡 App 完整教程

> 本文档详细记录了从零开始构建一个完整 PWA（Progressive Web App）的全过程，包含所有源代码、设计思路和部署步骤。

---

## 一、什么是 PWA？

PWA（Progressive Web App）是使用 Web 技术构建、但提供原生 App 体验的应用：

- **可安装** — 添加到手机桌面，像原生 App 一样打开
- **离线可用** — 通过 Service Worker 缓存资源
- **全屏体验** — 隐藏浏览器地址栏
- **HTTPS** — 安全传输
- **响应式** — 适配各种屏幕

---

## 二、项目规划

### 2.1 功能需求

"习惯打卡"App 包含 5 个页面：

| 页面 | 功能 |
|------|------|
| 今日打卡 | 日期、名言、习惯清单（勾选打卡）、奖励进度条 |
| 统计 | 连续天数、本月完成率、总打卡天数、月度日历 |
| 习惯管理 | 添加/编辑/删除习惯 |
| 奖励 | 设置目标、进度追踪、历史记录 |
| 设置 | 主题切换、名言管理、数据导出、重置 |

### 2.2 技术选型

| 层面 | 选择 | 理由 |
|------|------|------|
| 前端 | 原生 HTML5 + CSS3 + JS | 零依赖，轻量快速 |
| 存储 | localStorage | 无需后端，数据在本地 |
| 主题 | CSS Variables | 运行时切换零开销 |
| 离线 | Service Worker | 离线可用 |
| 部署 | Vercel | 免费 HTTPS + CDN |

### 2.3 文件结构

```
habit-tracker/
├── index.html          # 主页面（SPA Shell）
├── manifest.json       # PWA 配置清单
├── sw.js               # Service Worker
├── style.css           # 全局样式 + 主题变量
├── app.js              # 应用逻辑（路由、数据、渲染）
├── quotes.js           # 内置名言库（50条）
├── vercel.json         # Vercel 部署配置
├── icons/
│   ├── icon.svg        # SVG 图标
│   ├── icon-192.png    # 192×192 PNG 图标
│   └── icon-512.png    # 512×512 PNG 图标
└── docs/superpowers/   # 设计文档
```

---

## 三、HTML —— SPA 页面壳

SPA（Single Page Application）的核心：所有页面切换由 JS 控制，不刷新页面。

### 3.1 基本结构

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <meta name="theme-color" content="#fafafa" id="theme-color">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="打卡">
  <link rel="manifest" href="manifest.json">
  <!-- iOS 专用：必须用 PNG 图标 -->
  <link rel="apple-touch-icon" href="icons/icon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="icons/icon-192.png">
  <link rel="apple-touch-icon" sizes="512x512" href="icons/icon-512.png">
  <title>习惯打卡</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div id="app">
    <header id="app-header">
      <div id="page-title">今日</div>
    </header>
    <main id="page-content"></main>
    <!-- 底部 5 Tab 导航 -->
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
  <!-- 弹窗 -->
  <div id="modal-overlay" class="hidden">
    <div id="modal-box"><div id="modal-content"></div></div>
  </div>
  <!-- Toast 提示 -->
  <div id="toast" class="hidden"></div>
  <script src="quotes.js"></script>
  <script src="app.js"></script>
</body>
</html>
```

### 关键点

1. **`user-scalable=no`** — 防止移动端缩放
2. **`apple-mobile-web-app-capable`** — iOS 全屏运行
3. **`apple-touch-icon`** — iPhone 主屏幕图标必须 PNG
4. **`#page-content`** — 动态渲染区域，所有页面内容通过 JS 注入
5. **`data-page`** 属性 — 导航项的标识，与页面路由对应

---

## 四、CSS —— 主题系统

### 4.1 CSS Variables 实现双主题

```css
/* 浅色主题（默认，:root） */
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
}

/* 深色主题（通过 [data-theme="dark"] 切换） */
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
}
```

### 4.2 使用变量的方式

```css
body {
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: background 0.3s, color 0.3s;
}

.habit-check {
  border: 2px solid var(--border-color);
}
.habit-check.checked {
  background: var(--accent);
  color: var(--accent-text);
}
```

### 4.3 JS 切换主题

```javascript
function applyTheme(mode) {
  const html = document.documentElement;
  const meta = document.getElementById('theme-color');
  if (mode === 'dark') {
    html.setAttribute('data-theme', 'dark');
    meta.content = '#1a1a1a';
  } else if (mode === 'light') {
    html.removeAttribute('data-theme');
    meta.content = '#fafafa';
  } else { // system — 跟随系统
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      html.setAttribute('data-theme', 'dark');
      meta.content = '#1a1a1a';
    } else {
      html.removeAttribute('data-theme');
      meta.content = '#fafafa';
    }
  }
}

// 监听系统主题变化
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (Store.get().settings.theme === 'system') applyTheme('system');
});
```

### 关键点

- CSS Variables 比切换 class 类名更优雅，一处修改变量，所有使用处自动生效
- `transition: background 0.3s, color 0.3s` 产生平滑切换动画
- 三种模式：浅色（light）、深色（dark）、跟随系统（system）

---

## 五、JavaScript —— 数据层（Store）

### 5.1 数据模型

```javascript
{
  habits: [
    { id: "k8f3a9x2", name: "早起 7:00", createdAt: "2026-05-01", sortOrder: 0 }
  ],
  checkins: {
    "2026-05-13": ["habit-id-1", "habit-id-2"],
    "2026-05-12": ["habit-id-1"]
  },
  reward: { targetDays: 7, name: "买一本书", locked: true },
  rewardHistory: [
    { targetDays: 7, name: "买新耳机", achievedAt: "2026-05-01" }
  ],
  quotes: ["自定义名言"],
  settings: { theme: "system" }
}
```

### 5.2 Store 完整实现

```javascript
const Store = {
  _data: null,

  // 从 localStorage 加载数据
  load() {
    let raw;
    try { raw = localStorage.getItem('habitTracker'); } catch(e) { raw = null; }
    if (raw) {
      try { this._data = JSON.parse(raw); } catch(e) { this._data = null; }
    }
    // 首次使用初始化默认值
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

  // 保存到 localStorage
  save() {
    try { localStorage.setItem('habitTracker', JSON.stringify(this._data)); } catch(e) {}
  },

  get() { return this._data; },

  // === 习惯 CRUD ===
  addHabit(name) {
    // 生成唯一 ID：时间戳36进制 + 随机数
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const habit = { id, name: name.trim(), createdAt: new Date().toISOString().slice(0, 10), sortOrder: this._data.habits.length };
    this._data.habits.push(habit);
    this.save();
    return habit;
  },

  updateHabit(id, name) {
    const h = this._data.habits.find(h => h.id === id);
    if (h) { h.name = name.trim(); this.save(); }
  },

  deleteHabit(id) {
    this._data.habits = this._data.habits.filter(h => h.id !== id);
    // 同时删除该习惯的所有打卡记录
    Object.keys(this._data.checkins).forEach(date => {
      this._data.checkins[date] = this._data.checkins[date].filter(hid => hid !== id);
    });
    this.save();
  },

  // === 打卡 ===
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

  // === 连续天数计算（核心逻辑）===
  getHabitStreak(habitId) {
    let streak = 0;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const today = d.toISOString().slice(0, 10);
    // 如果今天没打卡，从昨天开始算连续
    if (!this.isChecked(habitId, today)) {
      d.setDate(d.getDate() - 1);
    }
    // 往前遍历直到断签
    while (true) {
      const dateStr = d.toISOString().slice(0, 10);
      if (this.isChecked(habitId, dateStr)) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
    return streak;
  },

  // 总体活跃连续天数（用于奖励进度）
  getActiveStreak() {
    let streak = 0;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    const today = d.toISOString().slice(0, 10);
    const todayActive = this._data.checkins[today] && this._data.checkins[today].length > 0;
    if (!todayActive) d.setDate(d.getDate() - 1);
    while (true) {
      const dateStr = d.toISOString().slice(0, 10);
      const arr = this._data.checkins[dateStr];
      if (arr && arr.length > 0) { streak++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return streak;
  },

  // === 统计 ===
  getMonthStats(year, month) {
    const m = String(month).padStart(2, '0');
    let checkedDays = 0, totalDays = 0;
    const daysInMonth = new Date(year, month, 0).getDate();
    const todayStr = new Date().toISOString().slice(0, 10);
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${m}-${String(day).padStart(2, '0')}`;
      const arr = this._data.checkins[dateStr];
      if (arr && arr.length > 0) checkedDays++;
      if (dateStr <= todayStr) totalDays++;
    }
    return { checkedDays, totalDays, rate: totalDays > 0 ? Math.round(checkedDays / totalDays * 100) : 0 };
  },

  getTotalActiveDays() {
    return Object.values(this._data.checkins).filter(arr => arr.length > 0).length;
  },

  // === 奖励 ===
  setReward(targetDays, name) {
    this._data.reward = { targetDays, name: name.trim(), locked: true };
    this.save();
  },

  claimReward() {
    const r = this._data.reward;
    if (r.locked && this.getActiveStreak() >= r.targetDays) {
      this._data.rewardHistory.push({
        targetDays: r.targetDays, name: r.name,
        achievedAt: new Date().toISOString().slice(0, 10)
      });
      this._data.reward = { targetDays: 7, name: '', locked: false };
      this.save();
      return true;
    }
    return false;
  },

  // === 设置 ===
  addQuote(text) { this._data.quotes.push(text.trim()); this.save(); },
  deleteQuote(index) { this._data.quotes.splice(index, 1); this.save(); },
  updateSetting(key, value) { this._data.settings[key] = value; this.save(); },
  exportData() { return JSON.stringify(this._data, null, 2); },
  resetAll() {
    localStorage.removeItem('habitTracker');
    this._data = null;
    this.load();
    this.save();
  }
};
```

### 关键点

1. **ID 生成**：`Date.now().toString(36) + Math.random()` 确保唯一性
2. **日期格式**：统一 `YYYY-MM-DD` 字符串
3. **连续天数算法**：从今天/昨天开始往前遍历，遇到断签停止
4. **`try-catch`** 包裹 localStorage 操作，防止隐私模式或存储满时报错

---

## 六、页面路由

```javascript
let currentPage = 'today';

function navigateTo(page) {
  currentPage = page;
  // 底部导航高亮切换
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
  // 更新标题
  const titles = { today:'今日', stats:'统计', habits:'习惯', rewards:'奖励', settings:'设置' };
  document.getElementById('page-title').textContent = titles[page];
  // 渲染对应页面
  renderPage(page);
}

function renderPage(page) {
  const container = document.getElementById('page-content');
  const renderers = {
    today: renderToday,
    stats: renderStats,
    habits: renderHabits,
    rewards: renderRewards,
    settings: renderSettings
  };
  renderers[page](container);
}

// 绑定导航点击事件
document.querySelectorAll('.nav-item').forEach(el => {
  el.addEventListener('click', () => navigateTo(el.dataset.page));
});
```

### 关键点

- 每次渲染先清空 `container.innerHTML` 再填充，保证页面干净
- 事件绑定在每次 `innerHTML` 赋值之后重新绑定（DOM 被替换了）

---

## 七、各页面实现详解

### 7.1 今日打卡页

亮点功能：每日名言（随机展示）、习惯勾选、连续天数、奖励进度条。

```javascript
function renderToday(container) {
  const data = Store.get();
  const today = new Date().toISOString().slice(0, 10);
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const d = new Date();
  const dateStr = `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日 星期${weekdays[d.getDay()]}`;
  const quote = getRandomQuote(data.quotes);
  const streak = Store.getActiveStreak();

  // 空状态处理
  if (data.habits.length === 0) {
    habitsHtml = '<div ...>还没有习惯，去"习惯"页面添加吧</div>';
  } else {
    // 渲染每个习惯 + 打卡按钮
    data.habits.forEach(h => {
      // ...
    });
  }

  container.innerHTML = `
    <div class="today-header">
      <div class="today-date">${dateStr}</div>
      <div class="today-quote">"${quote}"</div>
    </div>
    <div class="habits-list">${habitsHtml}</div>
    ${rewardHtml}
  `;

  // 重新绑定点击事件
  container.querySelectorAll('.habit-check').forEach(el => {
    el.addEventListener('click', function() {
      Store.toggleCheckin(this.dataset.id, today);
      renderToday(container);  // 重新渲染
    });
  });
}
```

### 7.2 统计页 — 月度日历

用 CSS Grid 实现日历网格，代码量极少。

```javascript
function renderStats(container) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const monthStats = Store.getMonthStats(year, month);

  // 构建日历：7列 Grid
  const firstDay = new Date(year, month - 1, 1).getDay(); // 0=周日
  const daysInMonth = new Date(year, month, 0).getDate();

  let calHtml = '<div class="cal-grid">';
  // 星期头
  ['日','一','二','三','四','五','六'].forEach(w => {
    calHtml += `<div class="cal-weekday">${w}</div>`;
  });
  // 月首空白格
  for (let i = 0; i < firstDay; i++) calHtml += '<div></div>';
  // 日期格
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const checked = Store.get().checkins[dateStr]?.length > 0;
    calHtml += `<div class="cal-day ${checked ? 'checked' : ''}">${day}</div>`;
  }
  calHtml += '</div>';
}
```

CSS 日历：

```css
.cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  text-align: center;
}
.cal-weekday { font-size: 11px; color: var(--text-muted); padding: 6px 0; }
.cal-day { font-size: 13px; padding: 8px 0; border-radius: 50%; }
.cal-day.checked { background: var(--accent); color: var(--accent-text); }
```

### 7.3 习惯管理页

```javascript
function renderHabits(container) {
  // 习惯列表 + 编辑/删除按钮
  let listHtml = '';
  data.habits.forEach(h => {
    listHtml += `
      <div class="habit-mgmt-item">
        <span>${h.name}</span>
        <div class="habit-mgmt-actions">
          <button onclick="editHabit('${h.id}')">✎</button>
          <button onclick="deleteHabit('${h.id}')">✕</button>
        </div>
      </div>
    `;
  });
  container.innerHTML = `
    <div class="habit-mgmt-list">${listHtml}</div>
    <button onclick="showAddHabitModal()">+ 添加新习惯</button>
  `;
}

// Modal 弹窗封装
function showModal(html) {
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-overlay').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}
```

### 关键点

- 使用了全局函数（`onclick` 属性调用），因此函数需要定义在全局作用域
- Modal 弹窗复用一套模板，通过参数注入不同内容
- 删除操作有二次确认弹窗，防止误删

---

## 八、PWA 配置

### 8.1 manifest.json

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
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
```

字段详解：

| 字段 | 作用 | 必填 |
|------|------|------|
| `name` | 应用全称 | 是 |
| `short_name` | 主屏幕图标下的短名称 | 推荐 |
| `start_url` | 启动时打开的路径 | 是 |
| `display` | standalone=无浏览器栏, fullscreen=全屏 | 是 |
| `background_color` | 启动闪屏背景色 | 推荐 |
| `theme_color` | 浏览器状态栏颜色 | 推荐 |
| `orientation` | 强制 portrait 竖屏 | 可选 |
| `icons` | 应用图标数组 | 是 |

### 8.2 Service Worker (sw.js)

```javascript
const CACHE = 'habit-tracker-v1';
const URLS = [
  'index.html', 'style.css', 'app.js', 'quotes.js',
  'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'
];

// 安装：预缓存所有资源
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(URLS))
      .then(() => self.skipWaiting())
  );
});

// 激活：清理旧版本缓存
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
});

// 拦截请求：缓存优先，网络兜底
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request)
      .then(r => r || fetch(e.request).catch(() => caches.match('index.html')))
  );
});
```

### 8.3 注册 Service Worker

在 `index.html` 的 `</body>` 前添加：

```html
<script>
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
</script>
```

### Service Worker 生命周期

```
注册 → 安装(install) → 激活(activate) → 运行(fetch)
```

1. **install**：预缓存所有资源到浏览器缓存
2. **activate**：删除旧版本缓存，确保使用最新版本
3. **fetch**：拦截每个网络请求，有缓存用缓存，无缓存从网络获取

---

## 九、iOS PWA 特殊处理

苹果对 PWA 的支持和 Android 不同，需要额外配置。

### 9.1 图标：PNG 格式

iOS **不支持** manifest.json 中的 SVG 图标（包括 data URI 格式）。必须提供 PNG 文件：

```html
<link rel="apple-touch-icon" href="icons/icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="icons/icon-192.png">
<link rel="apple-touch-icon" sizes="512x512" href="icons/icon-512.png">
```

### 9.2 用 Node.js 生成 PNG 图标

无需任何图片处理库，纯 JS 即可生成有效 PNG：

```javascript
const fs = require('fs');
const zlib = require('zlib');

function crc32(buf) {
  let c = 0xffffffff;
  const t = new Int32Array(256);
  for (let i = 0; i < 256; i++) {
    let v = i;
    for (let j = 0; j < 8; j++) v = (v & 1) ? (0xedb88320 ^ (v >>> 1)) : (v >>> 1);
    t[i] = v;
  }
  for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function generatePNG(size) {
  // PNG Signature
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  // IHDR: 图片头信息
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8bit RGB

  // 像素数据生成 + zlib 压缩
  const raw = generatePixels(size);
  const compressed = zlib.deflateSync(raw);

  return Buffer.concat([
    sig, pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}
```

### 9.3 iOS 专用 Meta

```html
<!-- 全屏显示 -->
<meta name="apple-mobile-web-app-capable" content="yes">
<!-- 状态栏样式 -->
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<!-- 主屏幕标题 -->
<meta name="apple-mobile-web-app-title" content="打卡">
```

---

## 十、部署到 Vercel

### 10.1 vercel.json

SPA 应用需要将所有 URL 指向 index.html，否则刷新会 404：

```json
{
  "version": 2,
  "outputDirectory": ".",
  "routes": [
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

### 10.2 部署步骤

```bash
# 1. 安装 Vercel CLI
npm i -g vercel

# 2. 登录（浏览器会打开授权页面）
vercel login

# 3. 部署到生产环境
cd habit-tracker
vercel deploy --prod
```

### 10.3 部署成果

- 获取 `https://xxx.vercel.app` 永久免费链接
- 自动 HTTPS 证书（无需手动配置）
- 全球 CDN 节点加速
- 支持绑定自定义域名

---

## 十一、常见问题与坑

### 11.1 问题排查清单

| 问题 | 原因 | 解决 |
|------|------|------|
| iOS 图标不显示 | SVG/data URI 不被 iOS 支持 | 用 PNG 文件 + apple-touch-icon |
| Service Worker 不注册 | 未使用 HTTPS | Vercel 部署自带 HTTPS |
| 添加到主屏幕失败 | 缺少 manifest.json 或 icons | 配置完整的 manifest |
| Vercel 刷新 404 | SPA 路由未配置 | 添加 vercel.json |
| Vercel CLI 登录无效 | npx 缓存问题 | 用 `npm i -g vercel` 全局安装 |
| 深色模式不生效 | CSS Variables 拼写错误 | 检查 `var(--xxx)` 名称一致 |

### 11.2 PWA 调试技巧

- **Chrome DevTools → Application → Manifest**：查看 PWA 配置是否完整
- **Chrome DevTools → Application → Service Workers**：查看 SW 状态
- **Chrome DevTools → Network → Offline**：测试离线功能
- **iOS Safari → 设置 → Safari → 高级 → Web Inspector**：连接 Mac 调试

### 11.3 PWA 核验清单

- [ ] manifest.json 配置完整（name, icons, start_url, display）
- [ ] Service Worker 注册成功
- [ ] 离线访问正常
- [ ] 添加到主屏幕正常
- [ ] 启动闪屏正常
- [ ] iOS 图标显示正常
- [ ] HTTPS 部署完成

---

## 十二、总结

### 12.1 从零到部署全流程

```
需求分析 → 设计 → HTML 结构 → CSS 主题 → JS 数据层
→ JS 路由 → 各页面渲染 → PWA 配置 → iOS 优化 → 部署上线
```

### 12.2 代码量

| 文件 | 行数 | 职责 |
|------|------|------|
| index.html | ~60 | SPA 页面壳 + meta 标签 |
| style.css | ~170 | 样式 + CSS Variables 主题 |
| app.js | ~675 | 数据层 + 路由 + 5个页面渲染 |
| quotes.js | ~50 | 50条内置名言 |
| sw.js | ~20 | Service Worker |
| **总计** | **~975** | |

### 12.3 扩展方向

- 添加后端数据库实现云同步
- 推送通知（Web Push API）
- 数据统计图表（Chart.js）
- 多语言支持
- 用 Electron 打包桌面版

### 12.4 快速复用指南

如果要基于这个模板创建你自己的 PWA：

1. 复制 `index.html` 并修改标题和 meta
2. 替换 `icons/` 里的图标文件
3. 在 `app.js` 中修改功能和样式
4. 运行 `vercel deploy --prod` 部署

---

*本教程来自「习惯打卡」PWA 项目实战，项目源码和在线体验：*
*https://habit-tracker-two-khaki.vercel.app*
