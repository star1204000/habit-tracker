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

  get() { return this._data; },

  // Habits
  addHabit(name) {
    const habit = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      sortOrder: this._data.habits.length
    };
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

  // Per-habit streak
  getHabitStreak(habitId) {
    let streak = 0;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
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

  // Overall active streak (for rewards) — any habit checked = active day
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
    const todayStr = new Date().toISOString().slice(0, 10);
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${m}-${String(day).padStart(2, '0')}`;
      const arr = this._data.checkins[dateStr];
      if (arr && arr.length > 0) checkedDays++;
      if (dateStr <= todayStr) totalDays++;
    }
    return { checkedDays, totalDays, rate: totalDays > 0 ? Math.round(checkedDays / totalDays * 100) : 0 };
  },

  // Total active days (any habit)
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
let _currentQuote = '';

function _refreshQuote() {
  _currentQuote = getRandomQuote(Store.get().quotes);
}

function navigateTo(page) {
  currentPage = page;
  _refreshQuote();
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

// ===== Today Page =====
function renderToday(container) {
  const data = Store.get();
  const today = new Date().toISOString().slice(0, 10);
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const d = new Date();
  const dateStr = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${weekdays[d.getDay()]}`;
  const quote = _currentQuote;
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
        <div class="habit-item">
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
        ${streak >= r.targetDays ? '<button class="btn-primary" onclick="claimReward()" style="margin-top:8px;">🎉 领取奖励</button>' : ''}
      </div>
    `;
  } else if (!r.locked) {
    rewardHtml = '<div class="reward-section" style="color:var(--text-muted);font-size:13px;text-align:center;padding:12px;">去"奖励"页面设置你的第一个奖励目标</div>';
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
  const todayStr = now.toISOString().slice(0, 10);
  const weekHeaders = ['日', '一', '二', '三', '四', '五', '六'];

  let calendarHtml = '<div class="cal-grid">';
  weekHeaders.forEach(w => { calendarHtml += `<div class="cal-weekday">${w}</div>`; });
  for (let i = 0; i < firstDay; i++) { calendarHtml += '<div></div>'; }
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const data = Store.get().checkins[dateStr];
    const checked = data && data.length > 0;
    const isToday = dateStr === todayStr;
    const dayClass = 'cal-day' + (checked ? ' checked' : '') + (isToday ? ' today' : '');
    calendarHtml += `<div class="${dayClass}">${day}</div>`;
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
        <div class="stat-label">本月完成</div>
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
// ===== Habits Page =====
function renderHabits(container) {
  const data = Store.get();
  let listHtml = '';
  if (data.habits.length === 0) {
    listHtml = '<div style="text-align:center;padding:40px 0;color:var(--text-muted);font-size:14px;">还没有习惯，点击下方添加</div>';
  } else {
    data.habits.forEach(h => {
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
  if (!h) return;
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
  if (!h) return;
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
  showThemeModal();
  showToast('主题已切换');
}

function showQuotesModal() {
  const data = Store.get();
  let listHtml = '';
  BUILTIN_QUOTES.forEach(q => {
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
  a.href = url;
  a.download = `习惯打卡数据_${new Date().toISOString().slice(0, 10)}.json`;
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

// ===== Theme =====
function applyTheme(mode) {
  const html = document.documentElement;
  const meta = document.getElementById('theme-color');
  if (mode === 'dark') {
    html.setAttribute('data-theme', 'dark');
    if (meta) meta.content = '#1a1a1a';
  } else if (mode === 'light') {
    html.removeAttribute('data-theme');
    if (meta) meta.content = '#fafafa';
  } else { // system
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      html.setAttribute('data-theme', 'dark');
      if (meta) meta.content = '#1a1a1a';
    } else {
      html.removeAttribute('data-theme');
      if (meta) meta.content = '#fafafa';
    }
  }
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  const s = Store.get().settings.theme;
  if (s === 'system') applyTheme('system');
});

// ===== Init =====
function init() {
  Store.load();
  applyTheme(Store.get().settings.theme);
  navigateTo('today');
}
document.addEventListener('DOMContentLoaded', init);
