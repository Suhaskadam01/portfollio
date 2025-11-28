// Main frontend logic (non-module)
const API_BASE = window.API_BASE || 'https://YOUR_BACKEND_URL';

const $ = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));

const contactForm = $('#contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      name: contactForm.name.value,
      email: contactForm.email.value,
      subject: contactForm.subject.value,
      message: contactForm.message.value
    };
    $('#contact-status').textContent = 'Sending...';
    try {
      const res = await fetch(API_BASE + '/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
      });
      const json = await res.json();
      if (res.ok) {
        $('#contact-status').textContent = 'Message sent. Thank you!';
        contactForm.reset();
      } else {
        $('#contact-status').textContent = json.error || 'Error sending message';
      }
    } catch(err) {
      $('#contact-status').textContent = 'Network error - check backend URL';
    }
  });
}

const projectsContainer = $('#projects-container');
async function loadProjects(){
  if(!projectsContainer) return;
  try{
    const res = await fetch(API_BASE + '/api/projects');
    const json = await res.json();
    projectsContainer.innerHTML = '';
    json.projects.forEach(p => {
      const el = document.createElement('div');
      el.className = 'project';
      el.innerHTML = `<h3>${p.title}</h3><p>${p.description || ''}</p><p><a href="${p.link}" target="_blank">View Project</a></p>`;
      projectsContainer.appendChild(el);
    });
  }catch(e){
    projectsContainer.innerHTML = '<p>Unable to load projects. Check backend URL.</p>';
  }
}
loadProjects();

const resumeBtn = $('#resume-download') || $('#view-resume');
const resumeCount = $('#resume-count');
async function handleResume(){
  if(!resumeBtn) return;
  resumeBtn.addEventListener('click', async (e)=>{
    e.preventDefault();
    try{
      const res = await fetch(API_BASE + '/api/resume/download');
      if(res.ok){
        const data = await res.json();
        window.open(API_BASE + '/public/resume.pdf', '_blank');
        if(resumeCount) resumeCount.textContent = `Downloads: ${data.count}`;
      } else {
        alert('Unable to download resume. Check backend URL.');
      }
    }catch(err){
      alert('Network error - check backend URL');
    }
  });
}
handleResume();

const regForm = $('#register-form');
if(regForm){
  regForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    $('#reg-status').textContent = 'Registering...';
    const body = {
      name: regForm.name.value,
      email: regForm.email.value,
      password: regForm.password.value
    };
    try{
      const res = await fetch(API_BASE + '/api/auth/register', {
        method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)
      });
      const json = await res.json();
      $('#reg-status').textContent = json.message || json.error || 'Done';
    }catch(err){
      $('#reg-status').textContent = 'Network error';
    }
  });
}

const loginForm = $('#login-form');
if(loginForm){
  loginForm.addEventListener('submit', async (e)=>{
    e.preventDefault();
    $('#login-status').textContent = 'Logging in...';
    const body = {
      email: loginForm.email.value,
      password: loginForm.password.value
    };
    try{
      const res = await fetch(API_BASE + '/api/auth/login', {
        method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)
      });
      const json = await res.json();
      if(res.ok && json.token){
        localStorage.setItem('token', json.token);
        $('#login-status').textContent = 'Logged in';
      } else {
        $('#login-status').textContent = json.error || 'Login failed';
      }
    }catch(err){
      $('#login-status').textContent = 'Network error';
    }
  });
}

function initThemeToggle(){
  const themeToggle = document.getElementById('theme-toggle');
  if(!themeToggle) return;
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('theme');
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
  const setTheme = (theme) => {
    document.body.dataset.theme = theme;
    localStorage.setItem('theme', theme);
    themeToggle.textContent = theme === 'dark' ? '🌙 Dark' : '☀️ Light';
    themeToggle.setAttribute('aria-label', `Activate ${theme === 'dark' ? 'light' : 'dark'} mode`);
  };
  setTheme(initialTheme);
  themeToggle.addEventListener('click', ()=>{
    const nextTheme = document.body.dataset.theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
  });
}
initThemeToggle();

function initReveal(){
  const targets = $$('.reveal');
  if(!targets.length) return;
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach(el => observer.observe(el));
}
initReveal();