// ==================== PÍLDORA HEADER & BANNER PUSH DE NEXOBIT ====================
function updateNexoBitHeaderBadge() {
  const pill = document.getElementById('nexobit-header-pill');
  const dot = document.getElementById('nexobit-header-dot');
  const statusEl = document.getElementById('nexobit-header-status');
  if (!pill || !statusEl) return;

  const nxbState = window.NexoBitModule ? window.NexoBitModule.getState() : null;
  const d = new Date();
  const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  if (!nxbState || !nxbState.hasCompletedOnboarding) {
    pill.className = 'flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold transition active:scale-95';
    if (dot) dot.classList.remove('hidden');
    statusEl.textContent = 'Adoptar NEXOBit';
    return;
  }

  if (nxbState.enabled === false) {
    pill.className = 'flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-xs font-semibold transition active:scale-95';
    if (dot) dot.classList.add('hidden');
    statusEl.textContent = 'NEXOBit pausado';
    return;
  }

  const isNewDay = nxbState.dayKey !== todayStr;
  const isPendingToday = isNewDay || nxbState.dayStatus === 'pending';

  if (isPendingToday) {
    pill.className = 'flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-xs font-bold transition active:scale-95';
    if (dot) dot.classList.remove('hidden');
    const amtText = (!isNewDay && nxbState.activeRequest && nxbState.activeRequest.amount) ? ` ($${nxbState.activeRequest.amount})` : '';
    statusEl.textContent = `Petición hoy${amtText}`;
  } else {
    pill.className = 'flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold transition active:scale-95';
    if (dot) dot.classList.add('hidden');
    statusEl.textContent = 'Todo en orden';
  }
}

const NEXOBIT_REMINDER_MESSAGES = [
  "¿Hay alguien ahí? 🥺",
  "¿En serio me dejas en visto? 👀",
  "¿No me vas a contestar? 😒",
  "?????? 🤨",
  "¿Hola? Estoy aquí 👋👾",
  "CONTESTAAAAA 😤",
  "Oye... sigo esperando que me hagas caso 🥺👉👈",
  "¿Ya te olvidaste de mí o qué? 💔",
  "Estoy aquí solito en mi cuarto... ven a verme 🎄👀",
  "¡Ey! Tengo algo que pedirte para ahorrar hoy 💸",
  "¿Me vas a aplicar la ley del hielo hoy? 🥶",
  "Psst... psst... hazme caso tantito 👾✨"
];

let bannerAutoHideTimer = null;

function triggerNexoBitPushBanner() {
  const banner = document.getElementById('nexobit-push-banner');
  const senderEl = document.getElementById('nxb-banner-sender');
  const msgEl = document.getElementById('nxb-banner-msg');
  if (!banner || !senderEl || !msgEl) return;

  const nxbState = window.NexoBitModule ? window.NexoBitModule.getState() : null;
  if (nxbState && nxbState.enabled === false) return;

  const d = new Date();
  const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const needsAdoption = !nxbState || !nxbState.hasCompletedOnboarding;
  const isPendingToday = needsAdoption || nxbState.dayKey !== todayStr || nxbState.dayStatus === 'pending';

  if (!isPendingToday) return;

  senderEl.textContent = needsAdoption ? 'NexoBit · Nuevo mensaje' : `${nxbState.name || 'NexoBit'} · Mensaje`;
  msgEl.textContent = needsAdoption
    ? '¡Hola! Estoy esperando que me adoptes para empezar a ahorrar 👾✨'
    : NEXOBIT_REMINDER_MESSAGES[Math.floor(Math.random() * NEXOBIT_REMINDER_MESSAGES.length)];

  banner.classList.remove('banner-hidden');
  if (bannerAutoHideTimer) clearTimeout(bannerAutoHideTimer);
  bannerAutoHideTimer = setTimeout(() => { dismissNexoBitBanner(); }, 6500);
}

function dismissNexoBitBanner() {
  const banner = document.getElementById('nexobit-push-banner');
  if (banner) banner.classList.add('banner-hidden');
  if (bannerAutoHideTimer) clearTimeout(bannerAutoHideTimer);
}

function openNexoBitFromBanner() {
  dismissNexoBitBanner();
  switchTab('nexobit');
}

