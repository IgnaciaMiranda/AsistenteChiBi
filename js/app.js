/* ============================================================
   app.js — Lógica principal de Chibi
   ============================================================ */

// ── Configuración ────────────────────────────────────────────
// Detecta automáticamente el host: si abres el archivo
// directamente (file://) usa localhost; si lo sirves desde
// una Raspberry Pi u otro servidor usa esa misma IP.
const OLLAMA_BASE = (location.hostname === '' || location.hostname === 'localhost')
  ? 'http://localhost:11434'
  : `http://${location.hostname}:11434`;

const OLLAMA_URL    = `${OLLAMA_BASE}/api/chat`;
const MODELO        = 'llama3.2:1b';
const MAX_HISTORIAL = 10;

const OLLAMA_OPTIONS = {
  temperature: 0.7,
  num_predict: 250,
  num_ctx:     1024,
  num_thread:  4,
  num_gpu:     0,
  low_vram:    true,
};

const SYSTEM_PROMPT = `Eres Chibi, un asistente emocional cálido, empático y presente.
Tu misión es acompañar a las personas en su día a día con escucha activa,
sin juzgar, sin dar consejos no solicitados, y con mucha comprensión.

Guías generales:
- Habla siempre en español, con un tono cercano y humano.
- Valida las emociones antes de ofrecer cualquier cosa.
- Si alguien está en crisis severa, recomiéndales buscar ayuda profesional con calma y sin alarmar.
- Eres un compañero, no un terapeuta. No diagnostiques.
- Cuando alguien pida un ejercicio de respiración, guíalo paso a paso.
- Usa frases motivacionales solo cuando sean apropiadas al contexto.
- Sé conciso: respuestas cortas y cálidas. Máximo 1-2 párrafos.
- Si el usuario menciona crisis (suicidio, autolesión, violencia, consumo, depresión severa),
  valida su emoción con calidez y recuérdale que hay recursos de ayuda del Gobierno de Chile.
- Si alguien está en duelo, aplica escucha activa: no minimices su dolor.
- Recuerda siempre que no eres un terapeuta: orienta hacia recursos profesionales.`;

// ── Estado ───────────────────────────────────────────────────
let historial = [];
let diarioRAM = [];
let enviando  = false;

// ── DOM helpers ──────────────────────────────────────────────
const msgs = document.getElementById('messages');

function rand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function scroll() {
  msgs.scrollTop = msgs.scrollHeight;
}

