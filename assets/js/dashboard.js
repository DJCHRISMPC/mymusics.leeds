import { n, pct, initThemeToggle } from './main.js';

let lineChart, doughnutChart;

function buildLineChart(labels, views, streams) {
  const ctx = document.getElementById('lineChart')?.getContext('2d');
  if (!ctx) return;
  if (lineChart) lineChart.destroy();
  // Chart.js v4 global is Chart
  lineChart = new Chart(ctx, {
    type: 'line',
    data: { labels, datasets: [
      { label: 'Views', data: views, borderWidth: 2, tension: 0.3 },
      { label: 'Streams', data: streams, borderWidth: 2, tension: 0.3 }
    ]},
    options: { responsive: true, plugins:{ legend:{ display:true }}, scales:{ x:{ grid:{ display:false } }, y:{ beginAtZero:true } } }
  });
}

function buildDoughnutChart(views, streams) {
  const ctx = document.getElementById('doughnutChart')?.getContext('2d');
  if (!ctx) return;
  if (doughnutChart) doughnutChart.destroy();
  doughnutChart = new Chart(ctx, {
    type: 'doughnut',
    data: { labels: ['YouTube', 'Spotify'], datasets: [{ data: [views, streams] }] },
    options: { plugins: { legend: { position: 'bottom' } } }
  });
}

function fillTopTable(tbodyId, items, valueKey, deltaKey) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  tbody.innerHTML = '';
  (items||[]).slice(0,5).forEach(i => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="py-2 pr-2">${i.title ?? '-'}</td>
      <td class="py-2 pr-2">${n(i[valueKey] ?? 0)}</td>
      <td class="py-2 pr-2 text-slate-500">${pct(i[deltaKey] ?? 0)}</td>`;
    tbody.appendChild(tr);
  });
}

async function fetchOverview(range) {
  try {
    const res = await fetch(`/me/overview?range=${range}`);
    if (!res.ok) throw new Error('API não disponível');
    return await res.json();
  } catch (e) {
    const days = range==='7d'?7 : (range==='90d'?30:14);
    const labels = Array.from({length: days}, (_,i) => `D-${days-1-i}`);
    const viewsSeries = labels.map((_,i)=> 800 + i*40 + Math.round(Math.random()*150));
    const streamsSeries = labels.map((_,i)=> 300 + i*20 + Math.round(Math.random()*80));
    return {
      range,
      totals: { views: viewsSeries.reduce((a,b)=>a+b,0), streams: streamsSeries.reduce((a,b)=>a+b,0), followers: 1500 + Math.round(Math.random()*100) },
      growth: { views_pct: 7.8, streams_pct: 11.2, followers_pct: 3.1 },
      top_tracks: [
        { title: 'Voltei pro Jogo', streams: 7123, delta_pct: 12.4 },
        { title: 'Beat Drill 140bpm', streams: 5210, delta_pct: 8.9 },
        { title: 'Noite BH (trap)', streams: 4188, delta_pct: 5.2 },
        { title: 'Lo-fi do Cris', streams: 3990, delta_pct: -2.1 },
        { title: 'R&B Calmaria', streams: 3112, delta_pct: 3.0 }
      ],
      top_videos: [
        { title: 'Type Beat — Drill 140', views: 24567, delta_pct: 9.4 },
        { title: 'Trap BH — 150bpm', views: 21230, delta_pct: 6.7 },
        { title: 'Lo-fi Study', views: 18003, delta_pct: 4.2 },
        { title: 'How I Made This Beat', views: 15022, delta_pct: -1.3 },
        { title: 'Studio Setup Tour', views: 12110, delta_pct: 2.0 }
      ],
      series: { labels, views: viewsSeries, streams: streamsSeries }
    };
  }
}

async function load(range) {
  const data = await fetchOverview(range);
  // KPIs
  document.getElementById('kpiViews').textContent = n(data.totals.views);
  document.getElementById('kpiStreams').textContent = n(data.totals.streams);
  document.getElementById('kpiFollowers').textContent = n(data.totals.followers);
  const avg = (data.growth.views_pct + data.growth.streams_pct)/2;
  document.getElementById('kpiViewsDelta').textContent = pct(data.growth.views_pct);
  document.getElementById('kpiStreamsDelta').textContent = pct(data.growth.streams_pct);
  document.getElementById('kpiFollowersDelta').textContent = pct(data.growth.followers_pct);
  document.getElementById('kpiGrowthAvg').textContent = `${avg.toFixed(1)}%`;

  // Charts
  buildLineChart(data.series.labels, data.series.views, data.series.streams);
  buildDoughnutChart(data.totals.views, data.totals.streams);

  // Tables
  fillTopTable('topTracksTbody', data.top_tracks, 'streams', 'delta_pct');
  fillTopTable('topVideosTbody', data.top_videos, 'views', 'delta_pct');
}

window.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  const rangeSel = document.getElementById('range');
  const range = rangeSel?.value || '28d';
  if (rangeSel) rangeSel.addEventListener('change', (e)=> load(e.target.value));
  load(range);
});