// ==================== MÓDULO NEXOBIT 32-BIT ====================
const NexoBitModule = (() => {
  let loaderTimeout = null;
  let toastTimeout = null;

  const SFX = (() => {
    let ctx = null;
    function getCtx() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(freq, dur, type = 'square', delay = 0, vol = 0.08, slide = null) {
      if (!state || state.soundEnabled === false) return;
      const audio = getCtx();
      if (!audio) return;
      const t0 = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(t0);
      osc.stop(t0 + dur);
    }
    return {
      click: () => tone(660, 0.05, 'square', 0, 0.04),
      accept: () => { tone(523.25, 0.08, 'square', 0, 0.08); tone(659.25, 0.08, 'square', 0.07, 0.08); tone(783.99, 0.08, 'square', 0.14, 0.08); tone(1046.50, 0.22, 'square', 0.21, 0.09); },
      reject: () => { tone(329.63, 0.16, 'sawtooth', 0, 0.08, 293.66); tone(233.08, 0.34, 'sawtooth', 0.17, 0.09, 174.61); },
      negoGreat: () => { tone(587.33, 0.07, 'square', 0, 0.08); tone(739.99, 0.07, 'square', 0.06, 0.08); tone(880, 0.07, 'square', 0.12, 0.08); tone(1174.66, 0.10, 'square', 0.18, 0.09); tone(987.77, 0.08, 'square', 0.28, 0.08); tone(1174.66, 0.26, 'square', 0.36, 0.10); },
      negoFair: () => { tone(440, 0.08, 'triangle', 0, 0.11); tone(554.37, 0.08, 'triangle', 0.08, 0.11); tone(659.25, 0.18, 'square', 0.16, 0.08); },
      negoLow: () => { tone(392, 0.11, 'triangle', 0, 0.10); tone(369.99, 0.11, 'triangle', 0.12, 0.10); tone(349.23, 0.24, 'triangle', 0.24, 0.10); },
      levelUp: () => { [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50].forEach((f, i) => tone(f, [0.08, 0.08, 0.08, 0.11, 0.08, 0.32][i], 'square', [0, 0.09, 0.18, 0.27, 0.40, 0.50][i], 0.09)); }
    };
  })();

  const COLOR_THEMES = [
    { id: 'emerald',  name: 'Esmeralda', reqLvl: 1,  light: '#34d399', main: '#10b981', dark: '#059669', feet: '#047857', shine: '#a7f3d0' },
    { id: 'sky',      name: 'Cielo',     reqLvl: 1,  light: '#7dd3fc', main: '#0ea5e9', dark: '#0284c7', feet: '#0369a1', shine: '#e0f2fe' },
    { id: 'purple',   name: 'Neón',      reqLvl: 2,  light: '#c084fc', main: '#9333ea', dark: '#7e22ce', feet: '#6b21a8', shine: '#f3e8ff' },
    { id: 'coral',    name: 'Coral',     reqLvl: 3,  light: '#fda4af', main: '#f43f5e', dark: '#e11d48', feet: '#be123c', shine: '#ffe4e6' },
    { id: 'orange',   name: 'Fuego',     reqLvl: 4,  light: '#fdba74', main: '#f97316', dark: '#ea580c', feet: '#c2410c', shine: '#ffedd5' },
    { id: 'teal',     name: 'Menta',     reqLvl: 5,  light: '#5eead4', main: '#14b8a6', dark: '#0d9488', feet: '#0f766e', shine: '#ccfbf1' },
    { id: 'cobalt',   name: 'Cobalto',   reqLvl: 6,  light: '#93c5fd', main: '#2563eb', dark: '#1d4ed8', feet: '#1e40af', shine: '#dbeafe' },
    { id: 'crimson',  name: 'Carmesí',   reqLvl: 7,  light: '#fca5a5', main: '#dc2626', dark: '#b91c1c', feet: '#991b1b', shine: '#fee2e2' },
    { id: 'amethyst', name: 'Amatista',  reqLvl: 8,  light: '#e879f9', main: '#c026d3', dark: '#a21caf', feet: '#86198f', shine: '#fae8ff' },
    { id: 'platinum', name: 'Platino',   reqLvl: 10, light: '#e2e8f0', main: '#94a3b8', dark: '#64748b', feet: '#475569', shine: '#ffffff' },
    { id: 'gold',     name: 'Imperial',  reqLvl: 11, light: '#fde047', main: '#eab308', dark: '#ca8a04', feet: '#a16207', shine: '#fef9c3' },
    { id: 'onyx',     name: 'Obsidiana', reqLvl: 12, light: '#64748b', main: '#334155', dark: '#1e293b', feet: '#0f172a', shine: '#cbd5e1' }
  ];

  const ACCESSORIES = [
    { id: 'santa', label: '🎅 Santa Claus', reqLvl: 1, isEvent: true },
    { id: 'cap', label: '🧢 Gorra', reqLvl: 1 },
    { id: 'scarf', label: '🧣 Bufanda', reqLvl: 2 },
    { id: 'shirt', label: '👕 Playera', reqLvl: 3 },
    { id: 'watch', label: '⌚ Reloj', reqLvl: 4 },
    { id: 'sneakers', label: '👟 Tenis', reqLvl: 5 },
    { id: 'glasses', label: '🕶️ Lentes', reqLvl: 6 },
    { id: 'headphones', label: '🎧 Audífonos', reqLvl: 7 },
    { id: 'jacket', label: '🧥 Chamarra', reqLvl: 8 },
    { id: 'necklace', label: '📿 Collar', reqLvl: 9 },
    { id: 'visor', label: '🥽 Visor', reqLvl: 10 },
    { id: 'cape', label: '🦸 Capa', reqLvl: 11 },
    { id: 'crown', label: '👑 Corona', reqLvl: 12 },
    { id: 'diamond', label: '💎 Diamante', reqLvl: 12 }
  ];

  const REQUESTS = [
    { minLvl: 1, emoji: "🌮", item: "Orden de tacos", pct: 0.04, equip: null, ask: "¡Me ruge la panza! ¿Me das para unos tacos de asada? Muero de hambre.", brag: "¡Uff, qué buenos estaban esos tacos! 🌮 Hoy ando de súper buen humor contigo." },
    { minLvl: 1, emoji: "☕", item: "Café americano", pct: 0.035, equip: null, ask: "No doy una del sueño que traigo... ¿me disparas un café americano?", brag: "¡Uff, justo lo que necesitaba! ☕ Ando con toda la pila." },
    { minLvl: 1, emoji: "🧢", item: "Gorra roja", pct: 0.055, equip: 'cap', ask: "Está pegando bien fuerte el sol y no tengo con qué taparme. ¿Me compras una gorra?", brag: "¡Qué tal me queda mi gorra nueva! 🧢😎 No me la voy a quitar hoy." },
    { minLvl: 2, emoji: "🧣", item: "Bufanda calientita", pct: 0.055, equip: 'scarf', ask: "Está haciendo un frío tremendo y no tengo qué ponerme en el cuello. ¿Me compras una bufanda?", brag: "¡Qué a gusto se siente mi bufanda nueva! 🧣 Ya no paso nada de frío." },
    { minLvl: 3, emoji: "👕", item: "Playera urbana", pct: 0.065, equip: 'shirt', ask: "Ya crecí y mi ropa anterior ya no me queda... ¿me compras una playera nueva?", brag: "¡Mira qué bien me queda mi playera nueva! 👕🔥 Ya parezco todo un Junior." },
    { minLvl: 4, emoji: "⌚", item: "Reloj digital", pct: 0.075, equip: 'watch', ask: "Ocupo un reloj en la muñeca para llegar puntual a todos lados. ¿Me acompletas?", brag: "¡Checa mi reloj nuevo en la muñeca! ⌚✨ Pura puntualidad y estilo." },
    { minLvl: 5, emoji: "👟", item: "Tenis nuevos", pct: 0.08, equip: 'sneakers', ask: "Mis tenis ya están todos rotos de la suela... ¿me das para unos nuevos?", brag: "¡Checa mis tenis nuevos! 👟🔥 Ve nada más qué estilo me cargo hoy." },
    { minLvl: 6, emoji: "🕶️", item: "Lentes oscuros", pct: 0.065, equip: 'glasses', ask: "Me lastima mucho el sol en los ojos, ocupo unos lentes oscuros. ¿Me das?", brag: "¡Mírame con mis lentes nuevos! 🕶️✨ Ni quién me aguante la facha hoy." },
    { minLvl: 7, emoji: "🎧", item: "Audífonos Pro", pct: 0.08, equip: 'headphones', ask: "Sin música me aburro bien feo... ¿me das para unos audífonos de diadema?", brag: "¡Ya traigo mis audífonos puestos! 🎧🎶 Se escuchan increíble." },
    { minLvl: 8, emoji: "🧥", item: "Chamarra Pro", pct: 0.09, equip: 'jacket', ask: "Ahora que ya soy Nivel Pro ocupo una buena chamarra para tirar rostro. ¿Me la compras?", brag: "¡Chécate esta chamarra Pro! 🧥😎 Nadie se ve tan bien como yo." },
    { minLvl: 9, emoji: "📿", item: "Collar de plata", pct: 0.085, equip: 'necklace', ask: "Vi un collar con dije azul que me quedaría increíble. ¿Me das para comprarlo?", brag: "¡Mira cómo brilla mi collar nuevo! 📿✨ Gracias por consentirme." },
    { minLvl: 10, emoji: "🥽", item: "Visor futurista", pct: 0.095, equip: 'visor', ask: "Ya casi llegamos al máximo nivel, ocupo un visor cibernético. ¿Me apoyas?", brag: "¡Con este visor veo el futuro puro éxito! 🥽⚡" },
    { minLvl: 11, emoji: "🦸", item: "Capa real", pct: 0.10, equip: 'cape', ask: "A un paso de Leyenda... solo me falta una capa roja para imponer respeto. ¿Me la das?", brag: "¡Mira cómo ondea mi capa! 🦸🔥 Ya casi somos Leyenda." },
    { minLvl: 12, emoji: "👑", item: "Corona dorada", pct: 0.11, equip: 'crown', ask: "¡Llegamos a Nivel 12! Ocupo mi corona dorada oficial. ¿Me la compras?", brag: "¡Abran paso que llegó la Leyenda Suprema! 👑✨" },
    { minLvl: 12, emoji: "💎", item: "Collar de diamantes", pct: 0.12, equip: 'diamond', ask: "Para cerrar el año como Leyenda me falta un collar con diamante. ¿Me apoyas?", brag: "¡Brillo más que el sol con este diamante! 💎🔥" }
  ];

  const REJECT_NOW_MSGS = [
    "¿Neta me vas a dejar sin nada hoy? Qué gacho eres... 😒",
    "Va, me la apunto... luego no me pidas que esté de buenas contigo 💢",
    "Órale pues, quédate con tu dinero... yo aquí me aguanto 🙄",
    "Siempre lo mismo cuando te pido algo... qué decepción 😑",
    "Bueno, ya vi cuáles son tus prioridades hoy... 😤",
    "Me rompiste el corazón de 32 bits... vete pues 💔",
    "Ni modo, a aguantarme el antojo por tu culpa 😒",
    "Anotado. Hoy no me hables porque ando bien sentido 💢"
  ];

  const ANGRY_REOPEN_MSGS = [
    "¿Y ahora qué quieres? Ya me dijiste que no hoy... 😒",
    "Ah, ahora sí te acuerdas de mí, pero para darme dinero no, ¿verdad? 🙄",
    "No me hables, sigo sentido por lo de hace rato... 💢",
    "Aquí sigo, sin nada, viendo cómo nomás entras a verme... 😑"
  ];

  const HAPPY_REOPEN_MSGS = [
    "¡Eres el mejor! Todavía ando bien feliz por lo que me diste hoy 😍✨",
    "Oye, nomás pasaba a decirte que gracias por consentirme hoy ❤️",
    "Hoy sí me trataste de lujo, ando de súper buenas contigo 😎🔥",
    "¡Qué buen día! Ya tengo lo que quería, mañana vemos qué más ocupo 😉"
  ];

  let state = {
    hasCompletedOnboarding: false, name: "NexoBit", gender: "boy", colorId: "emerald",
    monthlyGoal: 2000, planMonths: 12, enabled: true, soundEnabled: true,
    savedAmount: 0, level: 1, rejectsLeft: 2, wildcardsLeft: 1,
    weekKey: getWeekKey(), dayKey: getTodayKey(), dayStatus: 'pending',
    activeRequest: null, todayMessage: "", unlockedAcc: {}, equippedAcc: {}
  };

  let pendingAction = null, tempGender = state.gender, tempColorId = state.colorId, isOnboardingMode = false;

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function getWeekKey() {
    const now = new Date(), onejan = new Date(now.getFullYear(), 0, 1);
    return `${now.getFullYear()}-W${Math.ceil((((now - onejan) / 86400000) + onejan.getDay() + 1) / 7)}`;
  }
  function save() {
    localStorage.setItem(NEXOBIT_PET_KEY, JSON.stringify(state));
    saveData();
  }
  function getState() { return state; }
  function restoreState(newState) {
    if (newState && typeof newState === 'object') {
      state = { ...state, ...newState };
      localStorage.setItem(NEXOBIT_PET_KEY, JSON.stringify(state));
    }
  }
  async function initFromStorage() {
    try {
      const rec = await db.state.get('nexoflow_main');
      if (rec && rec.petState) { state = { ...state, ...rec.petState }; return; }
      const legacyPet = localStorage.getItem(NEXOBIT_PET_KEY);
      if (legacyPet) state = { ...state, ...JSON.parse(legacyPet) };
    } catch (e) {}
  }

  function getEvo(lvl) {
    if (lvl <= 2) return { stage: 1, title: "Bebé" };
    if (lvl <= 4) return { stage: 2, title: "Junior" };
    if (lvl <= 6) return { stage: 3, title: "Explorador" };
    if (lvl <= 8) return { stage: 4, title: "Pro" };
    if (lvl <= 10) return { stage: 5, title: "Maestro" };
    return { stage: 6, title: "Leyenda" };
  }
  function computeLvl() {
    return Math.max(1, Math.min(state.planMonths || 12, Math.floor(state.savedAmount / (state.monthlyGoal || 2000)) + 1));
  }
  function scaleAmt(pct) {
    const goal = state.monthlyGoal || 2000, step = goal < 800 ? 5 : 10;
    return Math.max(10, Math.round((goal * pct) / step) * step);
  }
  function toast(msg) {
    const t = document.getElementById('nxb-toast');
    if (!t) return;
    if (toastTimeout) clearTimeout(toastTimeout);
    t.textContent = msg;
    t.classList.add('show');
    toastTimeout = setTimeout(() => { t.classList.remove('show'); }, 2200);
  }

  function playVaultLoader(cb) {
    const loader = document.getElementById('nxb-vault-loader'), fill = document.getElementById('nxb-loader-fill'), txt = document.getElementById('nxb-loader-txt');
    if (!loader) return cb && cb();
    if (loaderTimeout) clearTimeout(loaderTimeout);
    const theme = COLOR_THEMES.find(c => c.id === state.colorId) || COLOR_THEMES[0];
    loader.querySelectorAll('.nxb-c-light').forEach(el => el.setAttribute('fill', theme.light));
    loader.querySelectorAll('.nxb-c-main').forEach(el => el.setAttribute('fill', theme.main));
    loader.querySelectorAll('.nxb-c-dark').forEach(el => el.setAttribute('fill', theme.dark));
    txt.textContent = state.hasCompletedOnboarding ? `Contando monedas con ${state.name}...` : `Preparando bóveda NEXO Flow...`;
    loader.classList.remove('nxb-fade-out');
    fill.style.width = '0%';
    setTimeout(() => { fill.style.width = '100%'; }, 30);
    loaderTimeout = setTimeout(() => { loader.classList.add('nxb-fade-out'); if (cb) cb(); }, 1200);
  }

  function startNewDay(dayStr) {
    const pool = REQUESTS.filter(r => r.minLvl <= state.level);
    const priority = pool.filter(r => r.minLvl === state.level && r.equip && !state.unlockedAcc[r.equip]);
    const usePool = (priority.length > 0 && Math.random() < 0.7) ? priority : pool;
    const tpl = usePool[Math.floor(Math.random() * usePool.length)];
    const base = scaleAmt(tpl.pct), step = state.monthlyGoal < 800 ? 5 : 10;

    state.dayKey = dayStr;
    state.dayStatus = 'pending';
    state.activeRequest = {
      emoji: tpl.emoji, item: tpl.item, text: tpl.ask, brag: tpl.brag, pct: tpl.pct, amount: base,
      minAccept: Math.max(10, Math.round((base * 0.65) / step) * step),
      maxAccept: Math.round((base * 1.6) / step) * step,
      equip: tpl.equip
    };
    state.todayMessage = tpl.ask;
    save();
  }

  function onOpen() {
    const wk = getWeekKey();
    if (state.weekKey !== wk) { state.weekKey = wk; state.rejectsLeft = 2; state.wildcardsLeft = 1; }
    state.level = computeLvl();

    const tgl = document.getElementById('nxb-toggle');
    if (tgl) {
      tgl.checked = state.enabled;
      tgl.onchange = (e) => { state.enabled = e.target.checked; SFX.click(); save(); render(); updateNexoBitHeaderBadge(); };
    }

    playVaultLoader(() => {
      if (!state.hasCompletedOnboarding) {
        document.getElementById('nxb-welcome-view').classList.remove('nxb-hidden');
        document.getElementById('nxb-main-view').classList.add('nxb-hidden');
      } else {
        const today = getTodayKey();
        if (state.dayKey !== today || !state.activeRequest) startNewDay(today);
        else if (state.dayStatus === 'accepted') { state.todayMessage = HAPPY_REOPEN_MSGS[Math.floor(Math.random() * HAPPY_REOPEN_MSGS.length)]; save(); }
        else if (state.dayStatus === 'rejected') { state.todayMessage = ANGRY_REOPEN_MSGS[Math.floor(Math.random() * ANGRY_REOPEN_MSGS.length)]; save(); }
        document.getElementById('nxb-welcome-view').classList.add('nxb-hidden');
        document.getElementById('nxb-main-view').classList.remove('nxb-hidden');
        render();
      }
    });
  }

  function startOnboarding() { SFX.click(); isOnboardingMode = true; openProfile(true); }
  function openInstructions() { SFX.click(); document.getElementById('nxb-modal-instructions').classList.add('open'); }
  function closeInstructions() { SFX.click(); document.getElementById('nxb-modal-instructions').classList.remove('open'); }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    save(); render();
    if (state.soundEnabled) { SFX.click(); toast("🔊 Sonidos 32-bit activados"); }
    else toast("🔇 Sonidos silenciados");
  }

  function openProfile(fromOnboarding = false) {
    if (!fromOnboarding) { SFX.click(); isOnboardingMode = false; }
    tempGender = state.gender; tempColorId = state.colorId;
    document.getElementById('nxb-prof-title').textContent = isOnboardingMode ? "✨ Configura a tu compañero" : "🎨 Plan de Ahorro y Perfil";
    document.getElementById('nxb-prof-save').textContent = isOnboardingMode ? "¡Adoptar y empezar!" : "Guardar plan";
    document.getElementById('nxb-prof-name').value = state.name;
    document.getElementById('nxb-prof-monthly').value = state.monthlyGoal;
    document.getElementById('nxb-prof-months').value = String(state.planMonths || 12);
    updatePlanPreview(); renderProfileControls();
    document.getElementById('nxb-modal-profile').classList.add('open');
  }
  function closeProfile() { document.getElementById('nxb-modal-profile').classList.remove('open'); isOnboardingMode = false; }

  function updatePlanPreview() {
    const m = parseInt(document.getElementById('nxb-prof-monthly').value, 10) || 0;
    const mo = parseInt(document.getElementById('nxb-prof-months').value, 10) || 12;
    document.getElementById('nxb-plan-summary').textContent = `Meta total: $${(m * mo).toLocaleString()} MXN • Desbloquea hasta Nivel ${mo}`;
  }

  function selectGender(g) { SFX.click(); tempGender = g; renderProfileControls(); }
  function selectColor(id, reqLvl) {
    if (state.level < reqLvl) { SFX.reject(); return toast(`🔒 Se desbloquea en Nivel ${reqLvl}`); }
    SFX.click(); tempColorId = id; renderProfileControls();
  }

  function renderProfileControls() {
    document.getElementById('nxb-g-boy').classList.toggle('active', tempGender === 'boy');
    document.getElementById('nxb-g-girl').classList.toggle('active', tempGender === 'girl');
    const maxLvl = parseInt(document.getElementById('nxb-prof-months').value, 10) || state.planMonths;
    const grid = document.getElementById('nxb-colors-grid');
    grid.innerHTML = '';
    COLOR_THEMES.forEach(c => {
      const unl = state.level >= c.reqLvl;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `nxb-swatch ${tempColorId === c.id ? 'active' : ''} ${!unl ? 'locked' : ''}`;
      b.style.background = unl ? c.main : '#0f172a';
      b.innerHTML = unl ? `<span>${c.name}</span>` : `<span>🔒 Nv.${c.reqLvl}${c.reqLvl > maxLvl ? '*' : ''}</span>`;
      b.onclick = () => selectColor(c.id, c.reqLvl);
      grid.appendChild(b);
    });
  }

  function saveProfile() {
    const nameVal = document.getElementById('nxb-prof-name').value.trim();
    const monthlyVal = parseInt(document.getElementById('nxb-prof-monthly').value, 10);
    const monthsVal = parseInt(document.getElementById('nxb-prof-months').value, 10) || 12;
    if (nameVal) state.name = nameVal;
    state.gender = tempGender; state.colorId = tempColorId; state.planMonths = monthsVal;

    if (monthlyVal && monthlyVal >= 100) {
      state.monthlyGoal = monthlyVal;
      if (state.dayStatus === 'pending' && state.activeRequest && state.activeRequest.pct) {
        const base = scaleAmt(state.activeRequest.pct), step = state.monthlyGoal < 800 ? 5 : 10;
        state.activeRequest.amount = base;
        state.activeRequest.minAccept = Math.max(10, Math.round((base * 0.65) / step) * step);
        state.activeRequest.maxAccept = Math.round((base * 1.6) / step) * step;
      }
    }

    state.level = computeLvl();
    const wasOnboarding = !state.hasCompletedOnboarding || isOnboardingMode;
    state.hasCompletedOnboarding = true;
    closeProfile();

    if (wasOnboarding) {
      SFX.accept(); startNewDay(getTodayKey());
      document.getElementById('nxb-welcome-view').classList.add('nxb-hidden');
      document.getElementById('nxb-main-view').classList.remove('nxb-hidden');
      render(); updateNexoBitHeaderBadge();
      toast(`🎉 ¡Bienvenido, ${state.name} ya está contigo!`);
    } else {
      SFX.click(); save(); render(); updateNexoBitHeaderBadge();
      toast(`🎯 Plan actualizado: ${state.planMonths} meses`);
    }
  }

  function openNegotiate() {
    if (state.dayStatus !== 'pending' || !state.activeRequest) return;
    SFX.click();
    const r = state.activeRequest;
    document.getElementById('nxb-nego-name').textContent = state.name;
    document.getElementById('nxb-nego-speech').innerHTML = `Yo te pedí <strong>$${r.amount}</strong>, pero bueno... mínimo te acepto <strong>$${r.minAccept}</strong> o hasta <strong>$${r.maxAccept}</strong> si andas espléndido.`;
    const inp = document.getElementById('nxb-nego-input');
    inp.value = r.minAccept; inp.min = r.minAccept; inp.max = r.maxAccept;
    document.getElementById('nxb-nego-min').textContent = `Mín ($${r.minAccept})`;
    document.getElementById('nxb-nego-max').textContent = `Máx ($${r.maxAccept})`;
    const chk = document.getElementById('nxb-wildcard-chk');
    chk.checked = false; chk.disabled = state.wildcardsLeft <= 0;
    document.getElementById('nxb-wildcard-txt').textContent = `${state.wildcardsLeft}/1`;
    document.getElementById('nxb-modal-nego').classList.add('open');
  }
  function closeNegotiate() { document.getElementById('nxb-modal-nego').classList.remove('open'); }
  function adjustNego(d) { SFX.click(); const i = document.getElementById('nxb-nego-input'); i.value = Math.max(10, (parseInt(i.value, 10) || 0) + d); }
  function setNegoMin() { SFX.click(); document.getElementById('nxb-nego-input').value = state.activeRequest.minAccept; }
  function setNegoMax() { SFX.click(); document.getElementById('nxb-nego-input').value = state.activeRequest.maxAccept; }
  function toggleWildcard() {
    SFX.click();
    const chk = document.getElementById('nxb-wildcard-chk'), inp = document.getElementById('nxb-nego-input');
    if (chk.checked) { inp.min = 10; inp.max = 99999; inp.value = Math.min(50, state.activeRequest.minAccept); }
    else { inp.min = state.activeRequest.minAccept; inp.max = state.activeRequest.maxAccept; inp.value = state.activeRequest.minAccept; }
  }

  async function submitNegotiation() {
    const r = state.activeRequest, offer = parseInt(document.getElementById('nxb-nego-input').value, 10) || 0, wild = document.getElementById('nxb-wildcard-chk').checked;
    if (wild) {
      if (state.wildcardsLeft <= 0) { SFX.reject(); return toast("🚫 Ya usaste tu comodín semanal"); }
      if (offer < 10) { SFX.reject(); return toast("Mínimo $10 MXN"); }
      state.wildcardsLeft -= 1; closeNegotiate();
      await finalizeDeal(offer, 'wildcard');
      return;
    }
    if (offer < r.minAccept) { SFX.reject(); return toast(`❌ Mínimo acepta $${r.minAccept}`); }
    if (offer > r.maxAccept) { SFX.reject(); return toast(`😅 Máximo acepta $${r.maxAccept}`); }
    closeNegotiate();
    await finalizeDeal(offer, offer > r.amount ? 'nego_great' : 'nego_fair');
  }

  async function finalizeDeal(amount, type) {
    const r = state.activeRequest;
    await window.NexoFlowBridge.onTransferToSavings(amount, `${state.name}: ${r.item}`);
    const prevLvl = state.level;
    state.savedAmount += amount; state.dayStatus = 'accepted';

    if (type === 'wildcard') state.todayMessage = `Bueno... $${amount} es menos de lo que ocupaba, pero algo es algo. Se agradece 😅`;
    else if (type === 'nego_great') state.todayMessage = `¡¿$${amount}?! ¡Te pasaste de buena onda! 🤯🔥 Hoy me siento millonario contigo.`;
    else state.todayMessage = r.brag;

    if (r.equip) { state.unlockedAcc[r.equip] = true; state.equippedAcc[r.equip] = true; }
    state.level = computeLvl();

    if (state.level > prevLvl) {
      SFX.levelUp(); toast(`🌟 ¡SUBIÓ A NIVEL ${state.level} (${getEvo(state.level).title})!`);
    } else {
      if (type === 'direct') SFX.accept(); else if (type === 'nego_great') SFX.negoGreat(); else if (type === 'nego_fair') SFX.negoFair(); else SFX.negoLow();
      toast(`+$${amount} ahorrados • ${r.emoji} ${r.item}`);
    }

    const sp = document.getElementById('nxb-sprite');
    sp.classList.remove('anim-jump'); void sp.offsetWidth; sp.classList.add('anim-jump');
    save(); render(); updateNexoBitHeaderBadge();
  }

  function openConfirm(act) {
    if (state.dayStatus !== 'pending' || !state.activeRequest) return;
    if (act === 'reject' && state.rejectsLeft <= 0) { SFX.reject(); return toast("🚫 Sin rechazos esta semana"); }
    SFX.click(); pendingAction = act;
    const t = document.getElementById('nxb-conf-title'), d = document.getElementById('nxb-conf-desc'), b = document.getElementById('nxb-conf-btn');
    if (act === 'accept') {
      t.textContent = `💸 Darle $${state.activeRequest.amount} a ${state.name}`;
      d.textContent = `Se apartarán $${state.activeRequest.amount} MXN para: ${state.activeRequest.item}.`;
      b.className = "nxb-btn nxb-btn-accept"; b.textContent = "Sí, dárselo";
    } else {
      t.textContent = `✋ Decirle que no hoy`;
      const rem = state.rejectsLeft - 1;
      d.textContent = rem === 0 ? `⚠️ Último rechazo de la semana y ${state.name} estará enojado contigo todo el día.` : `Te quedará ${rem} rechazo esta semana.`;
      b.className = "nxb-btn nxb-btn-reject"; b.textContent = "Sí, decir que no";
    }
    document.getElementById('nxb-modal-confirm').classList.add('open');
  }
  function closeConfirm() { document.getElementById('nxb-modal-confirm').classList.remove('open'); pendingAction = null; }

  async function execConfirm() {
    if (!pendingAction || !state.activeRequest) return;
    if (pendingAction === 'accept') {
      const amt = state.activeRequest.amount; closeConfirm();
      await finalizeDeal(amt, 'direct');
    } else {
      state.rejectsLeft = Math.max(0, state.rejectsLeft - 1);
      state.dayStatus = 'rejected';
      state.todayMessage = REJECT_NOW_MSGS[Math.floor(Math.random() * REJECT_NOW_MSGS.length)];
      SFX.reject(); toast(`💔 Le dijiste que no hoy (${state.rejectsLeft}/2 restantes)`);
      closeConfirm(); save(); render(); updateNexoBitHeaderBadge();
    }
  }

  function toggleAcc(id, reqLvl) {
    const accMeta = ACCESSORIES.find(a => a.id === id);
    if (accMeta && accMeta.isEvent) {
      if (!state.unlockedAcc[id]) {
        state.unlockedAcc[id] = true; state.equippedAcc[id] = true;
        SFX.levelUp(); toast('🎅 ¡Disfraz de Santa Claus desbloqueado y equipado!');
      } else {
        SFX.click(); state.equippedAcc[id] = !state.equippedAcc[id];
      }
      save(); render(); return;
    }
    if (state.level < reqLvl) { SFX.reject(); return toast(`🔒 Disponible en Nivel ${reqLvl}`); }
    if (!state.unlockedAcc[id]) { SFX.reject(); return toast(`🔒 Te lo pedirá en Nivel ${reqLvl}`); }
    SFX.click(); state.equippedAcc[id] = !state.equippedAcc[id]; save(); render();
  }

  function claimSantaSuit() {
    state.unlockedAcc['santa'] = true; state.equippedAcc['santa'] = true;
    SFX.levelUp(); save(); render();
    toast('🎅 ¡Disfraz especial de Santa Claus equipado!');
  }

  function toggleDrawer(drawerName) {
    SFX.click();
    const wardrobeEl = document.getElementById('nxb-drawer-wardrobe'), historyEl = document.getElementById('nxb-drawer-history');
    const wardrobeBtn = document.getElementById('nxb-btn-toggle-wardrobe'), historyBtn = document.getElementById('nxb-btn-toggle-history');
    const wardrobeArrow = document.getElementById('nxb-wardrobe-arrow'), historyArrow = document.getElementById('nxb-history-arrow');

    if (drawerName === 'wardrobe') {
      const willOpen = wardrobeEl.classList.contains('nxb-hidden');
      wardrobeEl.classList.toggle('nxb-hidden', !willOpen); historyEl.classList.add('nxb-hidden');
      wardrobeBtn.classList.toggle('active', willOpen); historyBtn.classList.remove('active');
      if (wardrobeArrow) wardrobeArrow.textContent = willOpen ? '▴' : '▾';
      if (historyArrow) historyArrow.textContent = '▾';
    } else if (drawerName === 'history') {
      const willOpen = historyEl.classList.contains('nxb-hidden');
      historyEl.classList.toggle('nxb-hidden', !willOpen); wardrobeEl.classList.add('nxb-hidden');
      historyBtn.classList.toggle('active', willOpen); wardrobeBtn.classList.remove('active');
      if (historyArrow) historyArrow.textContent = willOpen ? '▴' : '▾';
      if (wardrobeArrow) wardrobeArrow.textContent = '▾';
      renderNexoBitFlowSavings();
    }
  }

  function render() {
    document.getElementById('nxb-sound-btn').textContent = state.soundEnabled !== false ? '🔊' : '🔇';
    const body = document.getElementById('nxb-body');
    body.classList.toggle('nxb-hidden', !state.enabled);
    if (!state.enabled) return;

    const monthly = state.monthlyGoal || 2000, maxLvl = state.planMonths || 12, total = monthly * maxLvl;
    const totalPct = Math.min(100, Math.round((state.savedAmount / total) * 100));
    const inLvl = (state.level >= maxLvl && state.savedAmount >= total) ? monthly : (state.savedAmount % monthly);
    const lvlPct = state.savedAmount >= total ? 100 : Math.min(100, Math.round((inLvl / monthly) * 100));
    const evo = getEvo(state.level);

    document.getElementById('nxb-gender-icon').textContent = state.gender === 'girl' ? '👧' : '👦';
    document.getElementById('nxb-name').textContent = state.name;
    document.getElementById('nxb-lvl').textContent = `Nv. ${state.level}/${maxLvl}`;
    document.getElementById('nxb-evo-lbl').textContent = `Nivel ${state.level} de ${maxLvl} (${evo.title})`;
    document.getElementById('nxb-lvl-txt').textContent = state.savedAmount >= total ? `¡Plan completado!` : `$${inLvl.toLocaleString()} / $${monthly.toLocaleString()} (Mes ${state.level})`;
    document.getElementById('nxb-xp-fill').style.width = `${lvlPct}%`;
    document.getElementById('nxb-months-lbl').textContent = `${maxLvl} ${maxLvl === 1 ? 'mes' : 'meses'}`;
    document.getElementById('nxb-goal-txt').textContent = `$${state.savedAmount.toLocaleString()} / $${total.toLocaleString()}`;
    document.getElementById('nxb-goal-fill').style.width = `${totalPct}%`;

    const rej = document.getElementById('nxb-rejects'); rej.textContent = `🛡️ ${state.rejectsLeft}/2`; rej.classList.toggle('nxb-zero', state.rejectsLeft === 0);
    const wild = document.getElementById('nxb-wildcard'); wild.textContent = `🃏 ${state.wildcardsLeft}/1`; wild.classList.toggle('nxb-zero', state.wildcardsLeft === 0);

    const theme = COLOR_THEMES.find(c => c.id === state.colorId) || COLOR_THEMES[0];
    document.querySelectorAll('#nxb-sprite .nxb-c-light').forEach(e => e.setAttribute('fill', theme.light));
    document.querySelectorAll('#nxb-sprite .nxb-c-main').forEach(e => e.setAttribute('fill', theme.main));
    document.querySelectorAll('#nxb-sprite .nxb-c-dark').forEach(e => e.setAttribute('fill', theme.dark));
    document.querySelectorAll('#nxb-sprite .nxb-c-feet').forEach(e => e.setAttribute('fill', theme.feet));
    document.querySelectorAll('#nxb-sprite .nxb-c-shine').forEach(e => e.setAttribute('fill', theme.shine));

    document.getElementById('nxb-girl').classList.toggle('nxb-hidden', state.gender !== 'girl');
    [1, 2, 3, 4, 5, 6].forEach(s => document.getElementById(`nxb-evo-${s}`).classList.toggle('nxb-hidden', evo.stage !== s));

    const scr = document.getElementById('nxb-screen'), sp = document.getElementById('nxb-sprite'), mood = document.getElementById('nxb-mood');
    scr.className = 'nxb-screen'; sp.classList.remove('anim-anxious', 'anim-angry');
    ['happy', 'euphoric', 'anxious', 'angry'].forEach(f => document.getElementById(`nxb-face-${f}`).classList.add('nxb-hidden'));

    if (state.dayStatus === 'accepted') { mood.textContent = '🤩 Súper contento'; scr.classList.add('mood-euphoric'); document.getElementById('nxb-face-euphoric').classList.remove('nxb-hidden'); }
    else if (state.dayStatus === 'rejected') { mood.textContent = '💢 Enojado contigo'; scr.classList.add('mood-angry'); sp.classList.add('anim-angry'); document.getElementById('nxb-face-angry').classList.remove('nxb-hidden'); }
    else { mood.textContent = '🥺 Pidiendo dinero'; scr.classList.add('mood-anxious'); sp.classList.add('anim-anxious'); document.getElementById('nxb-face-anxious').classList.remove('nxb-hidden'); }

    const wList = document.getElementById('nxb-wardrobe-list');
    wList.innerHTML = '';
    ACCESSORIES.forEach(a => {
      const eq = !!state.equippedAcc[a.id], unl = !!state.unlockedAcc[a.id];
      const layer = document.getElementById(`nxb-acc-${a.id}`);
      if (layer) layer.classList.toggle('nxb-hidden', !eq);
      const btn = document.createElement('button');
      if (a.isEvent) { btn.className = `nxb-acc-btn xmas-event ${eq ? 'active' : ''}`; btn.textContent = unl ? `${a.label}${eq ? ' ✓' : ''}` : '🎁 Evento: Santa'; }
      else { btn.className = `nxb-acc-btn ${eq ? 'active' : ''} ${!unl ? 'locked' : ''}`; btn.textContent = unl ? a.label : `🔒 Nv.${a.reqLvl} ${a.label.split(' ')[1]}`; }
      btn.onclick = () => toggleAcc(a.id, a.reqLvl);
      wList.appendChild(btn);
    });

    const santaClaimBtn = document.getElementById('nxb-santa-claim-btn');
    if (santaClaimBtn) {
      santaClaimBtn.textContent = state.unlockedAcc['santa'] ? (state.equippedAcc['santa'] ? '🎅 Santa puesto' : '🎅 Equipar Santa') : '🎄 Reclamar Santa';
    }

    const bAcc = document.getElementById('nxb-btn-accept'), bNeg = document.getElementById('nxb-btn-nego'), bRej = document.getElementById('nxb-btn-reject');
    const rTxt = document.getElementById('nxb-req-text'), rAmt = document.getElementById('nxb-req-amount'), dTag = document.getElementById('nxb-day-tag');

    if (state.dayStatus === 'pending' && state.activeRequest) {
      rTxt.textContent = state.activeRequest.text;
      rAmt.textContent = `${state.activeRequest.emoji} ${state.activeRequest.item}: $${state.activeRequest.amount} MXN`;
      dTag.innerHTML = ''; bAcc.disabled = false; bNeg.disabled = false;
      bRej.disabled = state.rejectsLeft <= 0; bRej.textContent = state.rejectsLeft <= 0 ? "🚫 0/2" : `✋ No (${state.rejectsLeft})`;
    } else {
      rTxt.textContent = state.todayMessage; rAmt.textContent = "";
      dTag.innerHTML = state.dayStatus === 'accepted'
        ? `<span class="nxb-tag nxb-tag-done">✅ Trato cerrado por hoy • Vuelve mañana</span>`
        : `<span class="nxb-tag nxb-tag-rej">💢 Te dijo que no volverá a pedir hasta mañana</span>`;
      bAcc.disabled = true; bNeg.disabled = true; bRej.disabled = true;
    }
  }

  return {
    onOpen, startOnboarding, openInstructions, closeInstructions, toggleSound,
    openProfile, closeProfile, updatePlanPreview, selectGender, saveProfile,
    openNegotiate, closeNegotiate, adjustNego, setNegoMin, setNegoMax, toggleWildcard, submitNegotiation,
    openConfirm, closeConfirm, execConfirm, toggleDrawer, claimSantaSuit,
    getState, restoreState, initFromStorage
  };
})();
window.NexoBitModule = NexoBitModule;

// ==================== ARRANQUE DE APLICACIÓN ====================
window.addEventListener('DOMContentLoaded', async function () {
  const savedTheme = localStorage.getItem('nexoflow_theme');
  applyTheme(savedTheme !== 'light');

  setupPWA();
  await initDatabaseAndLoad();
  await NexoBitModule.initFromStorage();
  await initMirrorFileHandle();
  await checkPinLockOnStartup();
  renderAll();

  const splash = document.getElementById('nexoflow-splash');
  if (splash) {
    setTimeout(() => {
      splash.classList.add('splash-hidden');
      setTimeout(() => { triggerNexoBitPushBanner(); }, 350);
    }, 1250);
  } else {
    triggerNexoBitPushBanner();
  }
});
