// Tema persistente
export function applyTheme(mode) {
  const root = document.documentElement;
  if (mode === 'dark') { root.classList.add('dark'); localStorage.setItem('theme','dark'); }
  else { root.classList.remove('dark'); localStorage.setItem('theme','light'); }
}
export function initThemeToggle(btnId='themeToggle') {
  const stored = localStorage.getItem('theme');
  if (stored) applyTheme(stored);
  else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) applyTheme('dark');
  const btn = document.getElementById(btnId);
  if (btn) btn.addEventListener('click', () => {
    const isDark = document.documentElement.classList.contains('dark');
    applyTheme(isDark ? 'light' : 'dark');
  });
}

// Helpers numéricos
export const n = (v) => new Intl.NumberFormat('pt-BR').format(v ?? 0);
export const pct = (v) => `${(v??0) > 0 ? '▲' : (v??0) < 0 ? '▼' : '•'} ${Math.abs(v??0).toFixed(1)}%`;

// Carrega overview (índice)
export async function loadIndexOverview() {
  const views = document.getElementById('kpiViews');
  if (!views) return; // não está no index
  try {
    const res = await fetch('/me/overview?range=7d', { headers: { 'Accept': 'application/json' } });
    if(!res.ok) throw new Error('Falha ao consultar /me/overview');
    const data = await res.json();
    document.getElementById('kpiViews').textContent = n(data?.totals?.views);
    document.getElementById('kpiStreams').textContent = n(data?.totals?.streams);
    document.getElementById('kpiFollowers').textContent = n(data?.totals?.followers);
    document.getElementById('kpiViewsDelta').textContent = pct(data?.growth?.views_pct);
    document.getElementById('kpiStreamsDelta').textContent = pct(data?.growth?.streams_pct);
    document.getElementById('kpiFollowersDelta').textContent = pct(data?.growth?.followers_pct);
  } catch (e){
    const fallback = { totals: { views: 93210, streams: 18234, followers: 1520 }, growth: { views_pct: 8.1, streams_pct: 12.4, followers_pct: 3.6 } };
    document.getElementById('kpiViews').textContent = n(fallback.totals.views);
    document.getElementById('kpiStreams').textContent = n(fallback.totals.streams);
    document.getElementById('kpiFollowers').textContent = n(fallback.totals.followers);
    document.getElementById('kpiViewsDelta').textContent = pct(fallback.growth.views_pct);
    document.getElementById('kpiStreamsDelta').textContent = pct(fallback.growth.streams_pct);
    document.getElementById('kpiFollowersDelta').textContent = pct(fallback.growth.followers_pct);
  }
}

// inicialização padrão
window.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  // Guardar aba preferida ao clicar nos botões do topo (index)
  const btnCadastro = document.getElementById('btnCadastro');
  const btnEntrar = document.getElementById('btnEntrar');
  if (btnCadastro) btnCadastro.addEventListener('click', () => localStorage.setItem('authTab','signup'));
  if (btnEntrar) btnEntrar.addEventListener('click', () => localStorage.setItem('authTab','login'));
  loadIndexOverview();
});
