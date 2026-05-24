// ── Tab switching ─────────────────────────────
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
  });
});

// ── Chart instances ───────────────────────────
let donutChart = null;
let barChart = null;

// ── Calculate ─────────────────────────────────
async function calculate() {
  const btn = document.querySelector('.calculate-btn');
  btn.querySelector('span').textContent = 'Calculating...';
  btn.disabled = true;

  const payload = {
    transport_mode: document.getElementById('transport_mode').value,
    transport_km: document.getElementById('transport_km').value,
    electricity_kwh: document.getElementById('electricity_kwh').value,
    lpg_kg: document.getElementById('lpg_kg').value,
    food_items: {
      beef:       +document.getElementById('food_beef').value,
      pork:       +document.getElementById('food_pork').value,
      chicken:    +document.getElementById('food_chicken').value,
      fish:       +document.getElementById('food_fish').value,
      eggs:       +document.getElementById('food_eggs').value,
      dairy:      +document.getElementById('food_dairy').value,
      vegetables: +document.getElementById('food_vegetables').value,
      fruits:     +document.getElementById('food_fruits').value,
      grains:     +document.getElementById('food_grains').value,
      legumes:    +document.getElementById('food_legumes').value,
    },
    shopping_items: {
      clothing:         +document.getElementById('shop_clothing').value,
      electronics:      +document.getElementById('shop_electronics').value,
      furniture:        +document.getElementById('shop_furniture').value,
      books:            +document.getElementById('shop_books').value,
      plastic_products: +document.getElementById('shop_plastic').value,
    }
  };

  try {
    const res = await fetch('/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    renderResults(data);
  } catch (err) {
    alert('Something went wrong. Is Flask running?');
    console.error(err);
  } finally {
    btn.querySelector('span').textContent = 'Calculate My Footprint';
    btn.disabled = false;
  }
}

// ── Render Results ────────────────────────────
function renderResults(data) {
  // Show sections
  document.getElementById('results').classList.remove('hidden');
  document.getElementById('tips').classList.remove('hidden');

  // Scroll
  setTimeout(() => {
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
  }, 100);

  // Timestamp
  document.getElementById('result-timestamp').textContent = data.timestamp;

  // Total + grade
  document.getElementById('total-co2').textContent = data.total + ' kg CO₂';
  document.getElementById('grade-letter').textContent = data.grade;
  document.getElementById('grade-label').textContent = data.grade_label;
  document.getElementById('annual-proj').textContent =
    '≈ ' + data.annual_projection + ' kg CO₂ / year at this rate';

  // Grade color
  const circle = document.getElementById('grade-circle');
  circle.className = 'grade-circle grade-' + data.grade;
  const color = getComputedStyle(document.documentElement)
    .getPropertyValue('--gc') || '#4ade80';

  // ── Donut chart
  const donutCtx = document.getElementById('donutChart').getContext('2d');
  if (donutChart) donutChart.destroy();
  donutChart = new Chart(donutCtx, {
    type: 'doughnut',
    data: {
      labels: ['Transport', 'Food', 'Energy', 'Shopping'],
      datasets: [{
        data: [data.transport, data.food, data.energy, data.shopping],
        backgroundColor: ['#4ade80', '#86efac', '#facc15', '#fb923c'],
        borderColor: '#161e16',
        borderWidth: 3,
      }]
    },
    options: {
      plugins: {
        legend: {
          labels: { color: '#6b8c6b', font: { family: 'DM Mono', size: 12 } }
        }
      },
      cutout: '65%',
    }
  });

  // ── Bar chart
  const barCtx = document.getElementById('barChart').getContext('2d');
  if (barChart) barChart.destroy();
  barChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: ['Transport', 'Food', 'Energy', 'Shopping'],
      datasets: [{
        label: 'kg CO₂',
        data: [data.transport, data.food, data.energy, data.shopping],
        backgroundColor: ['rgba(74,222,128,0.7)', 'rgba(134,239,172,0.7)', 'rgba(250,204,21,0.7)', 'rgba(251,146,60,0.7)'],
        borderColor: ['#4ade80', '#86efac', '#facc15', '#fb923c'],
        borderWidth: 1, borderRadius: 4,
      }]
    },
    options: {
      plugins: { legend: { display: false } },
      scales: {
        y: {
          ticks: { color: '#6b8c6b', font: { family: 'DM Mono' } },
          grid: { color: '#1f2e1f' }
        },
        x: {
          ticks: { color: '#6b8c6b', font: { family: 'DM Mono' } },
          grid: { display: false }
        }
      }
    }
  });

  // ── Breakdown bars
  const categories = ['transport', 'food', 'energy', 'shopping'];
  const labels = { transport: '🚗 Transport', food: '🍽 Food', energy: '⚡ Energy', shopping: '🛍 Shopping' };
  const maxVal = Math.max(data.transport, data.food, data.energy, data.shopping, 0.01);
  const container = document.getElementById('breakdown-bars');
  container.innerHTML = '';

  categories.forEach(cat => {
    const pct = Math.round((data[cat] / maxVal) * 100);
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = `
      <span class="cat">${labels[cat]}</span>
      <div class="bar-track">
        <div class="bar-fill" style="width:0%" data-width="${pct}%"></div>
      </div>
      <span class="bar-val">${data[cat]} kg</span>
    `;
    container.appendChild(row);
  });

  // Animate bars
  requestAnimationFrame(() => {
    document.querySelectorAll('.bar-fill').forEach(b => {
      b.style.width = b.dataset.width;
    });
  });

  // ── Recommendations
  const grid = document.getElementById('recs-grid');
  grid.innerHTML = '';
  data.recommendations.forEach((rec, i) => {
    const card = document.createElement('div');
    card.className = 'rec-card';
    card.style.animationDelay = (i * 0.1) + 's';
    card.textContent = rec;
    grid.appendChild(card);
  });
}

// ── Reset ─────────────────────────────────────
function resetForm() {
  document.getElementById('results').classList.add('hidden');
  document.getElementById('tips').classList.add('hidden');
  document.querySelectorAll('input[type="number"]').forEach(i => i.value = 0);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
