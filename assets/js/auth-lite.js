import { initThemeToggle } from './main.js';

const SESSION_KEY='demo_session';
function showAlert(msg, ok=false){
  const alertBox=document.getElementById('alert');
  if (!alertBox) return;
  alertBox.textContent=msg;
  alertBox.className=`mt-3 text-sm px-4 py-2 rounded-xl ${ok?'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200':'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200'}`;
  alertBox.classList.remove('hidden');
  setTimeout(()=>alertBox.classList.add('hidden'), 3000);
}
function setTab(tab){
  const active='bg-white dark:bg-slate-900';
  const formLogin=document.getElementById('formLogin');
  const formSignup=document.getElementById('formSignup');
  const tabLogin=document.getElementById('tabLogin');
  const tabSignup=document.getElementById('tabSignup');
  if(tab==='login'){ formLogin.classList.remove('hidden'); formSignup.classList.add('hidden'); tabLogin.classList.add(active); tabSignup.classList.remove(active); }
  else { formSignup.classList.remove('hidden'); formLogin.classList.add('hidden'); tabSignup.classList.add(active); tabLogin.classList.remove(active); }
  localStorage.setItem('authTab',tab);
}
function createSession(email){
  const token=btoa(JSON.stringify({email, ts: Date.now()}));
  localStorage.setItem(SESSION_KEY, token);
  location.href='dashboard.html';
}
function handleLogin(e){
  e.preventDefault();
  const email=document.getElementById('loginEmail').value.trim();
  const pass=document.getElementById('loginPass').value;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showAlert('E-mail inválido');
  if(pass.length<3) return showAlert('Senha muito curta (mín. 3 — demo)');
  createSession(email);
  return false;
}
function handleSignup(e){
  e.preventDefault();
  const email=document.getElementById('signupEmail').value.trim();
  const pass=document.getElementById('signupPass').value;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showAlert('E-mail inválido');
  if(pass.length<3) return showAlert('Senha muito curta (mín. 3 — demo)');
  createSession(email);
  return false;
}
window.addEventListener('DOMContentLoaded', ()=>{
  initThemeToggle();
  document.getElementById('tabLogin')?.addEventListener('click', ()=>setTab('login'));
  document.getElementById('tabSignup')?.addEventListener('click', ()=>setTab('signup'));
  setTab(localStorage.getItem('authTab')||'login');
  document.getElementById('formLogin')?.addEventListener('submit', handleLogin);
  document.getElementById('formSignup')?.addEventListener('submit', handleSignup);
  document.getElementById('demoBtn')?.addEventListener('click', ()=>createSession('demo@user.local'));
});
