import { applyTheme, initThemeToggle } from './main.js';

function showAlert(msg, ok=false){
  const alertBox = document.getElementById('alert');
  if (!alertBox) return;
  alertBox.textContent = msg;
  alertBox.className = `mt-4 text-sm px-4 py-2 rounded-xl ${ok?'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200':'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200'}`;
  alertBox.classList.remove('hidden');
  setTimeout(()=>alertBox.classList.add('hidden'), 4000);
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

async function submitLogin(e){
  e.preventDefault();
  const email=document.getElementById('loginEmail').value.trim();
  const pass=document.getElementById('loginPass').value;
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showAlert('E-mail inválido');
  if(pass.length<6) return showAlert('Senha muito curta');
  try{
    const res = await fetch('/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pass,remember:document.getElementById('rememberMe')?.checked})});
    if(!res.ok) throw new Error('Falha ao entrar');
    showAlert('Login realizado! Redirecionando...', true);
    setTimeout(()=>location.href='dashboard.html', 800);
  }catch(err){ showAlert(err.message||'Erro ao entrar'); }
  return false;
}

async function submitSignup(e){
  e.preventDefault();
  const name=document.getElementById('signupName').value.trim();
  const email=document.getElementById('signupEmail').value.trim();
  const pass=document.getElementById('signupPass').value;
  const pass2=document.getElementById('signupPass2').value;
  const terms=document.getElementById('signupTerms').checked;
  if(name.length<2) return showAlert('Informe seu nome');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return showAlert('E-mail inválido');
  if(pass.length<6) return showAlert('Senha muito curta (mín. 6)');
  if(pass!==pass2) return showAlert('As senhas não coincidem');
  if(!terms) return showAlert('Você precisa aceitar os termos');
  try{
    const res = await fetch('/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,email,password:pass})});
    if(!res.ok) throw new Error('Falha no cadastro');
    showAlert('Conta criada! Fazendo login...', true);
    setTimeout(()=>setTab('login'), 600);
  }catch(err){ showAlert(err.message||'Erro no cadastro'); }
  return false;
}

window.addEventListener('DOMContentLoaded', ()=>{
  initThemeToggle();
  document.getElementById('tabLogin')?.addEventListener('click', ()=>setTab('login'));
  document.getElementById('tabSignup')?.addEventListener('click', ()=>setTab('signup'));
  setTab(localStorage.getItem('authTab')||'login');
  document.getElementById('formLogin')?.addEventListener('submit', submitLogin);
  document.getElementById('formSignup')?.addEventListener('submit', submitSignup);
});
