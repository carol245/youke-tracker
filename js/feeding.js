// 喂养记录模块 - 喝奶 + 辅食

let selectedMilkAmount = 0;
let selectedFood = '';

// ===== 喂奶记录 =====

function initMilkTab() {
  const today = getToday();
  document.getElementById('milkTime').value = getNowTime();
  renderMilkList();

  // 快捷奶量按钮
  document.querySelectorAll('#tab-milk .btn-amount').forEach(btn => {
    btn.addEventListener('click', function() {
      selectedMilkAmount = parseInt(this.dataset.amount);
      document.getElementById('milkAmount').value = selectedMilkAmount;
      document.querySelectorAll('#tab-milk .btn-amount').forEach(b => b.classList.remove('selected'));
      this.classList.add('selected');
    });
  });

  // 奶量输入时取消快捷选择
  document.getElementById('milkAmount').addEventListener('input', function() {
    selectedMilkAmount = 0;
    document.querySelectorAll('#tab-milk .btn-amount').forEach(b => b.classList.remove('selected'));
  });

  // 保存喂奶记录
  document.getElementById('btnSaveMilk').addEventListener('click', function() {
    const amount = parseInt(document.getElementById('milkAmount').value);
    if (!amount || amount <= 0) {
      showToast('请输入奶量');
      return;
    }
    const timeStr = document.getElementById('milkTime').value;
    const note = document.getElementById('milkNote').value.trim();
    const datetime = today + 'T' + timeStr + ':00';

    addFeeding({ type: 'milk', datetime, amount, foodType: '', note });
    document.getElementById('milkAmount').value = '';
    document.getElementById('milkNote').value = '';
    document.getElementById('milkTime').value = getNowTime();
    selectedMilkAmount = 0;
    document.querySelectorAll('#tab-milk .btn-amount').forEach(b => b.classList.remove('selected'));
    refreshMilkView();
    showToast('已记录喂奶 ' + amount + 'ml');
  });
}

function renderMilkList() {
  const list = document.getElementById('milkList');
  const feedings = getMilkFeedings(getToday());

  if (feedings.length === 0) {
    list.innerHTML = '<div class="empty-hint">暂无记录</div>';
  } else {
    list.innerHTML = feedings.map(f => `
      <div class="record-item">
        <div class="record-info">
          <div class="record-title">喝奶</div>
          <div class="record-meta">${formatTime(new Date(f.datetime))}${f.note ? ' · ' + f.note : ''}</div>
        </div>
        <span class="record-amount">${f.amount}ml</span>
        <button class="btn-delete" data-id="${f.id}">×</button>
      </div>
    `).join('');

    // 删除事件
    list.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', function() {
        deleteFeeding(this.dataset.id);
        refreshMilkView();
        showToast('已删除');
      });
    });
  }
}

function refreshMilkView() {
  renderMilkList();
  document.getElementById('todayMilkTotal').textContent = getTodayMilkTotal();
}

// ===== 辅食记录 =====

function initSolidTab() {
  document.getElementById('solidTime').value = getNowTime();
  renderSolidList();

  // 食物快捷标签
  document.querySelectorAll('#foodTags .btn-tag').forEach(btn => {
    btn.addEventListener('click', function() {
      selectedFood = this.dataset.food;
      document.getElementById('foodType').value = selectedFood;
      document.querySelectorAll('#foodTags .btn-tag').forEach(b => b.classList.remove('selected'));
      this.classList.add('selected');
    });
  });

  // 食物输入时取消快捷选择
  document.getElementById('foodType').addEventListener('input', function() {
    selectedFood = '';
    document.querySelectorAll('#foodTags .btn-tag').forEach(b => b.classList.remove('selected'));
  });

  // 保存辅食记录
  document.getElementById('btnSaveSolid').addEventListener('click', function() {
    const foodType = document.getElementById('foodType').value.trim();
    if (!foodType) {
      showToast('请输入食物种类');
      return;
    }
    const timeStr = document.getElementById('solidTime').value;
    const note = document.getElementById('solidNote').value.trim();
    const datetime = getToday() + 'T' + timeStr + ':00';

    addFeeding({ type: 'solid', datetime, amount: 0, foodType, note });
    document.getElementById('foodType').value = '';
    document.getElementById('solidNote').value = '';
    document.getElementById('solidTime').value = getNowTime();
    selectedFood = '';
    document.querySelectorAll('#foodTags .btn-tag').forEach(b => b.classList.remove('selected'));
    renderSolidList();
    showToast('已记录辅食：' + foodType);
  });
}

function renderSolidList() {
  const list = document.getElementById('solidList');
  const feedings = getSolidFeedings(getToday());

  if (feedings.length === 0) {
    list.innerHTML = '<div class="empty-hint">暂无记录</div>';
  } else {
    list.innerHTML = feedings.map(f => `
      <div class="record-item">
        <div class="record-info">
          <div class="record-title">${f.foodType || '辅食'}</div>
          <div class="record-meta">${formatTime(new Date(f.datetime))}${f.note ? ' · ' + f.note : ''}</div>
        </div>
        <button class="btn-delete" data-id="${f.id}">×</button>
      </div>
    `).join('');

    list.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', function() {
        deleteFeeding(this.dataset.id);
        renderSolidList();
        showToast('已删除');
      });
    });
  }
}
