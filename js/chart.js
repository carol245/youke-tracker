// 图表模块 - 月度奶量曲线图

let milkChart = null;
let chartMonth = getCurrentMonth();

function initChartTab() {
  updateChartMonthDisplay();
  renderChart();

  document.getElementById('btnPrevMonth').addEventListener('click', function() {
    chartMonth = shiftMonth(chartMonth, -1);
    updateChartMonthDisplay();
    renderChart();
  });

  document.getElementById('btnNextMonth').addEventListener('click', function() {
    const next = shiftMonth(chartMonth, 1);
    if (next <= getCurrentMonth()) {
      chartMonth = next;
      updateChartMonthDisplay();
      renderChart();
    }
  });
}

function updateChartMonthDisplay() {
  document.getElementById('chartMonth').textContent = formatMonthCN(chartMonth);
}

function shiftMonth(yearMonth, delta) {
  const [y, m] = yearMonth.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return formatMonth(d);
}

function renderChart() {
  const milkFeedings = getMonthMilkFeedings(chartMonth);
  const solidFeedings = getMonthSolidFeedings(chartMonth);

  // 汇总每日奶量
  const [year, month] = chartMonth.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const dailyData = {};
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    dailyData[ds] = 0;
  }

  milkFeedings.forEach(f => {
    const ds = formatDate(f.datetime);
    if (dailyData[ds] !== undefined) dailyData[ds] += f.amount;
  });

  const labels = Object.keys(dailyData).map(ds => ds.split('-')[2] + '日');
  const values = Object.values(dailyData);

  // 统计
  const totalMilk = values.reduce((sum, v) => sum + v, 0);
  const daysWithData = values.filter(v => v > 0).length;
  const avgMilk = daysWithData > 0 ? Math.round(totalMilk / daysWithData) : 0;

  document.getElementById('statTotal').textContent = totalMilk;
  document.getElementById('statAvg').textContent = avgMilk;
  document.getElementById('statSolidCount').textContent = solidFeedings.length;

  // 图表
  const ctx = document.getElementById('milkChart').getContext('2d');

  if (milkChart) milkChart.destroy();

  const today = getToday();
  const pointColors = labels.map((_, i) => {
    const ds = `${year}-${String(month).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
    return ds > today ? '#e0d0d0' : '#f0a0a0';
  });

  milkChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: '奶量 (ml)',
        data: values,
        borderColor: '#f0a0a0',
        backgroundColor: 'rgba(240, 160, 160, 0.08)',
        borderWidth: 2,
        pointBackgroundColor: pointColors,
        pointBorderColor: pointColors,
        pointRadius: 3,
        pointHoverRadius: 5,
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function(ctx) { return ctx.parsed.y + ' ml'; }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10 }, maxTicksLimit: 15, color: '#8a7f7f' }
        },
        y: {
          beginAtZero: true,
          grid: { color: '#f5f0f0' },
          ticks: {
            font: { size: 10 },
            color: '#8a7f7f',
            callback: function(v) { return v + 'ml'; }
          }
        }
      }
    }
  });
}
