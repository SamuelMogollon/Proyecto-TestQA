/* ═══════════════════════════════════════════
   CAMPUSLANDS NEXUS — MAIN.JS
   Animations + API + UI Logic
   ═══════════════════════════════════════════ */

'use strict';

// Detecta automaticamente: si viene de Live Server (5500) apunta a Flask (5000)
const FLASK = window.location.port === '5500' || window.location.protocol === 'file:'
  ? 'http://127.0.0.1:5000'
  : '';

const API = {
  usuarios:     FLASK + '/api/usuarios',
  computadores: FLASK + '/api/computadores',
  registros:    FLASK + '/api/registros',
  incidencias:  FLASK + '/api/incidencias',
};

/* ══════════════════════════════════════
   STATE
══════════════════════════════════════ */
let state = {
  usuarios:     [],
  computadores: [],
  registros:    [],
  incidencias:  [],
};

/* ══════════════════════════════════════
   CUSTOM CURSOR
══════════════════════════════════════ */
(function initCursor() {
  const ring = document.getElementById('cursor-ring');
  const dot  = document.getElementById('cursor-dot');
  let rx = window.innerWidth / 2, ry = window.innerHeight / 2;
  let dx = rx, dy = ry;

  document.addEventListener('mousemove', e => {
    dx = e.clientX; dy = e.clientY;
    dot.style.left = dx + 'px';
    dot.style.top  = dy + 'px';
  });

  // Smooth ring follow
  (function animRing() {
    rx += (dx - rx) * 0.12;
    ry += (dy - ry) * 0.12;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  document.addEventListener('mousedown', () => {
    ring.classList.add('click');
    dot.classList.add('click');
    setTimeout(() => { ring.classList.remove('click'); dot.classList.remove('click'); }, 200);
  });

  document.querySelectorAll('button, .nav-item, a, input, select').forEach(el => {
    el.addEventListener('mouseenter', () => { ring.classList.add('hover'); dot.classList.add('hover'); });
    el.addEventListener('mouseleave', () => { ring.classList.remove('hover'); dot.classList.remove('hover'); });
  });
})();

/* ══════════════════════════════════════
   PARTICLE CANVAS
══════════════════════════════════════ */
(function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');
  let W, H, particles = [], lines = [], gridPts = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildGrid();
  }

  function buildGrid() {
    gridPts = [];
    const cols = Math.ceil(W / 80) + 1;
    const rows = Math.ceil(H / 80) + 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        gridPts.push({ x: c * 80, y: r * 80, opacity: Math.random() * 0.12 + 0.03 });
      }
    }
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4 - 0.15;
      this.r  = Math.random() * 1.6 + 0.4;
      this.life = 0;
      this.maxLife = Math.random() * 300 + 200;
      const pick = Math.random();
      this.color = pick < 0.55 ? '#00ffe7' : pick < 0.8 ? '#bf00ff' : pick < 0.92 ? '#00ff88' : '#ff2255';
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.life > this.maxLife || this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      const alpha = Math.sin((this.life / this.maxLife) * Math.PI) * 0.7;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowBlur  = 8;
      ctx.shadowColor = this.color;
      ctx.fillStyle   = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  class DataLine {
    constructor() { this.reset(); }
    reset() {
      this.isH  = Math.random() < 0.5;
      this.pos  = this.isH ? Math.random() * H : Math.random() * W;
      this.prog = 0;
      this.spd  = Math.random() * 1.5 + 0.5;
      this.len  = Math.random() * 120 + 40;
      this.color= Math.random() < 0.6 ? '#00ffe7' : '#bf00ff';
      this.alpha= Math.random() * 0.25 + 0.08;
      this.delay= Math.random() * 200;
    }
    update() {
      if (this.delay > 0) { this.delay--; return; }
      this.prog += this.spd;
      if (this.prog > (this.isH ? W : H) + this.len) this.reset();
    }
    draw() {
      if (this.delay > 0) return;
      ctx.save();
      const head = this.prog;
      const tail = Math.max(0, head - this.len);
      const grad = this.isH
        ? ctx.createLinearGradient(tail, 0, head, 0)
        : ctx.createLinearGradient(0, tail, 0, head);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(1, this.color);
      ctx.strokeStyle = grad;
      ctx.globalAlpha = this.alpha;
      ctx.lineWidth   = 1;
      ctx.shadowBlur  = 4;
      ctx.shadowColor = this.color;
      ctx.beginPath();
      if (this.isH) { ctx.moveTo(tail, this.pos); ctx.lineTo(head, this.pos); }
      else           { ctx.moveTo(this.pos, tail); ctx.lineTo(this.pos, head); }
      ctx.stroke();
      ctx.restore();
    }
  }

  // Init
  resize();
  window.addEventListener('resize', resize);
  for (let i = 0; i < 90;  i++) particles.push(new Particle());
  for (let i = 0; i < 14;  i++) lines.push(new DataLine());

  let frame = 0;
  (function loop() {
    ctx.clearRect(0, 0, W, H);
    frame++;

    // Grid dots
    if (frame % 120 === 0) gridPts.forEach(p => { if (Math.random() < 0.1) p.opacity = Math.random() * 0.15 + 0.02; });
    ctx.save();
    gridPts.forEach(p => {
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle   = '#00ffe7';
      ctx.fillRect(p.x - 0.5, p.y - 0.5, 1, 1);
    });
    ctx.restore();

    // Particle connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
        if (d < 100) {
          ctx.save();
          ctx.globalAlpha = (1 - d / 100) * 0.08;
          ctx.strokeStyle = '#00ffe7';
          ctx.lineWidth   = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    particles.forEach(p => { p.update(); p.draw(); });
    lines.forEach(l => { l.update(); l.draw(); });

    requestAnimationFrame(loop);
  })();
})();