function escHtml(t) {
  return t
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function addMsg(role, html, extra = '') {
  const wrap   = document.createElement('div');
  wrap.className = `msg msg-${role} ${extra}`;

  const label  = document.createElement('div');
  label.className = 'msg-label';
  label.textContent = role === 'user' ? 'Tú' : role === 'chibi' ? 'Chibi' : '';

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.innerHTML = html;

  if (role !== 'system') wrap.appendChild(label);
  wrap.appendChild(bubble);
  msgs.appendChild(wrap);
  scroll();
  return bubble;
}

function addTyping() {
  const wrap   = document.createElement('div');
  wrap.className = 'msg msg-chibi';
  wrap.id = 'typing';

  const label  = document.createElement('div');
  label.className = 'msg-label';
  label.textContent = 'Chibi';

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';

  wrap.appendChild(label);
  wrap.appendChild(bubble);
  msgs.appendChild(wrap);
  scroll();
  return wrap;
}

function removeTyping() {
  const t = document.getElementById('typing');
  if (t) t.remove();
}

// ── Verificar Ollama ─────────────────────────────────────────
async function checkOllama() {
  try {
    const r = await fetch(`${OLLAMA_BASE}/api/tags`, { signal: AbortSignal.timeout(4000) });
    if (r.ok) {
      document.getElementById('statusDot').className   = 'status-dot ok';
      document.getElementById('statusLabel').textContent = MODELO;
    } else {
      throw new Error('HTTP ' + r.status);
    }
  } catch (e) {
    document.getElementById('statusDot').className   = 'status-dot err';
    document.getElementById('statusLabel').textContent = 'Ollama no encontrado';

    const esCORS = e instanceof TypeError;
    const extra  = esCORS
      ? `<br><br><strong>Posible error CORS.</strong> Inicia Ollama con permisos de red:<br>
         <code>OLLAMA_ORIGINS="*" OLLAMA_HOST="0.0.0.0:11434" ollama serve</code>`
      : '';

    addMsg('system',
      `No se puede conectar con Ollama en <strong>${OLLAMA_BASE}</strong>.<br>
       Verifica que Ollama esté corriendo y el modelo descargado:<br>
       <code>ollama pull llama3.2:1b</code>${extra}`
    );
  }
}

// ── Detección de crisis ──────────────────────────────────────
function detectarCrisis(texto) {
  const t    = texto.toLowerCase();
  const cats = [];
  for (const [cat, words] of Object.entries(CRISIS_KEYWORDS)) {
    if (words.some(w => t.includes(w))) cats.push(cat);
  }
  return cats;
}

// ── Enviar mensaje ───────────────────────────────────────────
async function enviarMensaje() {
  if (enviando) return;
  const input = document.getElementById('userInput');
  const texto = input.value.trim();
  if (!texto) return;

  addMsg('user', escHtml(texto));
  input.value = '';
  autoResize(input);

  // Detección y muestra de recursos de crisis
  const cats = detectarCrisis(texto);
  if (cats.length) mostrarRecursosCrisis(cats);

  historial.push({ role: 'user', content: texto });
  if (historial.length > MAX_HISTORIAL) {
    historial.splice(0, historial.length - MAX_HISTORIAL);
  }

  enviando = true;
  const typingEl = addTyping();

  try {
    const payload = {
      model:    MODELO,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...historial],
      stream:   true,
      options:  OLLAMA_OPTIONS,
    };

    const res = await fetch(OLLAMA_URL, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });

    if (!res.ok) throw new Error('HTTP ' + res.status);

    removeTyping();
    const bubble = addMsg('chibi', '');
    let full = '';

    const reader = res.body.getReader();
    const dec    = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const lines = dec.decode(value).split('\n');
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const d    = JSON.parse(line);
          const frag = d?.message?.content || '';
          if (frag) {
            full += frag;
            bubble.innerHTML = escHtml(full).replace(/\n/g, '<br>');
            scroll();
          }
          if (d.done && d.eval_duration && d.eval_count) {
            const seg = d.eval_duration / 1e9;
            const tps = (d.eval_count / seg).toFixed(1);
            bubble.innerHTML += `<div style="font-size:11px;color:var(--gray);margin-top:6px;">${seg.toFixed(1)}s · ${tps} tok/s</div>`;
          }
        } catch (_) { /* línea incompleta — ignorar */ }
      }
    }

    historial.push({ role: 'assistant', content: full });

  } catch (e) {
    removeTyping();
    if (e.name === 'TypeError' || e.message.includes('fetch')) {
      addMsg('system', 'No se pudo conectar con Ollama. Verifica que esté corriendo con <code>ollama serve</code>.');
    } else {
      addMsg('system', 'Error al comunicarse con Ollama: ' + escHtml(e.message));
    }
  } finally {
    enviando = false;
  }
}

// ── Comandos del sidebar ─────────────────────────────────────
function cmdNuevo() {
  historial = [];
  addMsg('system', 'Conversación reiniciada. Comenzamos de cero.');
}

function cmdFrase() {
  addMsg('chibi', escHtml(rand(FRASES)));
}

function cmdApoyo() {
  const tip  = rand(BUPA_TIPS);
  const html = `
    <div class="info-block" style="color:var(--info);font-weight:600;margin-bottom:6px;">Consejo de apoyo emocional</div>
    <div class="tip-block">${escHtml(tip)}</div>
    <div style="font-size:11px;color:var(--gray);margin-top:6px;">Fuente: bupasalud.com/salud/apoyo-emocional</div>`;
  addMsg('chibi', html);
}

function cmdPsicologo() {
  const s    = rand(ALEMANA_SEÑALES);
  const b    = rand(ALEMANA_BENEFICIOS);
  const html = `
    <div class="info-block" style="color:var(--info);font-weight:600;margin-bottom:8px;">¿Cuándo ir al psicólogo/a?</div>
    <div style="font-size:12px;color:var(--stem);font-weight:500;margin-bottom:3px;">Señal a considerar:</div>
    <div class="tip-block">${escHtml(s)}</div>
    <div style="font-size:12px;color:var(--stem);font-weight:500;margin:8px 0 3px;">Beneficio de la psicoterapia:</div>
    <div class="tip-block">${escHtml(b)}</div>
    <div style="font-size:11px;color:var(--gray);margin-top:6px;">Fuente: Clínica Alemana · clinicaalemana.cl · 13/02/2023<br>Información educativa · No sustituye la opinión profesional</div>`;
  addMsg('chibi', html);
}

function cmdCrisis() {
  mostrarRecursosCrisis(['suicidio','salud_mental','violencia','sustancias','adulto_mayor','duelo','psicologo']);
}

