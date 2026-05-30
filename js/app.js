// 主应用 - 初始化、Tab路由、全局功能

let currentTab = 'milk';

function init() {
  // 更新日期显示
  document.getElementById('currentDate').textContent = formatDateCN(new Date());

  // 初始化各模块
  initMilkTab();
  initSolidTab();
  initChartTab();
  initReminder();
  refreshMilkView();

  // Tab 切换
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      switchTab(this.dataset.tab);
    });
  });

  // 注册 Service Worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(function() {
      // 离线也能正常使用，SW注册失败不影响功能
    });
  }
}

function switchTab(tab) {
  currentTab = tab;

  // 更新 Tab 按钮
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === tab);
  });

  // 更新内容区
  document.querySelectorAll('.tab-content').forEach(s => {
    s.classList.toggle('active', s.id === 'tab-' + tab);
  });

  // 切换时刷新数据
  if (tab === 'milk') refreshMilkView();
  if (tab === 'solid') renderSolidList();
  if (tab === 'chart') renderChart();
}

// Toast 提示
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function() {
    toast.classList.remove('show');
  }, 2000);
}

// 启动应用
document.addEventListener('DOMContentLoaded', init);