/* ══════════════════════════════════════
   CLOCK
══════════════════════════════════════ */
function updateClock() {
  const now  = new Date();
  const pad  = n => String(n).padStart(2, '0');
  document.getElementById('clock').textContent =
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}
setInterval(updateClock, 1000);
updateClock();

/* ══════════════════════════════════════
   NAVIGATION
══════════════════════════════════════ */
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    item.classList.add('active');
    const tab = item.dataset.tab;
    document.getElementById(`tab-${tab}`)?.classList.add('active');
    if (tab === 'registros') { populateRegistroSelects(); }
    if (tab === 'incidencias') { populateIncidenciaSelect(); }
  });
});

/* ══════════════════════════════════════
   TOAST
══════════════════════════════════════ */
function toast(msg, type = 'info') {
  const icons = { success: '✓', error: '✕', info: '◈' };
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <span class="toast-msg">${msg}</span>
    <div class="toast-progress"></div>
  `;
  container.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 350);
  }, 3000);
}

/* ══════════════════════════════════════
   MODAL
══════════════════════════════════════ */
function openModal(title, bodyHTML, onConfirm) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHTML;
  document.getElementById('modal-confirm').onclick = onConfirm;
  document.getElementById('modal-overlay').classList.remove('hidden');
  // re-apply cursor hover to new buttons
  document.querySelectorAll('.modal-box button, .modal-box input, .modal-box select').forEach(el => {
    el.addEventListener('mouseenter', () => document.getElementById('cursor-ring').classList.add('hover'));
    el.addEventListener('mouseleave', () => document.getElementById('cursor-ring').classList.remove('hover'));
  });
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}
document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeModal();
});

/* ══════════════════════════════════════
   COUNTER ANIMATION
══════════════════════════════════════ */
function animateCount(el, target, duration = 800) {
  const start = parseInt(el.textContent) || 0;
  const diff  = target - start;
  if (diff === 0) return;
  const startTime = performance.now();
  (function step(now) {
    const t = Math.min((now - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(start + diff * ease);
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = target;
  })(startTime);
}

/* ══════════════════════════════════════
   API HELPERS
══════════════════════════════════════ */
async function apiGet(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
async function apiPost(url, body) {
  const r = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
async function apiPut(url, body = {}) {
  const r = await fetch(url, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
async function apiDelete(url) {
  const r = await fetch(url, { method:'DELETE' });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

/* ══════════════════════════════════════
   FORMAT DATE
══════════════════════════════════════ */
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('es-CO', { day:'2-digit', month:'short' }) + ' ' +
         d.toLocaleTimeString('es-CO', { hour:'2-digit', minute:'2-digit' });
}

/* ══════════════════════════════════════
   DONUT CHART
══════════════════════════════════════ */
function drawDonut(dis, uso, mant) {
  const canvas = document.getElementById('donut-chart');
  if (!canvas) return;
  const ctx  = canvas.getContext('2d');
  const total = dis + uso + mant;
  const cx = 90, cy = 90, r = 70, w = 14;

  ctx.clearRect(0, 0, 180, 180);

  if (total === 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = w;
    ctx.stroke();
    return;
  }

  const slices = [
    { val: dis,  color: '#00ffe7', shadow: '#00ffe7' },
    { val: uso,  color: '#bf00ff', shadow: '#bf00ff' },
    { val: mant, color: '#ff2255', shadow: '#ff2255' },
  ];

  let angle = -Math.PI / 2;
  const gap  = 0.04;

  slices.forEach(s => {
    if (s.val === 0) return;
    const sweep = (s.val / total) * (Math.PI * 2) - gap;
    ctx.save();
    ctx.shadowBlur  = 12;
    ctx.shadowColor = s.shadow;
    ctx.beginPath();
    ctx.arc(cx, cy, r, angle + gap / 2, angle + sweep + gap / 2);
    ctx.strokeStyle = s.color;
    ctx.lineWidth   = w;
    ctx.lineCap     = 'round';
    ctx.stroke();
    ctx.restore();
    angle += sweep + gap;
  });

  document.getElementById('donut-total').textContent = total;
  document.getElementById('leg-dis').textContent  = dis;
  document.getElementById('leg-uso').textContent  = uso;
  document.getElementById('leg-mant').textContent = mant;
}

/* ══════════════════════════════════════
   LOAD DASHBOARD
══════════════════════════════════════ */
function updateDashboard() {
  const usuarios     = state.usuarios;
  const computadores = state.computadores;
  const registros    = state.registros;
  const incidencias  = state.incidencias;

  const dis  = computadores.filter(c => c.estado_actual === 'DISPONIBLE').length;
  const uso  = computadores.filter(c => c.estado_actual === 'EN_USO').length;
  const mant = computadores.filter(c => c.estado_actual === 'MANTENIMIENTO').length;
  const alertas = incidencias.filter(i => !i.resuelto).length;
  const prestamos = registros.filter(r => !r.fecha_entrada).length;

  // Header pills
  animateCount(document.getElementById('cnt-usuarios'),     usuarios.length);
  animateCount(document.getElementById('cnt-computadores'), computadores.length);
  animateCount(document.getElementById('cnt-prestamos'),    prestamos);
  animateCount(document.getElementById('cnt-incidencias'),  alertas);

  // Badges
  document.getElementById('badge-usuarios').textContent     = usuarios.length;
  document.getElementById('badge-computadores').textContent = computadores.length;
  document.getElementById('badge-registros').textContent    = registros.length;
  document.getElementById('badge-incidencias').textContent  = alertas;
  if (alertas > 0) document.getElementById('badge-incidencias').classList.add('danger');

  // Hero cards
  animateCount(document.getElementById('h-usuarios'),     usuarios.length);
  animateCount(document.getElementById('h-computadores'), computadores.length);
  animateCount(document.getElementById('h-disponibles'),  dis);
  animateCount(document.getElementById('h-alertas'),      alertas);

  document.getElementById('hbg-u').textContent = usuarios.length;
  document.getElementById('hbg-c').textContent = computadores.length;
  document.getElementById('hbg-d').textContent = dis;
  document.getElementById('hbg-a').textContent = alertas;

  // Bars
  setTimeout(() => {
    const total = Math.max(computadores.length, 1);
    document.getElementById('hf-usuarios').style.width     = Math.min(100, (usuarios.length / 50) * 100) + '%';
    document.getElementById('hf-computadores').style.width = '100%';
    document.getElementById('hf-disponibles').style.width  = ((dis / total) * 100) + '%';
    document.getElementById('hf-alertas').style.width      = Math.min(100, (alertas / 5) * 100) + '%';
  }, 200);

  // Donut
  drawDonut(dis, uso, mant);

  // Active loans
  const loansEl = document.getElementById('active-loans-list');
  const activos = registros.filter(r => !r.fecha_entrada);
  if (activos.length === 0) {
    loansEl.innerHTML = '<div class="empty-state">SIN PRÉSTAMOS ACTIVOS</div>';
  } else {
    loansEl.innerHTML = activos.slice(0, 6).map(r => {
      const u = state.usuarios.find(x => x.id === r.usuario_id);
      const c = state.computadores.find(x => x.id === r.computador_id);
      return `
        <div class="loan-row">
          <div class="loan-user">${u?.nombre || 'Usuario'}</div>
          <div class="loan-pc">▣ ${c?.serial || 'Equipo'} — ${c?.marca || ''}</div>
          <div class="loan-time">⏱ ${fmtDate(r.fecha_salida)}</div>
        </div>`;
    }).join('');
  }

  // Incidents
  const incEl = document.getElementById('dash-incidents');
  const pendientes = incidencias.filter(i => !i.resuelto);
  if (pendientes.length === 0) {
    incEl.innerHTML = '<div class="empty-state">SIN INCIDENCIAS ACTIVAS ✓</div>';
  } else {
    incEl.innerHTML = pendientes.slice(0, 5).map(i => {
      const c = state.computadores.find(x => x.id === i.computador_id);
      return `
        <div class="incident-row">
          <div class="inc-type ${i.tipo}">${i.tipo}</div>
          <div class="inc-desc">${i.descripcion || '—'}</div>
          <div class="inc-date">▣ ${c?.serial || 'Equipo'} · ${fmtDate(i.fecha_reporte)}</div>
        </div>`;
    }).join('');
  }
}

/* ══════════════════════════════════════
   USUARIOS
══════════════════════════════════════ */
let _usuariosRaw = [];

async function loadUsuarios() {
  try {
    state.usuarios = await apiGet(API.usuarios);
    _usuariosRaw = state.usuarios;
    renderUsuarios(state.usuarios);
    updateDashboard();
  } catch(e) {
    toast('Error cargando usuarios: ' + e.message, 'error');
  }
}

function renderUsuarios(list) {
  const el = document.getElementById('tabla-usuarios');
  if (!list.length) { el.innerHTML = '<div class="empty-state">SIN USUARIOS REGISTRADOS</div>'; return; }

  el.innerHTML = `
    <div class="data-row usuarios-row header-row">
      <span>NOMBRE</span><span>DOCUMENTO</span><span>EMAIL</span><span>ROL</span><span>ESTADO</span><span>ACCIONES</span>
    </div>
    ${list.map(u => `
    <div class="data-row usuarios-row">
      <span class="cell-name">${u.nombre}</span>
      <span class="cell-doc">${u.documento}</span>
      <span class="cell-email">${u.email || '—'}</span>
      <span><span class="badge ${u.rol}">${u.rol}</span></span>
      <span><span class="badge ${u.estado ? 'DISPONIBLE' : 'Cerrado'}">${u.estado ? 'ACTIVO' : 'INACTIVO'}</span></span>
      <div class="row-actions">
        <button class="btn-sm edit" onclick="editarUsuario('${u.id}')">EDITAR</button>
        <button class="btn-sm del"  onclick="eliminarUsuario('${u.id}','${u.nombre}')">✕</button>
      </div>
    </div>`).join('')}
  `;
}

function filtrarUsuarios() {
  const q = document.getElementById('search-usuarios').value.toLowerCase();
  renderUsuarios(_usuariosRaw.filter(u =>
    (u.nombre||'').toLowerCase().includes(q) ||
    (u.documento||'').toLowerCase().includes(q) ||
    (u.email||'').toLowerCase().includes(q)
  ));
}

async function crearUsuario() {
  const nombre    = document.getElementById('u-nombre').value.trim();
  const documento = document.getElementById('u-documento').value.trim();
  const email     = document.getElementById('u-email').value.trim();
  const rol       = document.getElementById('u-rol').value;
  if (!nombre || !documento) { toast('Nombre y documento son obligatorios', 'error'); return; }
  try {
    await apiPost(API.usuarios, { nombre, documento, email, rol });
    toast(`Usuario ${nombre} registrado`, 'success');
    ['u-nombre','u-documento','u-email'].forEach(id => document.getElementById(id).value = '');
    await loadUsuarios();
  } catch(e) { toast('Error: ' + e.message, 'error'); }
}

function editarUsuario(id) {
  const u = state.usuarios.find(x => x.id === id);
  if (!u) return;
  openModal('EDITAR USUARIO', `
    <div class="field-wrap"><label class="field-label">NOMBRE</label><input class="field-input" id="m-nombre" value="${u.nombre}" /></div>
    <div class="field-wrap"><label class="field-label">DOCUMENTO</label><input class="field-input" id="m-doc" value="${u.documento}" /></div>
    <div class="field-wrap"><label class="field-label">EMAIL</label><input class="field-input" id="m-email" value="${u.email||''}" /></div>
    <div class="field-wrap"><label class="field-label">ROL</label>
      <select class="field-input" id="m-rol">
        <option ${u.rol==='CAMPER'?'selected':''}>CAMPER</option>
        <option ${u.rol==='STAFF'?'selected':''}>STAFF</option>
        <option ${u.rol==='ADMIN'?'selected':''}>ADMIN</option>
      </select>
    </div>
  `, async () => {
    try {
      await apiPut(`${API.usuarios}/${id}`, {
        nombre:   document.getElementById('m-nombre').value,
        documento:document.getElementById('m-doc').value,
        email:    document.getElementById('m-email').value,
        rol:      document.getElementById('m-rol').value,
      });
      toast('Usuario actualizado', 'success');
      closeModal();
      await loadUsuarios();
    } catch(e) { toast('Error: ' + e.message, 'error'); }
  });
}

async function eliminarUsuario(id, nombre) {
  openModal('CONFIRMAR ELIMINACIÓN',
    `<p style="color:var(--red);letter-spacing:1px;font-size:13px;">¿Eliminar al usuario <b>${nombre}</b>? Esta acción no se puede deshacer.</p>`,
    async () => {
      try {
        await apiDelete(`${API.usuarios}/${id}`);
        toast(`Usuario ${nombre} eliminado`, 'info');
        closeModal();
        await loadUsuarios();
      } catch(e) { toast('Error: ' + e.message, 'error'); }
    }
  );
}

/* ══════════════════════════════════════
   COMPUTADORES
══════════════════════════════════════ */
let _computadoresRaw = [];

async function loadComputadores() {
  try {
    state.computadores = await apiGet(API.computadores);
    _computadoresRaw = state.computadores;
    renderComputadores(state.computadores);
    updateDashboard();
  } catch(e) {
    toast('Error cargando computadores: ' + e.message, 'error');
  }
}

function renderComputadores(list) {
  const el = document.getElementById('tabla-computadores');
  if (!list.length) { el.innerHTML = '<div class="empty-state">SIN EQUIPOS REGISTRADOS</div>'; return; }
  el.innerHTML = `
    <div class="data-row computer-row header-row">
      <span>SERIAL</span><span>MARCA</span><span>MODELO</span><span>ESTADO</span><span>ACCIONES</span>
    </div>
    ${list.map(c => `
    <div class="data-row computer-row">
      <span class="cell-serial">${c.serial}</span>
      <span>${c.marca || '—'}</span>
      <span>${c.modelo || '—'}</span>
      <span><span class="badge ${c.estado_actual}">${c.estado_actual}</span></span>
      <div class="row-actions">
        <button class="btn-sm edit" onclick="editarComputador('${c.id}')">EDITAR</button>
        <button class="btn-sm del"  onclick="eliminarComputador('${c.id}','${c.serial}')">✕</button>
      </div>
    </div>`).join('')}
  `;
}

function filtrarComputadores() {
  const q = document.getElementById('search-computadores').value.toLowerCase();
  renderComputadores(_computadoresRaw.filter(c =>
    (c.serial||'').toLowerCase().includes(q) ||
    (c.marca||'').toLowerCase().includes(q) ||
    (c.modelo||'').toLowerCase().includes(q)
  ));
}

async function crearComputador() {
  const serial = document.getElementById('c-serial').value.trim();
  const marca  = document.getElementById('c-marca').value.trim();
  const modelo = document.getElementById('c-modelo').value.trim();
  if (!serial) { toast('El serial es obligatorio', 'error'); return; }
  try {
    await apiPost(API.computadores, { serial, marca, modelo });
    toast(`Equipo ${serial} registrado`, 'success');
    ['c-serial','c-marca','c-modelo'].forEach(id => document.getElementById(id).value = '');
    await loadComputadores();
  } catch(e) { toast('Error: ' + e.message, 'error'); }
}

function editarComputador(id) {
  const c = state.computadores.find(x => x.id === id);
  if (!c) return;
  openModal('EDITAR EQUIPO', `
    <div class="field-wrap"><label class="field-label">SERIAL</label><input class="field-input" id="m-serial" value="${c.serial}" /></div>
    <div class="field-wrap"><label class="field-label">MARCA</label><input class="field-input" id="m-marca" value="${c.marca||''}" /></div>
    <div class="field-wrap"><label class="field-label">MODELO</label><input class="field-input" id="m-modelo" value="${c.modelo||''}" /></div>
    <div class="field-wrap"><label class="field-label">ESTADO</label>
      <select class="field-input" id="m-estado">
        <option ${c.estado_actual==='DISPONIBLE'?'selected':''}>DISPONIBLE</option>
        <option ${c.estado_actual==='EN_USO'?'selected':''}>EN_USO</option>
        <option ${c.estado_actual==='MANTENIMIENTO'?'selected':''}>MANTENIMIENTO</option>
      </select>
    </div>
  `, async () => {
    try {
      await apiPut(`${API.computadores}/${id}`, {
        serial:       document.getElementById('m-serial').value,
        marca:        document.getElementById('m-marca').value,
        modelo:       document.getElementById('m-modelo').value,
        estado_actual:document.getElementById('m-estado').value,
      });
      toast('Equipo actualizado', 'success');
      closeModal();
      await loadComputadores();
    } catch(e) { toast('Error: ' + e.message, 'error'); }
  });
}

async function eliminarComputador(id, serial) {
  openModal('CONFIRMAR ELIMINACIÓN',
    `<p style="color:var(--red);letter-spacing:1px;font-size:13px;">¿Eliminar el equipo <b>${serial}</b>? Esta acción no se puede deshacer.</p>`,
    async () => {
      try {
        await apiDelete(`${API.computadores}/${id}`);
        toast(`Equipo ${serial} eliminado`, 'info');
        closeModal();
        await loadComputadores();
      } catch(e) { toast('Error: ' + e.message, 'error'); }
    }
  );
}

/* ══════════════════════════════════════
   REGISTROS
══════════════════════════════════════ */
async function loadRegistros() {
  try {
    state.registros = await apiGet(API.registros);
    renderRegistros(state.registros);
    updateDashboard();
  } catch(e) {
    toast('Error cargando registros: ' + e.message, 'error');
  }
}

function renderRegistros(list) {
  const el = document.getElementById('tabla-registros');
  if (!list.length) { el.innerHTML = '<div class="empty-state">SIN REGISTROS</div>'; return; }
  el.innerHTML = `
    <div class="data-row registro-row header-row">
      <span>USUARIO</span><span>EQUIPO</span><span>SALIDA</span><span>ENTRADA</span><span>ESTADO</span><span>ACCIONES</span>
    </div>
    ${list.map(r => {
      const u = state.usuarios.find(x => x.id === r.usuario_id);
      const c = state.computadores.find(x => x.id === r.computador_id);
      const est = r.fecha_entrada ? 'Cerrado' : 'Abierto';
      return `
      <div class="data-row registro-row">
        <span class="cell-name">${u?.nombre || r.usuario_id.slice(0,8)}</span>
        <span class="cell-serial">${c?.serial || r.computador_id.slice(0,8)}</span>
        <span>${fmtDate(r.fecha_salida)}</span>
        <span>${fmtDate(r.fecha_entrada)}</span>
        <span><span class="badge ${est}">${est}</span></span>
        <div class="row-actions">
          ${!r.fecha_entrada ? `<button class="btn-sm check-in" onclick="marcarEntrada('${r.id}')">CHECK-IN</button>` : ''}
          <button class="btn-sm del" onclick="eliminarRegistro('${r.id}')">✕</button>
        </div>
      </div>`;
    }).join('')}
  `;
}

function populateRegistroSelects() {
  const selU = document.getElementById('r-usuario');
  const selC = document.getElementById('r-computador');
  selU.innerHTML = state.usuarios.map(u => `<option value="${u.id}">${u.nombre} — ${u.documento}</option>`).join('');
  const disponibles = state.computadores.filter(c => c.estado_actual === 'DISPONIBLE');
  selC.innerHTML = disponibles.length
    ? disponibles.map(c => `<option value="${c.id}">${c.serial} — ${c.marca||''}</option>`).join('')
    : '<option value="">SIN EQUIPOS DISPONIBLES</option>';
}

async function crearRegistro() {
  const usuario_id    = document.getElementById('r-usuario').value;
  const computador_id = document.getElementById('r-computador').value;
  if (!usuario_id || !computador_id) { toast('Selecciona usuario y equipo', 'error'); return; }
  try {
    await apiPost(API.registros, { usuario_id, computador_id });
    toast('Préstamo registrado correctamente', 'success');
    await loadRegistros();
    await loadComputadores();
    populateRegistroSelects();
  } catch(e) { toast('Error: ' + e.message, 'error'); }
}

async function marcarEntrada(id) {
  try {
    await apiPut(`${API.registros}/${id}/entrada`);
    toast('Equipo devuelto correctamente', 'success');
    await loadRegistros();
    await loadComputadores();
  } catch(e) { toast('Error: ' + e.message, 'error'); }
}

async function eliminarRegistro(id) {
  openModal('CONFIRMAR ELIMINACIÓN',
    `<p style="color:var(--red);letter-spacing:1px;font-size:13px;">¿Eliminar este registro de préstamo?</p>`,
    async () => {
      try {
        await apiDelete(`${API.registros}/${id}`);
        toast('Registro eliminado', 'info');
        closeModal();
        await loadRegistros();
      } catch(e) { toast('Error: ' + e.message, 'error'); }
    }
  );
}

/* ══════════════════════════════════════
   INCIDENCIAS
══════════════════════════════════════ */
async function loadIncidencias() {
  try {
    state.incidencias = await apiGet(API.incidencias);
    renderIncidencias(state.incidencias);
    updateDashboard();
  } catch(e) {
    toast('Error cargando incidencias: ' + e.message, 'error');
  }
}

function renderIncidencias(list) {
  const el = document.getElementById('tabla-incidencias');
  if (!list.length) { el.innerHTML = '<div class="empty-state">SIN INCIDENCIAS REGISTRADAS</div>'; return; }
  el.innerHTML = `
    <div class="data-row incidencia-row header-row">
      <span>EQUIPO</span><span>TIPO</span><span>DESCRIPCIÓN</span><span>FECHA</span><span>ESTADO</span><span>ACCIONES</span>
    </div>
    ${list.map(i => {
      const c = state.computadores.find(x => x.id === i.computador_id);
      const est = i.resuelto ? 'Resuelto' : 'Pendiente';
      return `
      <div class="data-row incidencia-row">
        <span class="cell-serial">${c?.serial || '—'}</span>
        <span><span class="badge ${i.tipo}">${i.tipo}</span></span>
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${i.descripcion||'—'}</span>
        <span>${fmtDate(i.fecha_reporte)}</span>
        <span><span class="badge ${est}">${est}</span></span>
        <div class="row-actions">
          ${!i.resuelto ? `<button class="btn-sm done" onclick="resolverIncidencia('${i.id}')">RESOLVER</button>` : ''}
          <button class="btn-sm del" onclick="eliminarIncidencia('${i.id}')">✕</button>
        </div>
      </div>`;
    }).join('')}
  `;
}

function populateIncidenciaSelect() {
  const sel = document.getElementById('i-computador');
  sel.innerHTML = state.computadores.map(c => `<option value="${c.id}">${c.serial} — ${c.estado_actual}</option>`).join('');
}

async function crearIncidencia() {
  const computador_id = document.getElementById('i-computador').value;
  const tipo          = document.getElementById('i-tipo').value;
  const descripcion   = document.getElementById('i-descripcion').value.trim();
  const es_critico    = document.getElementById('i-critico').checked;
  if (!computador_id || !descripcion) { toast('Selecciona equipo y descripción', 'error'); return; }
  try {
    await apiPost(API.incidencias, { computador_id, tipo, descripcion, es_critico });
    toast('Incidencia reportada', es_critico ? 'error' : 'info');
    document.getElementById('i-descripcion').value = '';
    document.getElementById('i-critico').checked = false;
    await loadIncidencias();
    await loadComputadores();
  } catch(e) { toast('Error: ' + e.message, 'error'); }
}

async function resolverIncidencia(id) {
  try {
    await apiPut(`${API.incidencias}/${id}/resolver`);
    toast('Incidencia marcada como resuelta', 'success');
    await loadIncidencias();
    await loadComputadores();
  } catch(e) { toast('Error: ' + e.message, 'error'); }
}

async function eliminarIncidencia(id) {
  openModal('CONFIRMAR ELIMINACIÓN',
    `<p style="color:var(--red);letter-spacing:1px;font-size:13px;">¿Eliminar esta incidencia?</p>`,
    async () => {
      try {
        await apiDelete(`${API.incidencias}/${id}`);
        toast('Incidencia eliminada', 'info');
        closeModal();
        await loadIncidencias();
      } catch(e) { toast('Error: ' + e.message, 'error'); }
    }
  );
}

/* ══════════════════════════════════════
   RELOAD ALL
══════════════════════════════════════ */
async function reloadAll() {
  toast('Sincronizando datos...', 'info');
  await Promise.all([loadUsuarios(), loadComputadores(), loadRegistros(), loadIncidencias()]);
  toast('Sistema sincronizado', 'success');
}

/* ══════════════════════════════════════
   GLITCH RANDOM EFFECT
══════════════════════════════════════ */
(function glitchEffect() {
  setInterval(() => {
    if (Math.random() < 0.15) {
      document.body.style.transform = `translateX(${(Math.random()-0.5)*3}px)`;
      setTimeout(() => document.body.style.transform = '', 60);
    }
  }, 3000);
})();

/* ══════════════════════════════════════
   HOVER RIPPLE ON CARDS
══════════════════════════════════════ */
document.addEventListener('click', e => {
  const card = e.target.closest('.hero-card, .glass-card');
  if (!card) return;
  const rect = card.getBoundingClientRect();
  const ripple = document.createElement('div');
  const size   = Math.max(rect.width, rect.height) * 1.5;
  Object.assign(ripple.style, {
    position:  'absolute',
    width:     size + 'px',
    height:    size + 'px',
    left:      (e.clientX - rect.left - size / 2) + 'px',
    top:       (e.clientY - rect.top  - size / 2) + 'px',
    borderRadius: '50%',
    background:   'rgba(0,255,231,0.06)',
    transform: 'scale(0)',
    animation: 'rippleAnim .6s ease-out forwards',
    pointerEvents: 'none',
    zIndex: '0',
  });
  card.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
});

// Add ripple keyframe dynamically
const style = document.createElement('style');
style.textContent = `@keyframes rippleAnim { to { transform: scale(1); opacity: 0; } }`;
document.head.appendChild(style);

/* ══════════════════════════════════════
   BOOT SEQUENCE
══════════════════════════════════════ */
(async function boot() {
  // Staggered load with boot feel
  await new Promise(r => setTimeout(r, 200));
  await loadUsuarios();
  await new Promise(r => setTimeout(r, 100));
  await loadComputadores();
  await new Promise(r => setTimeout(r, 100));
  await loadRegistros();
  await new Promise(r => setTimeout(r, 100));
  await loadIncidencias();
  toast('NEXUS SYSTEM EN LÍNEA', 'success');
})();