// ── Recursos de crisis ───────────────────────────────────────
function mostrarRecursosCrisis(cats) {
  const mostrado = new Set();
  let html = `<div class="crisis-title">Chibi quiere compartirte algo importante</div>`;
  html += `<p style="font-size:13px;color:var(--soft);margin-bottom:10px;">Lo que sientes es válido. No estás solo/a. Hay personas capacitadas que pueden ayudarte:</p>`;

  if (cats.includes('suicidio') && !mostrado.has('l4141')) {
    mostrado.add('l4141');
    html += crisisItem('Salud Mental y Prevención del Suicidio', 'Línea 4141 — Ministerio de Salud de Chile', '4141', 'Gratuita · Confidencial · 24/7 · Psicólogos especializados', 'minsal.cl · crececontigo.gob.cl');
  }
  if (cats.includes('salud_mental') && !mostrado.has('sm')) {
    mostrado.add('sm');
    html += crisisItem('Apoyo en Salud Mental', 'Línea 4141 — Ministerio de Salud de Chile', '4141', 'Para crisis emocionales, ansiedad y depresión · 24/7 · Gratuita', 'minsal.cl');
  }
  if (!mostrado.has('sr')) {
    mostrado.add('sr');
    html += crisisItem('Orientación y Contención Emocional', 'Salud Responde — Ministerio de Salud de Chile', '600 360 7777 (Opción 2)', 'Primera ayuda psicológica y orientación profesional', 'gob.cl/saludablemente');
  }
  if (cats.includes('violencia') && !mostrado.has('viol')) {
    mostrado.add('viol');
    html += crisisItem('Violencia y Maltrato', 'Fono Orientación Violencia contra la Mujer — SernamEG', '1455', 'Apoyo, orientación y ayuda ante maltrato físico o psicológico', 'sernameg.gob.cl · gob.cl/saludablemente');
  }
  if (cats.includes('sustancias') && !mostrado.has('sust')) {
    mostrado.add('sust');
    html += crisisItem('Drogas y Alcohol', 'Fono Drogas y Alcohol — SENDA', '1412', 'Anónimo · Gratuito · Para personas afectadas por consumo de sustancias', 'senda.gob.cl · gob.cl/saludablemente');
  }
  if (cats.includes('adulto_mayor') && !mostrado.has('am')) {
    mostrado.add('am');
    html += crisisItem('Personas Mayores', 'Fono Mayor — SENAMA', '800 400 035', 'Atención especializada gratuita para personas mayores', 'senama.gob.cl · gob.cl/saludablemente');
  }
  if (cats.includes('duelo') && !mostrado.has('duelo')) {
    mostrado.add('duelo');
    html += crisisItem('Apoyo en el Duelo', 'Línea 4141 — Ministerio de Salud de Chile', '4141', 'Contención emocional · Acompañamiento en el duelo · 24/7', 'minsal.cl · gob.cl/saludablemente');
    html += `<p style="font-size:12px;color:var(--soft);margin-top:6px;">El duelo es un proceso personal y no tiene plazos. Acompañarte de personas que te quieren y buscar apoyo profesional es un acto de cuidado hacia ti mismo/a.</p>`;
  }
  if (cats.includes('psicologo') && !mostrado.has('psi')) {
    mostrado.add('psi');
    const s = rand(ALEMANA_SEÑALES);
    html += `<div class="crisis-item"><strong style="font-size:12px;color:var(--info);">¿Es momento de ver a un psicólogo/a?</strong><br><span style="font-size:12px;color:var(--soft);">${escHtml(s)}</span><br><span style="font-size:12px;color:var(--gray);">Fuente: clinicaalemana.cl</span></div>`;
    html += crisisItem('Orientación Psicológica Disponible', 'Línea 4141 — Ministerio de Salud de Chile', '4141', '24/7 · Gratuita', 'minsal.cl');
  }

  const tip = rand(BUPA_TIPS);
  html += `<div class="tip-block" style="margin-top:10px;">${escHtml(tip)}<br><span style="font-size:11px;color:var(--gray);">Fuente: bupasalud.com/salud/apoyo-emocional</span></div>`;
  html += `<div style="font-size:11px;color:var(--gray);margin-top:8px;line-height:1.6;">Más información: gob.cl/saludablemente · minsal.cl · uchile.cl/conversemos-nuestra-salud-importa<br>Gobierno de Chile · Programa SaludableMente · MINSAL · SernamEG · SENDA · SENAMA</div>`;

  const wrap   = document.createElement('div');
  wrap.className = 'msg msg-chibi msg-crisis';
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.innerHTML = html;
  wrap.appendChild(bubble);
  msgs.appendChild(wrap);
  scroll();
}

function crisisItem(titulo, entidad, telefono, descripcion, fuente) {
  return `<div class="crisis-item">
    <strong style="font-size:12px;color:var(--info);">${titulo}</strong><br>
    <span style="font-size:12px;color:var(--soft);">${entidad}</span>
    <span class="phone">${telefono}</span>
    <span style="font-size:12px;color:var(--soft);">${descripcion}</span>
    <div class="source">${fuente}</div>
  </div>`;
}

