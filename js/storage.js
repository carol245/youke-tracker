// 存储模块 - localStorage 封装

const STORAGE_KEY = 'baby_tracker_data';

function getData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('读取数据失败', e);
  }
  return { feedings: [], reminders: [] };
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('保存数据失败', e);
  }
}

// 生成简单唯一ID
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}

// 格式化日期 YYYY-MM-DD
function formatDate(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// 格式化时间 HH:MM
function formatTime(date) {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// 格式化月份 YYYY-MM
function formatMonth(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// 格式化中文日期 "2026年5月30日"
function formatDateCN(date) {
  const d = new Date(date);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

// 格式化中文月份 "2026年5月"
function formatMonthCN(yearMonth) {
  const [y, m] = yearMonth.split('-');
  return `${y}年${parseInt(m)}月`;
}

// 获取今天日期字符串
function getToday() {
  return formatDate(new Date());
}

// 获取当前时间字符串 HH:MM
function getNowTime() {
  return formatTime(new Date());
}

// 获取当前月份字符串
function getCurrentMonth() {
  return formatMonth(new Date());
}

// 获取ISO时间字符串
function getNowISO() {
  return new Date().toISOString();
}

// 获取某天的喂奶记录
function getMilkFeedings(dateStr) {
  const data = getData();
  return data.feedings
    .filter(f => f.type === 'milk' && formatDate(f.datetime) === dateStr)
    .sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
}

// 获取某天的辅食记录
function getSolidFeedings(dateStr) {
  const data = getData();
  return data.feedings
    .filter(f => f.type === 'solid' && formatDate(f.datetime) === dateStr)
    .sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
}

// 计算当天总奶量
function getTodayMilkTotal() {
  return getMilkFeedings(getToday()).reduce((sum, f) => sum + (f.amount || 0), 0);
}

// 获取某月所有喂奶记录
function getMonthMilkFeedings(yearMonth) {
  const data = getData();
  return data.feedings
    .filter(f => f.type === 'milk' && formatMonth(f.datetime) === yearMonth)
    .sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
}

// 获取某月所有辅食记录
function getMonthSolidFeedings(yearMonth) {
  const data = getData();
  return data.feedings
    .filter(f => f.type === 'solid' && formatMonth(f.datetime) === yearMonth)
    .sort((a, b) => new Date(a.datetime) - new Date(b.datetime));
}

// 添加喂养记录
function addFeeding(record) {
  const data = getData();
  data.feedings.push({
    id: genId(),
    ...record
  });
  saveData(data);
}

// 删除喂养记录
function deleteFeeding(id) {
  const data = getData();
  data.feedings = data.feedings.filter(f => f.id !== id);
  saveData(data);
}

// 获取所有提醒
function getReminders() {
  const data = getData();
  return data.reminders.sort((a, b) => new Date(a.targetTime) - new Date(b.targetTime));
}

// 添加提醒
function addReminder(reminder) {
  const data = getData();
  data.reminders.push({
    id: genId(),
    ...reminder
  });
  saveData(data);
}

// 删除提醒
function deleteReminder(id) {
  const data = getData();
  data.reminders = data.reminders.filter(r => r.id !== id);
  saveData(data);
}

// 标记提醒已通知
function markReminderNotified(id) {
  const data = getData();
  const reminder = data.reminders.find(r => r.id === id);
  if (reminder) reminder.notified = true;
  saveData(data);
}
