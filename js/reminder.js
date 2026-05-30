// 提醒模块 - 定时提醒 + 浏览器通知

let reminderTimer = null;

function initReminder() {
  checkPermissionsAndSetup();
  renderReminderList();
  startReminderPolling();

  document.getElementById('btnReminder').addEventListener('click', openReminderModal);
  document.getElementById('btnCloseReminder').addEventListener('click', closeReminderModal);

  document.querySelector('#reminderModal .modal-backdrop').addEventListener('click', closeReminderModal);

  document.getElementById('btnSaveReminder').addEventListener('click', function() {
    const title = document.getElementById('reminderTitle').value.trim();
    const minutes = parseInt(document.getElementById('reminderMinutes').value);

    if (!title) {
      showToast('请输入提醒内容');
      return;
    }
    if (!minutes || minutes <= 0) {
      showToast('请输入有效的分钟数');
      return;
    }

    // 先请求通知权限
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') createReminder(title, minutes);
        else showToast('需要通知权限才能提醒');
      });
    } else if (Notification.permission === 'denied') {
      showToast('通知权限已被拒绝，请在浏览器设置中开启');
    } else {
      createReminder(title, minutes);
    }
  });
}

function checkPermissionsAndSetup() {
  if ('Notification' in window && Notification.permission === 'default') {
    // 安静处理，不主动弹窗，等用户创建提醒时再请求
  }
}

function createReminder(title, minutes) {
  const targetTime = new Date(Date.now() + minutes * 60 * 1000).toISOString();

  addReminder({
    title,
    targetTime,
    notified: false,
    repeat: false
  });

  document.getElementById('reminderTitle').value = '';
  document.getElementById('reminderMinutes').value = '30';
  renderReminderList();
  closeReminderModal();
  showToast(`已设置提醒：${minutes}分钟后${title}`);
}

function renderReminderList() {
  const list = document.getElementById('reminderList');
  const reminders = getReminders().filter(r => !r.notified);

  if (reminders.length === 0) {
    list.innerHTML = '<div class="empty-hint">暂无提醒</div>';
  } else {
    list.innerHTML = reminders.map(r => {
      const remain = Math.max(0, Math.round((new Date(r.targetTime) - new Date()) / 1000 / 60));
      const remainText = remain > 60
        ? `${Math.floor(remain / 60)}小时${remain % 60}分钟后`
        : `${remain}分钟后`;
      return `
        <div class="record-item">
          <div class="record-info">
            <div class="record-title">${r.title}</div>
            <div class="record-meta">⏰ ${remainText}</div>
          </div>
          <button class="btn-delete" data-id="${r.id}">×</button>
        </div>
      `;
    }).join('');

    list.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', function() {
        deleteReminder(this.dataset.id);
        renderReminderList();
        showToast('已删除提醒');
      });
    });
  }
}

function startReminderPolling() {
  if (reminderTimer) clearInterval(reminderTimer);

  reminderTimer = setInterval(function() {
    const reminders = getReminders().filter(r => !r.notified);
    let changed = false;

    reminders.forEach(r => {
      if (new Date() >= new Date(r.targetTime)) {
        markReminderNotified(r.id);
        changed = true;
        triggerNotification(r.title);
      }
    });

    if (changed) renderReminderList();
    // 每30秒刷新一次倒计时显示
    if (Math.floor(Date.now() / 1000) % 30 === 0) renderReminderList();
  }, 1000);
}

function triggerNotification(title) {
  // 浏览器通知
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('宝宝喂养提醒', {
      body: title,
      icon: 'icons/icon-192.png',
      vibrate: [200, 100, 200],
      tag: 'feeding-reminder',
      requireInteraction: true
    });
  }

  // 页面内 Toast
  showToast('⏰ ' + title + ' 时间到！');
}

function openReminderModal() {
  document.getElementById('reminderModal').classList.add('show');
  renderReminderList();
}

function closeReminderModal() {
  document.getElementById('reminderModal').classList.remove('show');
}