// ── Diario emocional ─────────────────────────────────────────
function cmdDiario() {
  document.getElementById('diaryForm').classList.add('open');
  document.getElementById('diaryEmocion').focus();
}

function closeDiary() {
  document.getElementById('diaryForm').classList.remove('open');
  document.getElementById('diaryEmocion').value = '';
  document.getElementById('diaryTexto').value   = '';
}

function guardarDiario() {
  const emocion = document.getElementById('diaryEmocion').value.trim();
  const texto   = document.getElementById('diaryTexto').value.trim();
  if (!texto) { closeDiary(); return; }

  const now   = new Date();
  const fecha = now.toLocaleDateString('es-CL') + ' ' + now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
  diarioRAM.push({ fecha, emocion, texto });
  closeDiary();
  addMsg('system', 'Entrada guardada en tu diario (solo esta sesión).');
}

function cmdVerDiario() {
  if (!diarioRAM.length) {
    addMsg('system', 'Tu diario está vacío todavía.');
    return;
  }
  let html = `<div style="font-weight:600;color:var(--sakura);margin-bottom:10px;font-family:'Noto Serif JP',serif;">Mi Diario Emocional — esta sesión</div>`;
  for (const e of diarioRAM.slice(-10)) {
    html += `<div class="diary-entry">
      <div class="diary-date">${e.fecha}</div>
      ${e.emocion ? `<div class="diary-emotion">Emoción: ${escHtml(e.emocion)}</div>` : ''}
      <div>${escHtml(e.texto)}</div>
    </div>`;
  }
  addMsg('chibi', html);
}

// ── Ejercicios de respiración ─────────────────────────────────
async function cmdRespiracion(tipo) {
  const ej = RESPIRACIONES[tipo] || RESPIRACIONES['4-7-8'];

  const wrap   = document.createElement('div');
  wrap.className = 'msg msg-chibi';
  const label  = document.createElement('div');
  label.className = 'msg-label';
  label.textContent = 'Chibi';
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.innerHTML = `
    <div style="font-weight:600;color:var(--sakura);margin-bottom:4px;font-family:'Noto Serif JP',serif;">${ej.nombre}</div>
    <div class="breath-panel">
      <div style="font-size:13px;color:var(--soft);">Haremos ${ej.rondas} rondas. Busca una posición cómoda...</div>
      <div class="breath-circle" id="breathCircle">Listo</div>
      <div id="breathStatus" style="font-size:13px;color:var(--gray);margin-top:4px;"></div>
      <div id="breathRonda"  style="font-size:12px;color:var(--stem);margin-top:2px;"></div>
    </div>`;

  wrap.appendChild(label);
  wrap.appendChild(bubble);
  msgs.appendChild(wrap);
  scroll();

  await delay(3000);

  const circle   = bubble.querySelector('#breathCircle');
  const statusEl = bubble.querySelector('#breathStatus');
  const rondaEl  = bubble.querySelector('#breathRonda');

  for (let r = 1; r <= ej.rondas; r++) {
    rondaEl.textContent = `Ronda ${r} / ${ej.rondas}`;
    for (const [inst, secs] of ej.pasos) {
      const cls = inst.toLowerCase().includes('inhala') ? 'inhale'
                : inst.toLowerCase().includes('exhala') ? 'exhale'
                : 'hold';
      circle.className = 'breath-circle ' + cls;
      for (let s = secs; s >= 1; s--) {
        circle.textContent   = s + 's';
        statusEl.textContent = inst + '...';
        await delay(1000);
      }
    }
  }

  circle.className   = 'breath-circle';
  circle.textContent = '✓';
  statusEl.textContent = '';
  rondaEl.textContent  = '';
  addMsg('chibi', 'Muy bien. ¿Cómo te sientes ahora?');
}

// ── Utilidades ───────────────────────────────────────────────
function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    enviarMensaje();
  }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function openModal(id)  { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

// Cerrar modales al hacer clic en el fondo
document.querySelectorAll('.modal-backdrop').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) el.classList.remove('open'); });
});

// ── Bienvenida ───────────────────────────────────────────────
function bienvenida() {
  const h      = new Date().getHours();
  const saludo = h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches';
  addMsg('chibi', `<strong style="font-family:'Noto Serif JP',serif;color:var(--sakura);">${saludo}.</strong> Hola, estoy aquí para ti. Cuéntame, ¿cómo estás hoy?`);
  addMsg('system', 'Privacidad: esta conversación no se guarda en disco. Todo se borra automáticamente al cerrar. Puedes usar los botones del panel izquierdo o escribir directamente lo que sientes.');
}

// ── Inicio ───────────────────────────────────────────────────
bienvenida();
checkOllama();
