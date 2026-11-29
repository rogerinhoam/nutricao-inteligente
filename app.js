/* =====================================================================
   Nutrição Inteligente — LÓGICA DO APP
   - Sem dependências externas (funciona 100% offline após instalado)
   - Estado salvo no aparelho (localStorage) com migração da versão antiga
   - Timers baseados em horário real (continuam certos mesmo se o dispositivo
     suspender o app ou a tela for bloqueada)
   ===================================================================== */
(function () {
  'use strict';

  const D = window.NI_DATA;
  if (!D) {
    document.body.insertAdjacentHTML('afterbegin', '<p class="disclaimer">Erro ao carregar os dados do plano. Recarregue a página.</p>');
    return;
  }

  const APP_VERSION = '2.1.0';
  const STORAGE_KEY = 'nutricao_inteligente_v2';
  const LEGACY_KEY = 'nutricao_inteligente_plano20_v1';
  const PLAN_DAYS = 20;
  const BREATH_TOTAL = 120; // segundos
  const PAUSE_TOTAL = 600; // segundos
  const TABS = ['hoje', 'doces', 'sos', 'compras', 'plano'];
  const PILLARS = D.BLOCKS.filter((b) => b.pillar);

  /* =====================================================================
     1. UTILITÁRIOS
     ===================================================================== */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  const pad2 = (n) => String(n).padStart(2, '0');

  function timeToMin(t) {
    const m = /^(\d{1,2}):(\d{2})/.exec(t || '');
    if (!m) return 360;
    return (parseInt(m[1], 10) % 24) * 60 + parseInt(m[2], 10);
  }
  function minToTime(min) {
    const m = ((Math.round(min) % 1440) + 1440) % 1440;
    return `${pad2(Math.floor(m / 60))}:${pad2(m % 60)}`;
  }
  function isoDate(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function parseISO(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function brDate(iso) {
    const d = parseISO(iso);
    return d ? `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}` : String(iso || '');
  }
  function daysBetween(isoA, isoB) {
    const a = parseISO(isoA);
    const b = parseISO(isoB);
    if (!a || !b) return 0;
    return Math.round((b - a) / 86400000);
  }
  function addDaysISO(iso, n) {
    const d = parseISO(iso) || new Date();
    d.setDate(d.getDate() + n);
    return isoDate(d);
  }
  function fmtNum(x) {
    return String(Math.round(x * 10) / 10).replace('.', ',');
  }
  function fmtMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  }
  function fmtDuration(min) {
    const h = Math.floor(min / 60);
    const m = Math.round(min % 60);
    if (h && m) return `${h}h ${m}min`;
    if (h) return `${h}h`;
    return `${m} min`;
  }
  function weekdayName(iso) {
    const d = parseISO(iso);
    return d ? d.toLocaleDateString('pt-BR', { weekday: 'long' }) : '';
  }

  /* "Dia lógico": vira 2h antes do horário de acordar (ex.: acorda 06:00 → vira às 04:00),
     ou à meia-noite quando o horário de acordar for anterior às 02:00.
     Assim, quem ainda está acordado depois da meia-noite não perde as marcações do dia. */
  function logicalToday() {
    const boundary = Math.max(0, timeToMin(state ? state.wakeTime : '06:00') - 120);
    return isoDate(new Date(Date.now() - boundary * 60000));
  }

  const isIOS = /iP(hone|od|ad)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = () =>
    window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

  /* =====================================================================
     2. ESTADO (com migração da versão anterior)
     ===================================================================== */
  function defaultState() {
    const today = isoDate(new Date());
    return {
      v: 2,
      wakeTime: '06:00',
      budgetMode: 'apertada',
      startDate: today,
      day: today,
      completedBlocks: {},
      selectedOptions: {
        cafe: 'cafe_a', pausa: 'pausa_a', almoco: 'almoco_a', lanche: 'lanche_a',
        jantar: 'jantar_a', presono: 'presono_a', madrugada: 'mad_a',
      },
      viradaChecks: {},
      midnightChecks: {},
      shoppingChecked: {},
      sweetFilter: 'todos',
      checkins: [],
      triggers: [],
      pause: { endAt: null, remaining: PAUSE_TOTAL },
      installDismissed: false,
      activeTab: 'hoje',
    };
  }

  const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

  // Converte "DD/MM/AAAA" (versão antiga) para "AAAA-MM-DD"
  function toISO(dateStr) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr || '')) return dateStr;
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(dateStr || '');
    return m ? `${m[3]}-${pad2(m[2])}-${pad2(m[1])}` : null;
  }

  function normalize(raw) {
    const def = defaultState();
    const p = obj(raw);
    const s = { ...def };

    if (/^\d{1,2}:\d{2}$/.test(p.wakeTime || '')) s.wakeTime = p.wakeTime;
    if (p.budgetMode === 'folga' || p.budgetMode === 'apertada') s.budgetMode = p.budgetMode;
    if (typeof p.sweetFilter === 'string' && D.SWEET_FILTERS.some((f) => f.id === p.sweetFilter)) s.sweetFilter = p.sweetFilter;

    s.completedBlocks = { ...obj(p.completedBlocks) };
    s.viradaChecks = { ...obj(p.viradaChecks) };
    s.midnightChecks = { ...obj(p.midnightChecks) };
    s.shoppingChecked = { ...obj(p.shoppingChecked) };

    // Opções escolhidas: só aceita receitas que existem
    s.selectedOptions = { ...def.selectedOptions };
    Object.entries(obj(p.selectedOptions)).forEach(([blockId, recId]) => {
      if (D.RECIPES[recId]) s.selectedOptions[blockId] = recId;
    });

    // Check-ins
    s.checkins = (Array.isArray(p.checkins) ? p.checkins : [])
      .map((c) => ({ ...obj(c), date: toISO(obj(c).date) }))
      .filter((c) => c.date)
      .map((c) => ({
        id: Number(c.id) || Date.now() + Math.random(),
        date: c.date,
        reg: Math.min(5, Math.max(1, parseInt(c.reg, 10) || 3)),
        sweet: String(c.sweet || 'Média'),
        stress: String(c.stress || 'Médio'),
        midnight: String(c.midnight || 'Dormiu bem'),
        sleep: String(c.sleep || 'Regular'),
      }));
    // Um registro por dia (mantém o mais recente)
    const byDate = {};
    s.checkins.forEach((c) => { if (!byDate[c.date] || c.id > byDate[c.date].id) byDate[c.date] = c; });
    s.checkins = Object.values(byDate).sort((a, b) => (a.date < b.date ? 1 : -1));

    // Gatilhos
    s.triggers = (Array.isArray(p.triggers) ? p.triggers : []).map((t) => {
      const o = obj(t);
      return {
        id: Number(o.id) || Date.now() + Math.random(),
        ts: Number(o.ts) || null,
        date: o.date ? String(o.date) : '',
        tags: Array.isArray(o.tags) ? o.tags.map(String) : ['Registro livre'],
        note: o.note ? String(o.note).slice(0, 280) : '',
      };
    });

    // Início do plano: o informado, ou o 1º check-in antigo, ou hoje
    const oldest = s.checkins.length ? s.checkins[s.checkins.length - 1].date : null;
    s.startDate = parseISO(p.startDate) ? p.startDate : (oldest || def.startDate);
    s.day = parseISO(p.day) ? p.day : def.day;

    const pz = obj(p.pause);
    s.pause = {
      endAt: Number(pz.endAt) || null,
      remaining: Number.isFinite(Number(pz.remaining)) ? Math.min(PAUSE_TOTAL, Math.max(0, Number(pz.remaining))) : PAUSE_TOTAL,
    };

    s.installDismissed = !!p.installDismissed;
    const tabMap = { cronograma: 'hoje', plano20: 'plano' };
    const tab = tabMap[p.activeTab] || p.activeTab;
    s.activeTab = TABS.includes(tab) ? tab : 'hoje';
    return s;
  }

  let storageOk = true;
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalize(JSON.parse(raw));
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const migrated = normalize(JSON.parse(legacy));
        migrated.day = ''; // força o reset diário (a versão antiga não guardava a data)
        return migrated;
      }
    } catch (err) {
      storageOk = false;
      console.warn('Armazenamento indisponível:', err);
    }
    return defaultState();
  }

  let state = null;
  state = loadState();

  let saveWarned = false;
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Não foi possível salvar:', err);
      if (!saveWarned) {
        saveWarned = true;
        toast('⚠️ Não foi possível salvar neste aparelho (modo privado?). Faça um backup em Ajustes.');
      }
    }
  }

  // Pede ao navegador para não apagar os dados automaticamente
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  /* Reset diário automático das marcações (mantém compras e histórico) */
  function ensureDay() {
    const today = logicalToday();
    if (state.day === today) return false;
    state.day = today;
    state.completedBlocks = {};
    state.viradaChecks = {};
    state.midnightChecks = {};
    ciDraft = null;
    save();
    return true;
  }

  /* =====================================================================
     3. COMPONENTES DE INTERFACE (toast, confirmação, gaveta)
     ===================================================================== */
  let toastTimer = null;
  function toast(msg, ms) {
    const el = $('#toast');
    if (!el) return;
    el.classList.remove('toast-action');
    el.textContent = msg;
    el.hidden = false;
    el.style.animation = 'none';
    void el.offsetWidth; // reinicia a animação
    el.style.animation = '';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, ms || 2800);
  }

  let confirmAction = null;
  function openConfirm(title, msg, onOk, okText) {
    $('#confirm-title').textContent = title;
    $('#confirm-msg').textContent = msg;
    $('#confirm-ok').textContent = okText || 'Confirmar';
    confirmAction = onOk;
    const d = $('#confirm');
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    setTimeout(() => $('#confirm-ok').focus({ preventScroll: true }), 50);
  }
  function closeConfirm() {
    const d = $('#confirm');
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
    confirmAction = null;
  }

  // --- Trava de rolagem (iOS rola a página por trás de modais sem isso) ---
  let lockedY = 0;
  let lockCount = 0;
  function lockScroll() {
    if (lockCount++ > 0) return;
    lockedY = window.scrollY;
    document.body.style.top = `-${lockedY}px`;
    document.body.classList.add('locked');
  }
  function unlockScroll() {
    if (lockCount === 0 || --lockCount > 0) return;
    document.body.classList.remove('locked');
    document.body.style.top = '';
    window.scrollTo(0, lockedY);
  }

  // --- Gaveta inferior ---
  let sheetOpen = false;
  let sheetOnClose = null;
  function openSheet({ eyebrow, title, html, tone, onClose }) {
    const sheet = $('#sheet');
    $('#sheet-eyebrow').textContent = eyebrow || '';
    $('#sheet-title').textContent = title || '';
    const body = $('#sheet-body');
    body.innerHTML = html;
    body.scrollTop = 0;
    sheet.classList.toggle('tone-warm', tone === 'warm');
    sheetOnClose = onClose || null;
    if (!sheetOpen) {
      sheetOpen = true;
      lockScroll();
      sheet.classList.add('open');
      sheet.setAttribute('aria-hidden', 'false');
    }
  }
  function closeSheet() {
    if (!sheetOpen) return;
    sheetOpen = false;
    const sheet = $('#sheet');
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    $('.sheet-panel').style.transform = '';
    unlockScroll();
    const cb = sheetOnClose;
    sheetOnClose = null;
    if (cb) cb();
  }

  // Arrastar para baixo para fechar
  (function initSheetDrag() {
    const head = $('#sheet-head');
    const panel = $('.sheet-panel');
    let startY = 0;
    let dy = 0;
    let dragging = false;
    head.addEventListener('touchstart', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      startY = e.touches[0].clientY;
      dy = 0;
      panel.classList.add('dragging');
    }, { passive: true });
    head.addEventListener('touchmove', (e) => {
      if (!dragging) return;
      dy = Math.max(0, e.touches[0].clientY - startY);
      panel.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      panel.classList.remove('dragging');
      if (dy > 90) closeSheet();
      else panel.style.transform = '';
    };
    head.addEventListener('touchend', end);
    head.addEventListener('touchcancel', end);
  })();

  /* =====================================================================
     4. ÁUDIO, VIBRAÇÃO E TELA LIGADA (para os timers)
     ===================================================================== */
  let actx = null;
  function unlockAudio() {
    try {
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) actx = new AC();
      }
      if (actx && actx.state === 'suspended') actx.resume();
    } catch (e) { /* sem áudio */ }
  }
  function chime() {
    try {
      if (!actx) return;
      const t0 = actx.currentTime + 0.02;
      [660, 880, 1046].forEach((freq, i) => {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        const t = t0 + i * 0.22;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.25, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(g).connect(actx.destination);
        o.start(t);
        o.stop(t + 1);
      });
    } catch (e) { /* ignora */ }
    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
  }

  let wakeLock = null;
  async function updateWakeLock() {
    const want = (breath.running || !!state.pause.endAt) && document.visibilityState === 'visible';
    try {
      if (want && !wakeLock && 'wakeLock' in navigator) {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; });
      } else if (!want && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch (e) { wakeLock = null; }
  }

  /* =====================================================================
     5. NAVEGAÇÃO ENTRE ABAS
     ===================================================================== */
  const scrollPos = {};
  function switchTab(tab, opts) {
    if (!TABS.includes(tab)) tab = 'hoje';
    const prev = state.activeTab;
    if (prev !== tab) scrollPos[prev] = window.scrollY;
    state.activeTab = tab;
    $$('.view').forEach((v) => v.classList.toggle('active', v.dataset.view === tab));
    $$('.tab').forEach((t) => {
      const on = t.dataset.tab === tab;
      t.classList.toggle('active', on);
      if (on) t.setAttribute('aria-current', 'page');
      else t.removeAttribute('aria-current');
    });
    save();
    if (!(opts && opts.keepScroll)) {
      window.scrollTo(0, prev === tab ? 0 : (scrollPos[tab] || 0));
    }
  }

  function scrollToEl(id) {
    const el = document.getElementById(id);
    if (!el) return;
    requestAnimationFrame(() => {
      const top = el.getBoundingClientRect().top + window.scrollY - ($('.appbar').offsetHeight + 10);
      window.scrollTo({ top, behavior: 'smooth' });
    });
  }

  function gotoSOS(targetId) {
    switchTab('sos', { keepScroll: true });
    scrollToEl(targetId);
  }

  /* =====================================================================
     6. ABA HOJE — CRONOGRAMA
     ===================================================================== */
  const ICON_CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
  const ICON_CHEV = '<svg class="block-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 9l-7 7-7-7"/></svg>';

  const openBlocks = new Set();
  let lastNowId = null;

  function blockTimeLabel(b) {
    if (b.fixedTimeLabel) return b.fixedTimeLabel;
    const w = timeToMin(state.wakeTime);
    return `${minToTime(w + b.startOffset)} – ${minToTime(w + b.endOffset)}`;
  }

  // Descobre o bloco atual / próximo pelo relógio
  function scheduleStatus() {
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const m = (nowMin - timeToMin(state.wakeTime) + 1440) % 1440;
    const timed = D.BLOCKS.filter((b) => typeof b.startOffset === 'number');
    const current = timed.find((b) => m >= b.startOffset && m < b.endOffset);
    if (current) return { type: 'now', block: current, left: current.endOffset - m };
    const next = timed.find((b) => b.startOffset > m);
    if (next) return { type: 'next', block: next, inMin: next.startOffset - m };
    return { type: 'night', toWake: 1440 - m };
  }

  function renderSchedule() {
    const status = scheduleStatus();
    const nowId = status.type === 'now' ? status.block.id : null;
    const html = D.BLOCKS.map((b) => {
      const done = !!state.completedBlocks[b.id];
      const isNow = b.id === nowId;
      const open = openBlocks.has(b.id);
      const tags = [];
      if (isNow) tags.push('<span class="tag tag-now">Agora</span>');
      if (b.badgeText) tags.push(`<span class="tag ${b.badgeText === 'OBRIGATÓRIO' ? 'tag-mandatory' : ''}">${esc(b.badgeText)}</span>`);

      let choice = '';
      let body = `<p class="block-purpose">${esc(b.purpose)}</p>`;

      if (b.specialType === 'virada') {
        const n = D.VIRADA_ITEMS.filter((it) => state.viradaChecks[it.key]).length;
        choice = `Checklist: ${n} de ${D.VIRADA_ITEMS.length}`;
        body += `
          <div class="virada-box">
            <p class="tiny strong cool-ink">Checklist rápido de 10 minutos (0 kcal):</p>
            <div class="check-grid">
              ${D.VIRADA_ITEMS.map((it) => {
                const c = !!state.viradaChecks[it.key];
                return `<label class="check-row ${c ? 'checked' : ''}">
                  <input type="checkbox" data-virada="${it.key}" ${c ? 'checked' : ''} />
                  <span class="cr-text"><span class="cr-title">${esc(it.label)}</span></span>
                </label>`;
              }).join('')}
            </div>
            <button type="button" class="btn btn-cool btn-block no-print" data-action="goto" data-target="card-breath">🌬️ Abrir respiração 4-6 no SOS</button>
          </div>`;
      } else {
        const sel = state.selectedOptions[b.id];
        if (D.RECIPES[sel]) choice = D.RECIPES[sel].title;
        if (b.specialType === 'madrugada') {
          body += `
            <div class="callout callout-warm small"><strong>⚠️ Atenção:</strong> comer "só um docinho pequeno" engana e treina o cérebro a acordar todo dia e perder o controle. Só coma abaixo se o estômago realmente roncar de <strong>fome física</strong> após beber água.</div>
            <button type="button" class="btn btn-warm btn-block no-print" data-action="goto" data-target="card-midnight">🌙 Abrir protocolo da madrugada (4 passos)</button>`;
        }
        body += (b.options || []).map((recId) => {
          const r = D.RECIPES[recId];
          if (!r) return '';
          const s = sel === recId;
          return `
            <div class="opt ${s ? 'selected' : ''}">
              <button type="button" class="opt-pick" data-action="select-opt" data-block="${b.id}" data-opt="${recId}" aria-pressed="${s}">
                <span class="opt-radio" aria-hidden="true"></span>
                <span class="opt-text">
                  <span class="opt-title">${esc(r.title)}</span>
                  <span class="opt-desc">${esc(r.shortDesc)}</span>
                  <span class="meta">
                    <span class="m-kcal">~${r.macros.kcal} kcal</span>
                    <span class="m-prot">${fmtNum(r.macros.p)}g prot</span>
                    <span>⏱ ${esc(r.time)}</span>
                    <span class="m-cost">${esc(r.cost.replace('Estimativa: ', ''))}</span>
                  </span>
                </span>
              </button>
              <button type="button" class="recipe-btn" data-action="recipe" data-recipe="${recId}" data-block="${b.id}">Receita</button>
            </div>`;
        }).join('');
        if (b.extraNote) body += `<div class="note-box">${esc(b.extraNote)}</div>`;
      }

      return `
        <article id="block-${b.id}" class="block ${done ? 'is-done' : ''} ${isNow ? 'is-now' : ''} ${open ? 'open' : ''}">
          <div class="block-head">
            <button type="button" class="block-toggle" data-action="toggle-block" data-block="${b.id}" aria-expanded="${open}">
              <span class="block-meta"><span class="time-pill">${esc(blockTimeLabel(b))}</span>${tags.join('')}</span>
              <span class="block-title">${esc(b.title)}</span>
              ${choice ? `<span class="block-choice">${esc(choice)}</span>` : ''}
            </button>
            ${ICON_CHEV}
            <button type="button" class="done-toggle" data-action="done" data-block="${b.id}" aria-pressed="${done}" aria-label="Marcar ${esc(b.title)} como feito">
              <span class="ring">${ICON_CHECK}</span>Feito
            </button>
          </div>
          <div class="block-body">${body}</div>
        </article>`;
    }).join('');
    $('#schedule').innerHTML = html;
    lastNowId = nowId;
    renderProgress();
    renderNow(status);
  }

  function renderProgress() {
    const done = PILLARS.filter((b) => state.completedBlocks[b.id]);
    const pct = Math.round((done.length / PILLARS.length) * 100);
    $('#regularity-label').textContent = `${done.length} de ${PILLARS.length} pilares`;
    $('#regularity-bar').style.width = `${pct}%`;
    $('#pillar-chips').innerHTML = PILLARS.map((b) =>
      `<span class="${state.completedBlocks[b.id] ? 'on' : ''}">${state.completedBlocks[b.id] ? '✓ ' : ''}${esc(b.shortName)}</span>`
    ).join('');

    // Soma dos blocos marcados como feitos
    const t = { kcal: 0, c: 0, p: 0, g: 0, f: 0 };
    D.BLOCKS.forEach((b) => {
      if (!state.completedBlocks[b.id] || !b.options) return;
      const r = D.RECIPES[state.selectedOptions[b.id]];
      if (!r) return;
      Object.keys(t).forEach((k) => { t[k] += r.macros[k] || 0; });
    });
    $('#macro-totals').innerHTML = `
      <div><small>Calorias</small><b>~${Math.round(t.kcal)}</b></div>
      <div><small>Proteína</small><b>${fmtNum(t.p)}g</b></div>
      <div><small>Carbo.</small><b>${fmtNum(t.c)}g</b></div>
      <div><small>Gordura</small><b>${fmtNum(t.g)}g</b></div>
      <div><small>Fibras</small><b>${fmtNum(t.f)}g</b></div>`;
  }

  function renderNow(status) {
    status = status || scheduleStatus();
    const card = $('#now-card');
    const allDone = PILLARS.every((b) => state.completedBlocks[b.id]);
    card.classList.toggle('night', status.type === 'night');

    if (status.type === 'night') {
      card.innerHTML = `
        <span class="now-label">🌙 Hora de descansar</span>
        <span class="now-title">Desacelere e durma bem</span>
        <span class="now-sub">${allDone ? '🎉 Você cumpriu os 5 pilares hoje! ' : ''}Se acordar com vontade de comer, siga o protocolo da madrugada — nunca "um docinho pequeno". Você acorda em ~${fmtDuration(status.toWake)}.</span>
        <div class="now-actions">
          <button type="button" class="btn btn-light" data-action="goto" data-target="card-midnight">🌙 Protocolo da madrugada</button>
          <button type="button" class="btn btn-glass" data-action="focus-block" data-block="presono">Chá pré-sono</button>
        </div>`;
      return;
    }

    const b = status.block;
    const done = !!state.completedBlocks[b.id];
    const r = b.options ? D.RECIPES[state.selectedOptions[b.id]] : null;
    const sub = r ? r.title : b.purpose;
    const label = status.type === 'now'
      ? `Agora • ${blockTimeLabel(b)}`
      : `Próximo em ${fmtDuration(status.inMin)} • ${blockTimeLabel(b)}`;
    card.innerHTML = `
      <span class="now-label">${esc(label)}</span>
      <span class="now-title">${esc(b.title)}</span>
      <span class="now-sub">${esc(sub)}</span>
      ${allDone ? '<span class="now-sub">🎉 Os 5 pilares de hoje já estão feitos. Excelente constância!</span>' : ''}
      <div class="now-actions">
        <button type="button" class="btn btn-light" data-action="focus-block" data-block="${b.id}">Ver opções</button>
        ${status.type === 'now'
          ? `<button type="button" class="btn btn-glass" data-action="done" data-block="${b.id}">${done ? '✓ Feito' : 'Marcar como feito'}</button>`
          : ''}
      </div>`;
  }

  function focusBlock(id) {
    switchTab('hoje', { keepScroll: true });
    openBlocks.add(id);
    renderSchedule();
    scrollToEl(`block-${id}`);
  }

  function toggleDone(id) {
    const now = !state.completedBlocks[id];
    state.completedBlocks[id] = now;
    // Marcar a Virada manualmente também marca o checklist (e vice-versa)
    if (id === 'virada' && now) D.VIRADA_ITEMS.forEach((it) => { state.viradaChecks[it.key] = true; });
    save();
    renderSchedule();
    refreshCheckinSuggestion();
    if (now) {
      const doneCount = PILLARS.filter((b) => state.completedBlocks[b.id]).length;
      toast(doneCount === PILLARS.length ? '🎉 5 de 5 pilares! Dia de constância.' : '✓ Marcado como feito');
    }
  }

  /* =====================================================================
     7. RECEITAS (gaveta)
     ===================================================================== */
  function recipeHTML(r, blockId) {
    const m = r.macros;
    const canPick = blockId && state.selectedOptions[blockId] !== r.id;
    return `
      <div class="facts">
        <div><small>Tempo</small><b>${esc(r.time)}</b></div>
        <div><small>Rendimento</small><b>${esc(r.yieldText)}</b></div>
        <div class="warm"><small>Custo aprox.</small><b>${esc(r.cost.replace('Estimativa: ', ''))}</b></div>
      </div>
      ${canPick ? `<button type="button" class="btn btn-primary btn-block" data-action="select-opt" data-block="${blockId}" data-opt="${r.id}" data-close="1">✓ Usar esta opção hoje</button>` : ''}
      <div>
        <p class="sec-title">1. Ingredientes e quantidades</p>
        <ul class="ing">${r.ingredients.map((i) => `<li><span>${esc(i)}</span></li>`).join('')}</ul>
      </div>
      <div>
        <p class="sec-title">2. Modo de preparo</p>
        <ol class="steps">${r.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      </div>
      <div class="callout callout-brand stack-sm">
        <div class="row between"><span class="strong brand-ink">Informação nutricional estimada</span><span class="tiny strong brand-ink">TACO/UNICAMP</span></div>
        <div class="macro-grid">
          <div><small>Calorias</small><b>~${m.kcal}</b></div>
          <div><small>Carbo.</small><b>${fmtNum(m.c)}g</b></div>
          <div><small>Prot.</small><b>${fmtNum(m.p)}g</b></div>
          <div><small>Gord.</small><b>${fmtNum(m.g)}g</b></div>
          <div><small>Fibras</small><b>${fmtNum(m.f)}g</b></div>
        </div>
        <p class="tiny muted">*Valores aproximados para fins educativos. Custos são estimativas sujeitas à variação regional.</p>
      </div>
      <div class="inset"><p class="sec-title">🔄 Substituições econômicas</p><p class="small">${esc(r.substitutions)}</p></div>
      <div class="inset"><p class="sec-title">❄️ Conservação e armazenamento</p><p class="small">${esc(r.storage)}</p></div>`;
  }
  function openRecipe(r, blockId) {
    if (!r) return;
    openSheet({ eyebrow: r.badge || 'Receita', title: r.title, html: recipeHTML(r, blockId) });
  }

  /* =====================================================================
     8. ABA DOCES
     ===================================================================== */
  function renderSweets() {
    const f = state.sweetFilter;
    $('#sweet-filters').innerHTML = D.SWEET_FILTERS.map((x) =>
      `<button type="button" class="chip ${x.id === f ? 'active' : ''}" data-action="sweet-filter" data-filter="${x.id}" aria-pressed="${x.id === f}">${esc(x.label)}</button>`
    ).join('');
    $('#sweet-filters').classList.add('chips-warm');
    const list = D.SWEETS.filter((r) => f === 'todos' || r.tags.includes(f));
    $('#sweets').innerHTML = list.map((r) => `
      <div class="card sweet-card">
        <span class="sweet-badge">${esc(r.badge)}</span>
        <div>
          <h3 class="h3">${esc(r.title)}</h3>
          <p class="small muted">${esc(r.shortDesc)}</p>
        </div>
        <div class="meta">
          <span class="m-kcal">~${r.macros.kcal} kcal</span>
          <span class="m-prot">${fmtNum(r.macros.p)}g prot • ${fmtNum(r.macros.f)}g fibra</span>
          <span>⏱ ${esc(r.time)}</span>
          <span class="m-cost">${esc(r.cost.replace('Estimativa: ', ''))}</span>
        </div>
        <button type="button" class="btn btn-primary btn-block no-print" data-action="sweet" data-id="${r.id}">Ver receita completa</button>
      </div>`).join('') || '<p class="small muted center">Nenhuma receita neste filtro.</p>';
  }

  /* =====================================================================
     9. ABA SOS
     ===================================================================== */
  // --- 9.1 Teste da fome ---
  let hunger = { step: 0, answers: [] };
  function renderHunger() {
    const box = $('#hunger-box');
    const qs = D.HUNGER_QUESTIONS;
    if (hunger.step < qs.length) {
      const q = qs[hunger.step];
      box.innerHTML = `
        <div class="row between">
          <span class="tiny strong muted">Pergunta ${hunger.step + 1} de ${qs.length}</span>
          <span class="steps-dots">${qs.map((_, i) => `<i class="${i <= hunger.step ? 'on' : ''}"></i>`).join('')}</span>
        </div>
        <p class="hunger-q">${q.q}</p>
        <div class="grid-2">
          <button type="button" class="btn ${q.yesCls}" data-action="hunger-ans" data-val="sim">${esc(q.yes)}</button>
          <button type="button" class="btn btn-soft" data-action="hunger-ans" data-val="nao">${esc(q.no)}</button>
        </div>`;
      return;
    }
    const a = hunger.answers;
    const key = a[2] === 'sim' ? 'impulso' : a[0] === 'sim' ? 'fisica' : a[1] === 'sim' ? 'emocional' : 'habito';
    const r = D.HUNGER_RESULTS[key];
    box.innerHTML = `
      <div class="result result-${r.tone}">
        <p class="result-title">${esc(r.title)}</p>
        <p class="small">${esc(r.desc)}</p>
        <p class="result-action"><strong>O que fazer agora:</strong> ${esc(r.action)}</p>
        <div class="stack-xs no-print">
          ${r.buttons.map((bt) => `<button type="button" class="btn ${bt.cls} btn-block" data-action="hunger-go" data-go="${bt.go}">${esc(bt.label)}</button>`).join('')}
        </div>
      </div>`;
  }
  function hungerGo(go) {
    if (go === 'pause') {
      scrollToEl('card-pause');
      if (!state.pause.endAt) pauseToggle();
    } else if (go === 'breath') {
      scrollToEl('card-breath');
      if (!breath.running) breathToggle();
    } else if (go === 'schedule') {
      const st = scheduleStatus();
      focusBlock(st.type === 'night' ? 'madrugada' : st.block.id);
    } else if (go === 'sweets') {
      switchTab('doces');
    }
  }

  // --- 9.2 Respiração 4-6 (baseada em horário real) ---
  const breath = { running: false, startAt: 0, before: 0, timer: null, phase: null };
  const breathElapsed = () => breath.before + (breath.running ? (Date.now() - breath.startAt) / 1000 : 0);

  function renderBreath() {
    const e = breathElapsed();
    const orb = $('#breath-orb');
    const btn = $('#btn-breath-toggle');
    $('#breath-countdown').textContent = fmtMMSS(BREATH_TOTAL - e);
    $('#breath-countdown').classList.toggle('running', breath.running);

    if (!breath.running && e === 0) {
      orb.classList.remove('inhale', 'exhale');
      breath.phase = null;
      $('#breath-sec').textContent = '4s';
      $('#breath-phase').textContent = 'Pronto';
      btn.textContent = '▶ Iniciar';
      return;
    }
    const cycle = e % 10;
    const phase = cycle < 4 ? 'inhale' : 'exhale';
    const left = phase === 'inhale' ? Math.ceil(4 - cycle) : Math.ceil(10 - cycle);
    $('#breath-sec').textContent = `${left}s`;
    if (breath.running) {
      if (breath.phase !== phase) {
        breath.phase = phase;
        orb.classList.toggle('inhale', phase === 'inhale');
        orb.classList.toggle('exhale', phase === 'exhale');
        $('#breath-phase').textContent = phase === 'inhale' ? 'Inspire' : 'Solte';
        $('#breath-instruction').textContent = phase === 'inhale'
          ? 'Inspire devagar pelo nariz, enchendo a barriga…'
          : 'Solte o ar bem devagar pela boca, relaxando os ombros…';
      }
      btn.textContent = '⏸ Pausar';
    } else {
      $('#breath-phase').textContent = 'Pausado';
      btn.textContent = '▶ Continuar';
    }
  }
  function breathTick() {
    if (breathElapsed() >= BREATH_TOTAL) {
      breathReset(true);
      chime();
      $('#breath-instruction').textContent = '✅ Muito bem! 2 minutos concluídos. Como está a vontade agora? Se ainda estiver forte, faça a pausa de 10 min.';
      toast('Respiração concluída. Como está a vontade agora?');
      return;
    }
    renderBreath();
  }
  function breathToggle() {
    unlockAudio();
    if (breath.running) {
      breath.before = breathElapsed();
      breath.running = false;
      clearInterval(breath.timer);
    } else {
      breath.startAt = Date.now();
      breath.running = true;
      breath.phase = null;
      clearInterval(breath.timer);
      breath.timer = setInterval(breathTick, 200);
    }
    renderBreath();
    updateWakeLock();
  }
  function breathReset(keepMsg) {
    clearInterval(breath.timer);
    breath.running = false;
    breath.before = 0;
    breath.phase = null;
    if (!keepMsg) $('#breath-instruction').textContent = 'Toque em Iniciar para acalmar o sistema nervoso.';
    renderBreath();
    updateWakeLock();
  }

  // --- 9.3 Pausa de 10 minutos (sobrevive a fechar o app) ---
  let pauseTimer = null;
  const pauseRemaining = () =>
    state.pause.endAt ? Math.max(0, (state.pause.endAt - Date.now()) / 1000) : state.pause.remaining;

  function renderPause() {
    const rem = pauseRemaining();
    const running = !!state.pause.endAt;
    $('#pause-countdown').textContent = fmtMMSS(rem);
    $('#pause-countdown').classList.toggle('running', running);
    const btn = $('#btn-pause-toggle');
    if (running) btn.textContent = '⏸ Pausar';
    else if (rem > 0 && rem < PAUSE_TOTAL) btn.textContent = '▶ Continuar';
    else btn.textContent = '▶ Iniciar 10 min';

    if (running) {
      const passed = PAUSE_TOTAL - rem;
      $('#pause-msg').textContent = passed < 180
        ? 'Beba o copo de água e saia da cozinha. Você pode comer depois — não é proibição.'
        : passed < 420
          ? 'Ótimo, continue fora da cozinha. Ocupe as mãos: banho, louça, uma caminhada curta.'
          : 'Você está passando pelo pico. A vontade costuma cair bastante agora.';
    }
  }
  function pauseFinish(silent) {
    const expiredAgoMs = state.pause.endAt ? Date.now() - state.pause.endAt : 0;
    const stale = expiredAgoMs > 120000; // > 2 minutos atrás
    state.pause.endAt = null;
    state.pause.remaining = 0;
    save();
    clearInterval(pauseTimer);
    $('#pause-msg').textContent = '✅ 10 minutos concluídos! Se ainda sentir fome física real, faça uma refeição de verdade (proteína + fibra). Se for só vontade, escolha um Doce Inteligente.';
    renderPause();
    updateWakeLock();
    if (!silent && !stale) chime();
    if (!stale) toast('⏱ A pausa de 10 minutos terminou.');
  }
  function pauseTick() {
    if (state.pause.endAt && pauseRemaining() <= 0) { pauseFinish(false); return; }
    renderPause();
  }
  function pauseToggle() {
    unlockAudio();
    if (state.pause.endAt) {
      state.pause.remaining = Math.ceil(pauseRemaining());
      state.pause.endAt = null;
      clearInterval(pauseTimer);
    } else {
      const rem = state.pause.remaining > 0 ? state.pause.remaining : PAUSE_TOTAL;
      state.pause.endAt = Date.now() + rem * 1000;
      clearInterval(pauseTimer);
      pauseTimer = setInterval(pauseTick, 500);
    }
    save();
    renderPause();
    updateWakeLock();
  }
  function pauseReset() {
    clearInterval(pauseTimer);
    state.pause = { endAt: null, remaining: PAUSE_TOTAL };
    save();
    $('#pause-msg').textContent = 'Muitas vezes o pico da vontade cai bastante depois dos primeiros 7 a 10 minutos.';
    renderPause();
    updateWakeLock();
  }

  // --- 9.4 Protocolo da madrugada ---
  function renderMidnight() {
    $('#midnight-steps').innerHTML = D.MIDNIGHT_STEPS.map((s) => {
      const c = !!state.midnightChecks[s.id];
      return `<label class="check-row ${c ? 'checked' : ''}">
        <input type="checkbox" data-mid="${s.id}" ${c ? 'checked' : ''} />
        <span class="cr-text">
          <span class="cr-title">Passo ${s.num}: ${esc(s.title)}</span>
          <span class="cr-desc">${esc(s.desc)}</span>
        </span>
      </label>`;
    }).join('');
  }

  // --- 9.5 Episódio de exagero + registro de gatilhos ---
  let selectedTriggers = new Set();
  function openExagero() {
    selectedTriggers = new Set();
    openSheet({
      eyebrow: 'Zero culpa • Recomeço seguro',
      title: 'Tive um episódio de exagero — e agora?',
      tone: 'warm',
      html: `
        <p class="callout callout-warm">Respire fundo. Um episódio de exagero <strong>não estragou o seu processo</strong> nem define sua disciplina. O mais importante agora é <strong>não entrar no ciclo da culpa e da punição</strong>.</p>
        <div class="stack-sm">
          <p class="h4 brand-ink">Regras de ouro para as próximas horas:</p>
          <ul class="plain-list">
            <li>✕ <strong>NÃO pule o café da manhã</strong> nem a próxima refeição para "compensar".</li>
            <li>✕ <strong>NÃO faça jejum compensatório</strong> — isso causa fome rebote e dispara outro episódio à noite.</li>
            <li>✕ <strong>NÃO faça exercício punitivo</strong> para "pagar calorias".</li>
            <li>✓ <strong>Apenas beba água e retome normalmente</strong> a próxima refeição regular do cronograma (proteína + fibra).</li>
          </ul>
        </div>
        <div class="inset stack-sm">
          <p class="strong brand-ink">O que aconteceu ANTES do episódio? (opcional)</p>
          <p class="tiny muted">Anotar o gatilho ajuda a descobrir padrões sem se culpar.</p>
          <div class="chips" id="trigger-chips">
            ${D.TRIGGER_OPTIONS.map((t) => `<button type="button" class="chip" data-action="trigger-chip" data-val="${esc(t.value)}" aria-pressed="false">${esc(t.label)}</button>`).join('')}
          </div>
          <input id="trigger-note" class="input" type="text" maxlength="200" placeholder="Anotação curta (opcional)…" autocomplete="off" enterkeyhint="done" />
          <button type="button" class="btn btn-primary btn-block" data-action="save-trigger">Salvar registro e recomeçar sem culpa</button>
        </div>
        <p class="tiny muted">Se esses episódios estiverem acontecendo com frequência, converse com um médico ou psicólogo (inclusive gratuitamente pela UBS/SUS). Compulsão alimentar tem tratamento.</p>`,
    });
  }
  function saveTrigger() {
    const noteEl = $('#trigger-note');
    const note = noteEl ? noteEl.value.trim().slice(0, 200) : '';
    const tags = Array.from(selectedTriggers);
    if (tags.length || note) {
      state.triggers.unshift({ id: Date.now(), ts: Date.now(), date: '', tags: tags.length ? tags : ['Registro livre'], note });
      state.triggers = state.triggers.slice(0, 100);
      save();
      renderTriggers();
    }
    closeSheet();
    toast('Sem culpa! Siga normalmente na próxima refeição. 💛');
  }
  function triggerDateLabel(t) {
    if (t.ts) {
      const d = new Date(t.ts);
      return `${brDate(isoDate(d))} às ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    }
    return t.date || '';
  }
  function renderTriggers() {
    const card = $('#triggers-card');
    if (!state.triggers.length) { card.hidden = true; return; }
    card.hidden = false;

    // Padrões: gatilhos mais frequentes
    const counts = {};
    state.triggers.forEach((t) => t.tags.forEach((tag) => {
      if (tag !== 'Registro livre') counts[tag] = (counts[tag] || 0) + 1;
    }));
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const max = top.length ? top[0][1] : 1;
    $('#triggers-patterns').innerHTML = state.triggers.length >= 2 && top.length
      ? `<p class="tiny strong muted" style="margin-bottom:6px">Gatilhos mais frequentes:</p>
         ${top.map(([tag, n]) => `<div class="pattern-bar"><span>${esc(tag)}</span><b>${n}x</b><span class="pb-track"><span style="width:${Math.round((n / max) * 100)}%"></span></span></div>`).join('')}`
      : '';

    $('#triggers-list').innerHTML = state.triggers.slice(0, 10).map((t) => `
      <div class="trigger-item">
        <div class="ti-head"><span class="strong brand-ink">${esc(triggerDateLabel(t))}</span>
          <button type="button" class="link-btn no-print" data-action="del-trigger" data-id="${t.id}" style="min-height:28px;padding:2px 4px">Remover</button></div>
        <p class="strong">${esc(t.tags.join(' • '))}</p>
        ${t.note ? `<p class="small muted">${esc(t.note)}</p>` : ''}
      </div>`).join('');
  }

  /* =====================================================================
     10. ABA COMPRAS
     ===================================================================== */
  function visibleShopping() {
    const mode = state.budgetMode;
    return D.SHOPPING.map((g) => ({
      ...g,
      items: g.items.filter((it) => mode === 'folga' || it.mode !== 'folga'),
    }));
  }
  function renderShopping() {
    const mode = state.budgetMode;
    $$('[data-action="budget"]').forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on);
    });
    $('#budget-desc').innerHTML = mode === 'apertada'
      ? '<strong>Modo Semana Apertada ativo:</strong> prioriza ovos, sobrecoxa sem pele, arroz, feijão, flocão, aveia, banana e repolho — máxima saciedade com menor custo.'
      : '<strong>Modo Semana com Folga ativo:</strong> inclui equivalentes como peito de frango, carne moída, mandioca/batata, mamão e iogurte natural sem açúcar.';

    let total = 0;
    let checked = 0;
    $('#shopping').innerHTML = visibleShopping().map((g) => {
      const n = g.items.filter((it) => state.shoppingChecked[it.id]).length;
      total += g.items.length;
      checked += n;
      return `
        <div class="card stack-sm">
          <h3 class="shop-cat"><span>${g.icon}</span><span>${esc(g.cat)}</span><span class="count">${n}/${g.items.length}</span></h3>
          ${g.items.map((it) => {
            const c = !!state.shoppingChecked[it.id];
            const hl = mode === 'apertada' && it.mode === 'apertada'
              ? '<span class="hl hl-brand">Menor custo</span>'
              : mode === 'folga' && it.mode === 'folga' ? '<span class="hl hl-cool">Folga</span>' : '';
            return `<label class="check-row ${c ? 'checked' : ''}">
              <input type="checkbox" data-shop="${it.id}" ${c ? 'checked' : ''} />
              <span class="cr-text"><span class="cr-title">${esc(it.name)}${hl}</span><span class="cr-desc">${esc(it.note)}</span></span>
            </label>`;
          }).join('')}
        </div>`;
    }).join('');
    const pct = total ? Math.round((checked / total) * 100) : 0;
    $('#shop-progress-text').textContent = `${checked} de ${total} itens no carrinho`;
    $('#shop-progress-bar').style.width = `${pct}%`;
  }
  function renderSwaps() {
    $('#swaps').innerHTML = D.SWAPS.map(([from, to]) =>
      `<div class="swap"><b>${esc(from)}</b><i>→</i><span>${esc(to)}</span></div>`).join('');
  }
  async function shareList() {
    const groups = visibleShopping();
    const pending = groups.map((g) => ({ ...g, items: g.items.filter((it) => !state.shoppingChecked[it.id]) }))
      .filter((g) => g.items.length);
    const src = pending.length ? pending : groups;
    const text = `🛒 Lista de compras — ${state.budgetMode === 'apertada' ? 'Semana apertada' : 'Semana com folga'}\n\n` +
      src.map((g) => `${g.icon} ${g.cat}\n${g.items.map((it) => `☐ ${it.name}`).join('\n')}`).join('\n\n');

    if (navigator.share) {
      try { await navigator.share({ title: 'Lista de compras', text }); return; } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast('Lista copiada! Cole no WhatsApp ou nas Notas.');
    } catch (e) {
      openSheet({
        eyebrow: 'Compras', title: 'Lista de compras',
        html: `<p class="small muted">Toque e segure no texto para copiar.</p><textarea class="input" rows="14" readonly>${esc(text)}</textarea>`,
      });
    }
  }

  /* =====================================================================
     11. ABA PLANO 20 DIAS
     ===================================================================== */
  const planDay = () => daysBetween(state.startDate, state.day) + 1;
  const weekOf = (day) => (day <= 7 ? 1 : day <= 14 ? 2 : 3);

  function renderPlan() {
    const day = planDay();
    const ciDays = new Set(state.checkins.map((c) => daysBetween(state.startDate, c.date) + 1));
    let title;
    let sub;
    if (day < 1) {
      title = `Começa em ${1 - day} dia${1 - day > 1 ? 's' : ''}`;
      sub = `Início marcado para ${brDate(state.startDate)}.`;
    } else if (day > PLAN_DAYS) {
      title = 'Plano concluído 🎉';
      sub = `Hoje seria o dia ${day}. Revise seu histórico de hábitos e mantenha a constância no dia a dia.`;
    } else {
      const names = ['Regularidade e Saciedade', 'Controle Emocional e Madrugada', 'Revisão e Consolidação'];
      title = `Dia ${day} <span style="font-size:16px;opacity:.75">de ${PLAN_DAYS}</span>`;
      sub = `Semana ${weekOf(day)} — ${names[weekOf(day) - 1]} • faltam ${PLAN_DAYS - day} dia${PLAN_DAYS - day === 1 ? '' : 's'}`;
    }
    const pct = Math.min(100, Math.max(0, Math.round((Math.min(day, PLAN_DAYS) / PLAN_DAYS) * 100)));
    const cells = Array.from({ length: PLAN_DAYS }, (_, i) => {
      const n = i + 1;
      const cls = [n < day ? 'past' : '', n === day ? 'today' : '', ciDays.has(n) ? 'ci' : ''].join(' ');
      return `<i class="${cls}" title="Dia ${n}">${ciDays.has(n) ? '✓' : n}</i>`;
    }).join('');
    $('#plan-hero').innerHTML = `
      <span class="eyebrow eyebrow-glass">Plano 20 dias • início ${brDate(state.startDate)}</span>
      <div class="plan-day">${title}</div>
      <p class="small" style="opacity:.9">${esc(sub)}</p>
      <div class="progress progress-light"><span style="width:${pct}%"></span></div>
      <div class="plan-days" aria-label="Dias do plano (✓ = check-in feito)">${cells}</div>
      <p class="tiny" style="opacity:.75">✓ = check-in feito • ajuste a data de início em Ajustes</p>`;

    $$('.week').forEach((w) => w.classList.toggle('current', day >= 1 && day <= PLAN_DAYS && Number(w.dataset.week) === weekOf(day)));
    $('#appbar-sub').textContent = day >= 1 && day <= PLAN_DAYS
      ? `Dia ${day} de ${PLAN_DAYS} • Sem Peixe • Baixo Custo`
      : 'Plano 20 Dias • Sem Peixe • Baixo Custo';
  }

  // --- Check-in diário ---
  let ciDraft = null;
  let ciDirty = false;
  const todayCheckin = () => state.checkins.find((c) => c.date === state.day);
  function suggestedReg() {
    const n = PILLARS.filter((b) => state.completedBlocks[b.id]).length;
    return n > 0 ? n : 3;
  }
  function renderCheckinForm(reset) {
    if (reset || !ciDraft) {
      const ex = todayCheckin();
      ciDraft = ex
        ? { reg: ex.reg, sweet: ex.sweet, stress: ex.stress, midnight: ex.midnight, sleep: ex.sleep }
        : { reg: suggestedReg(), sweet: 'Média', stress: 'Médio', midnight: 'Dormiu bem', sleep: 'Regular' };
      ciDirty = false;
    }
    const ex = todayCheckin();
    $('#checkin-form').innerHTML = `
      <p class="tiny muted">${ex ? '✓ Você já fez o check-in de hoje — pode ajustar se quiser.' : `Check-in de hoje • ${esc(weekdayName(state.day))}, ${brDate(state.day)}`}</p>
      ${D.CHECKIN_FIELDS.map((f) => `
        <div>
          <span class="field-label">${esc(f.label)} ${f.hint ? `<span class="field-hint">(${esc(f.hint)})</span>` : ''}</span>
          <div class="${f.key === 'midnight' ? 'chips' : 'chips-fill'}" role="group" aria-label="${esc(f.label)}">
            ${f.options.map((o) => {
              const on = String(ciDraft[f.key]) === String(o.value);
              return `<button type="button" class="chip ${on ? 'active' : ''}" data-action="ci-set" data-key="${f.key}" data-val="${esc(o.value)}" aria-pressed="${on}">${esc(o.label)}</button>`;
            }).join('')}
          </div>
        </div>`).join('')}
      <button type="button" class="btn btn-primary btn-block" data-action="ci-save">${ex ? 'Atualizar check-in de hoje' : 'Salvar check-in de hoje'}</button>`;
  }
  function refreshCheckinSuggestion() {
    if (!todayCheckin() && !ciDirty) renderCheckinForm(true);
  }
  function saveCheckin() {
    const ex = todayCheckin();
    const entry = {
      id: ex ? ex.id : Date.now(),
      date: state.day,
      reg: Number(ciDraft.reg),
      sweet: ciDraft.sweet,
      stress: ciDraft.stress,
      midnight: ciDraft.midnight,
      sleep: ciDraft.sleep,
    };
    state.checkins = state.checkins.filter((c) => c.date !== entry.date);
    state.checkins.push(entry);
    state.checkins.sort((a, b) => (a.date < b.date ? 1 : -1));
    save();

    let msg = '<strong>Check-in salvo!</strong> Cada dia em que você observa seus hábitos já fortalece o controle — sem perfeccionismo.';
    if (entry.midnight === 'Perdeu controle' || entry.reg <= 2) {
      msg = '<strong>Check-in salvo sem culpa!</strong> Dias mais difíceis fazem parte do processo, especialmente com estresse alto. Amanhã não pule nenhuma refeição — foque no café com proteína e no lanche da tarde.';
    } else if (entry.reg >= 4) {
      msg = '<strong>Excelente constância hoje!</strong> Manter a regularidade alimentar é o que mais protege contra a fome rebote e a ansiedade noturna.';
    }
    const fb = $('#checkin-feedback');
    fb.innerHTML = msg;
    fb.hidden = false;
    renderCheckinForm(true);
    renderHistory();
    renderPlan();
    toast('Check-in diário registrado!');
  }
  function renderHistory() {
    const list = state.checkins;
    $('#checkin-count').textContent = list.filter((c) => {
      const n = daysBetween(state.startDate, c.date) + 1;
      return n >= 1 && n <= PLAN_DAYS;
    }).length;

    if (!list.length) {
      $('#checkin-stats').innerHTML = '';
      $('#checkin-history').innerHTML = '<p class="inset small muted center">Nenhum registro salvo ainda. Faça seu primeiro check-in acima!</p>';
      return;
    }
    const avg = list.reduce((s, c) => s + c.reg, 0) / list.length;
    const nightOk = list.filter((c) => c.midnight !== 'Perdeu controle').length;
    const sweetHigh = list.filter((c) => c.sweet === 'Alta').length;
    $('#checkin-stats').innerHTML = `
      <div class="stats">
        <div><b>${fmtNum(avg)}</b><small>Regularidade média</small></div>
        <div><b>${nightOk}/${list.length}</b><small>Madrugadas sob controle</small></div>
        <div><b>${sweetHigh}</b><small>Dias com doce "alta"</small></div>
      </div>`;
    $('#checkin-history').innerHTML = list.map((c) => {
      const n = daysBetween(state.startDate, c.date) + 1;
      const label = n >= 1 ? `Dia ${n} • ${brDate(c.date)}` : brDate(c.date);
      return `
        <div class="ci-item">
          <div class="ci-head"><b>${esc(label)}</b>
            <button type="button" class="link-btn no-print" data-action="del-ci" data-id="${c.id}" style="min-height:28px;padding:2px 4px">Remover</button></div>
          <div class="meta">
            <span class="m-kcal">Regularidade: ${c.reg}/5</span>
            <span class="m-cost">Doce: ${esc(c.sweet)}</span>
            <span class="m-prot">Estresse: ${esc(c.stress)}</span>
            <span>Madrugada: ${esc(c.midnight)}</span>
            <span>Sono: ${esc(c.sleep)}</span>
          </div>
        </div>`;
    }).join('');
  }

  /* =====================================================================
     12. AJUSTES, INSTALAÇÃO E BACKUP
     ===================================================================== */
  function openSettings() {
    const day = planDay();
    openSheet({
      eyebrow: 'Ajustes',
      title: 'Seu plano',
      html: `
        <div class="settings-group">
          <label class="field-label" for="set-wake">Horário em que você acorda</label>
          <input id="set-wake" class="input" type="time" value="${esc(state.wakeTime)}" data-input="wake" />
          <p class="tiny muted">Recalcula automaticamente todos os horários do cronograma.</p>
        </div>
        <div class="settings-group">
          <label class="field-label" for="set-start">Início do plano de 20 dias</label>
          <input id="set-start" class="input" type="date" value="${esc(state.startDate)}" data-input="start" />
          <p class="tiny muted">${day >= 1 && day <= PLAN_DAYS ? `Hoje é o dia ${day} de ${PLAN_DAYS}.` : 'Ajuste para o dia em que você começou.'}</p>
        </div>
        <div class="settings-group">
          <span class="field-label">Modo de orçamento</span>
          <div class="seg" role="group" aria-label="Modo de orçamento">
            <button type="button" data-action="budget" data-mode="apertada" class="${state.budgetMode === 'apertada' ? 'active' : ''}">Semana apertada</button>
            <button type="button" data-action="budget" data-mode="folga" class="${state.budgetMode === 'folga' ? 'active' : ''}">Semana c/ folga</button>
          </div>
        </div>
        <div class="callout callout-warm">
          <p class="strong warm-ink">🌿 Modelo educativo</p>
          <p class="small">Este aplicativo é um <strong>modelo de planejamento alimentar e controle de hábitos</strong> para 20 dias, com foco em saciedade, baixo custo e constância.</p>
        </div>
        <div class="settings-group">
          <span class="field-label">Backup dos seus dados</span>
          <p class="tiny muted">Seus dados ficam salvos localmente neste navegador/dispositivo. Faça um backup em JSON regularmente para não perder seu histórico.</p>
          <div class="grid-2">
            <button type="button" class="btn btn-soft" data-action="export">⬇️ Exportar</button>
            <button type="button" class="btn btn-soft" data-action="import">⬆️ Importar</button>
          </div>
        </div>
        <div class="settings-group">
          ${isStandalone() ? '' : '<button type="button" class="btn btn-cool btn-block" data-action="open-install">📲 Como instalar como app (PWA)</button>'}
          <button type="button" class="btn btn-primary btn-block" data-action="print">🖨️ Imprimir / Salvar em PDF</button>
          <button type="button" class="btn btn-soft btn-block" data-action="reset-day">↺ Reiniciar marcações de hoje</button>
          <button type="button" class="btn btn-danger btn-block" data-action="wipe">🗑️ Apagar todos os dados</button>
        </div>
        <p class="tiny muted"><strong>Aviso educativo:</strong> este aplicativo é um orientador alimentar baseado em evidências científicas (Ministério da Saúde, OMS e Tabela TACO/UNICAMP). Ele <strong>não emite diagnósticos</strong> e <strong>não substitui</strong> acompanhamento com médico, nutricionista ou psicólogo.</p>
        <p class="tiny muted center">Versão ${APP_VERSION}${isStandalone() ? ' • instalado' : ''}${storageOk ? '' : ' • ⚠️ armazenamento indisponível'}</p>`,
    });
  }

  function openInstall() {
    openSheet({
      eyebrow: 'PWA • Modo Offline',
      title: 'Instalar como aplicativo',
      html: `
        <p class="small">Instalado, o app abre em <strong>janela dedicada</strong>, com ícone próprio, e <strong>funciona sem internet</strong>.</p>
        <ol class="install-steps">
          <li><span><strong>No computador (Chrome ou Edge):</strong> clique no ícone de instalação na barra de endereços ou no menu do navegador em <em>Instalar Nutrição Inteligente</em>.</span></li>
          <li><span><strong>No Android (Chrome):</strong> abra o menu <strong>⋮</strong> e toque em <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.</span></li>
          <li><span><strong>No iOS (Safari):</strong> toque em <strong>Compartilhar</strong> <svg class="inline-share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/></svg> e escolha <strong>Adicionar à Tela de Início</strong>.</span></li>
        </ol>
        <div class="callout callout-note">💡 Os dados do app instalado ficam salvos localmente no dispositivo. Use <strong>Ajustes → Backup</strong> para exportar ou transferir seu histórico em JSON.</div>`,
    });
  }

  async function exportBackup() {
    const payload = { app: 'nutricao-inteligente', version: APP_VERSION, exportedAt: new Date().toISOString(), state };
    const json = JSON.stringify(payload, null, 2);
    const name = `nutricao-backup-${isoDate(new Date())}.json`;
    try {
      const file = new File([json], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Backup — Nutrição Inteligente' });
        toast('Backup pronto!');
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('Backup baixado!');
  }

  function importBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let data;
      try { data = JSON.parse(String(reader.result)); } catch (e) {
        toast('Arquivo inválido: não é um backup do app.');
        return;
      }
      const raw = data && data.state ? data.state : data;
      if (!raw || typeof raw !== 'object' || (!('checkins' in raw) && !('wakeTime' in raw))) {
        toast('Arquivo inválido: não é um backup do app.');
        return;
      }
      openConfirm('Restaurar backup?', 'Os dados atuais deste aparelho serão substituídos pelos do arquivo.', () => {
        state = normalize(raw);
        ciDraft = null;
        ensureDay();
        save();
        closeSheet();
        renderAll();
        toast('Backup restaurado!');
      }, 'Restaurar');
    };
    reader.readAsText(file);
  }

  function resetDay() {
    openConfirm(
      'Reiniciar marcações de hoje?',
      'Isso desmarca as refeições concluídas e os checklists de hoje, mantendo suas compras e o histórico dos 20 dias.',
      () => {
        state.completedBlocks = {};
        state.viradaChecks = {};
        state.midnightChecks = {};
        save();
        closeSheet();
        renderSchedule();
        renderMidnight();
        refreshCheckinSuggestion();
        toast('Novo dia pronto para começar!');
      },
      'Reiniciar'
    );
  }

  function wipeAll() {
    openConfirm('Apagar todos os dados?', 'Check-ins, gatilhos, compras e preferências serão apagados deste aparelho. Esta ação não pode ser desfeita.', () => {
      try { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem(LEGACY_KEY); } catch (e) { /* ignora */ }
      state = defaultState();
      ciDraft = null;
      save();
      closeSheet();
      breathReset();
      pauseReset();
      renderAll();
      toast('Dados apagados.');
    }, 'Apagar');
  }

  function setWake(value) {
    if (!/^\d{1,2}:\d{2}$/.test(value || '')) return;
    state.wakeTime = value;
    $$('[data-input="wake"]').forEach((el) => { if (el.value !== value) el.value = value; });
    save();
    renderSchedule();
    toast(`Horários recalculados a partir das ${value}`);
  }

  function setBudget(mode) {
    if (mode !== 'apertada' && mode !== 'folga') return;
    state.budgetMode = mode;
    save();
    renderShopping();
    $$('#sheet [data-action="budget"]').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    toast(mode === 'apertada' ? 'Modo Semana Apertada ativado' : 'Modo Semana com Folga ativado');
  }

  function renderInstallBanner() {
    $('#install-banner').hidden = !(isIOS && !isStandalone() && !state.installDismissed);
  }

  /* =====================================================================
     13. EVENTOS (delegação única)
     ===================================================================== */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    switch (a) {
      case 'tab': switchTab(el.dataset.tab); break;
      case 'goto': closeSheet(); gotoSOS(el.dataset.target); break;
      case 'open-settings': openSettings(); break;
      case 'open-install': openInstall(); break;
      case 'dismiss-install': state.installDismissed = true; save(); renderInstallBanner(); break;
      case 'close-sheet': closeSheet(); break;
      case 'confirm-cancel': closeConfirm(); break;
      case 'confirm-ok': { const fn = confirmAction; closeConfirm(); if (typeof fn === 'function') fn(); break; }

      // Cronograma
      case 'toggle-block': {
        const id = el.dataset.block;
        if (openBlocks.has(id)) openBlocks.delete(id); else openBlocks.add(id);
        const art = document.getElementById(`block-${id}`);
        if (art) {
          art.classList.toggle('open', openBlocks.has(id));
          el.setAttribute('aria-expanded', openBlocks.has(id));
        }
        break;
      }
      case 'done': toggleDone(el.dataset.block); break;
      case 'focus-block': focusBlock(el.dataset.block); break;
      case 'select-opt':
        state.selectedOptions[el.dataset.block] = el.dataset.opt;
        save();
        renderSchedule();
        if (el.dataset.close) { closeSheet(); toast('Opção escolhida para hoje'); }
        break;
      case 'recipe': openRecipe(D.RECIPES[el.dataset.recipe], el.dataset.block); break;
      case 'reset-day': resetDay(); break;

      // Doces
      case 'sweet-filter': state.sweetFilter = el.dataset.filter; save(); renderSweets(); break;
      case 'sweet': openRecipe(D.SWEETS.find((r) => r.id === el.dataset.id)); break;

      // SOS
      case 'hunger-ans':
        hunger.answers[hunger.step] = el.dataset.val;
        hunger.step += 1;
        renderHunger();
        break;
      case 'hunger-reset': hunger = { step: 0, answers: [] }; renderHunger(); break;
      case 'hunger-go': hungerGo(el.dataset.go); break;
      case 'breath-toggle': breathToggle(); break;
      case 'breath-reset': breathReset(); break;
      case 'pause-toggle': pauseToggle(); break;
      case 'pause-reset': pauseReset(); break;
      case 'open-exagero': openExagero(); break;
      case 'trigger-chip': {
        const v = el.dataset.val;
        if (selectedTriggers.has(v)) selectedTriggers.delete(v); else selectedTriggers.add(v);
        el.classList.toggle('active', selectedTriggers.has(v));
        el.setAttribute('aria-pressed', selectedTriggers.has(v));
        break;
      }
      case 'save-trigger': saveTrigger(); break;
      case 'del-trigger':
        state.triggers = state.triggers.filter((t) => String(t.id) !== el.dataset.id);
        save();
        renderTriggers();
        break;
      case 'clear-triggers':
        openConfirm('Limpar registros de gatilhos?', 'Deseja apagar todos os registros salvos desta lista?', () => {
          state.triggers = [];
          save();
          renderTriggers();
        }, 'Limpar');
        break;

      // Compras
      case 'budget': setBudget(el.dataset.mode); break;
      case 'share-list': shareList(); break;
      case 'clear-shopping':
        openConfirm('Limpar itens marcados?', 'Todos os itens do carrinho serão desmarcados para a próxima compra.', () => {
          state.shoppingChecked = {};
          save();
          renderShopping();
          toast('Lista de compras limpa!');
        }, 'Limpar');
        break;

      // Plano
      case 'ci-set': {
        const key = el.dataset.key;
        ciDraft[key] = key === 'reg' ? Number(el.dataset.val) : el.dataset.val;
        ciDirty = true;
        $$(`[data-action="ci-set"][data-key="${key}"]`).forEach((b) => {
          const on = b.dataset.val === el.dataset.val;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on);
        });
        break;
      }
      case 'ci-save': saveCheckin(); break;
      case 'del-ci':
        openConfirm('Remover este check-in?', 'O registro deste dia será apagado do histórico.', () => {
          state.checkins = state.checkins.filter((c) => String(c.id) !== el.dataset.id);
          save();
          renderHistory();
          renderPlan();
          renderCheckinForm(true);
        }, 'Remover');
        break;

      // Utilidades
      case 'print': closeSheet(); setTimeout(() => window.print(), 350); break;
      case 'export': exportBackup(); break;
      case 'import': $('#import-file').click(); break;
      case 'wipe': wipeAll(); break;
      default: break;
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-input="wake"]')) { setWake(t.value); return; }
    if (t.matches('[data-input="start"]')) {
      if (parseISO(t.value)) {
        state.startDate = t.value;
        save();
        renderPlan();
        renderHistory();
        toast(`Início do plano: ${brDate(t.value)}`);
      }
      return;
    }
    if (t.matches('[data-virada]')) {
      state.viradaChecks[t.dataset.virada] = t.checked;
      const all = D.VIRADA_ITEMS.every((it) => state.viradaChecks[it.key]);
      if (all && !state.completedBlocks.virada) {
        state.completedBlocks.virada = true;
        toast('✓ Virada de Chave concluída!');
      }
      save();
      renderSchedule();
      refreshCheckinSuggestion();
      return;
    }
    if (t.matches('[data-mid]')) {
      state.midnightChecks[t.dataset.mid] = t.checked;
      save();
      t.closest('.check-row').classList.toggle('checked', t.checked);
      return;
    }
    if (t.matches('[data-shop]')) {
      state.shoppingChecked[t.dataset.shop] = t.checked;
      save();
      renderShopping();
      return;
    }
    if (t.id === 'import-file') {
      importBackup(t.files && t.files[0]);
      t.value = '';
    }
  });

  // Enter no campo de anotação salva o registro
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if ($('#confirm').classList.contains('open')) closeConfirm();
      else closeSheet();
    }
    if (e.key === 'Enter' && e.target.id === 'trigger-note') {
      e.preventDefault();
      saveTrigger();
    }
  });

  // Ao voltar para o app: atualiza dia, horários e timers
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (ensureDay()) renderAll();
    else tickMinute();
    if (state.pause.endAt) pauseTick();
    if (breath.running) breathTick();
    updateWakeLock();
  });

  function tickMinute() {
    if (ensureDay()) { renderAll(); return; }
    const st = scheduleStatus();
    const nowId = st.type === 'now' ? st.block.id : null;
    if (nowId !== lastNowId) renderSchedule();
    else renderNow(st);
  }

  /* =====================================================================
     14. INICIALIZAÇÃO
     ===================================================================== */
  function renderAll() {
    $$('[data-input="wake"]').forEach((el) => { el.value = state.wakeTime; });
    renderInstallBanner();
    renderSchedule();
    renderSweets();
    renderHunger();
    renderBreath();
    renderPause();
    renderMidnight();
    renderTriggers();
    renderShopping();
    renderSwaps();
    renderPlan();
    renderCheckinForm(!ciDraft);
    renderHistory();
    switchTab(state.activeTab, { keepScroll: true });
  }

  function init() {
    ensureDay();
    // Abre automaticamente o bloco atual (ou o próximo)
    const st = scheduleStatus();
    if (st.type !== 'night') openBlocks.add(st.block.id);

    // Pausa que terminou enquanto o app estava fechado
    if (state.pause.endAt && pauseRemaining() <= 0) {
      renderAll();
      pauseFinish(true);
    } else {
      renderAll();
      if (state.pause.endAt) {
        pauseTimer = setInterval(pauseTick, 500);
        updateWakeLock();
      }
    }
    setInterval(tickMinute, 30000);
    window.scrollTo(0, 0);
  }

  init();

  /* Service worker: permite abrir o app sem internet e evita split-brain na atualização */
  function promptSwUpdate(worker) {
    const el = $('#toast');
    if (!el || !worker) return;
    clearTimeout(toastTimer);
    el.replaceChildren();
    el.classList.add('toast-action');

    const span = document.createElement('span');
    span.textContent = '✨ Nova versão disponível.';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-btn';
    btn.textContent = 'Atualizar';
    btn.addEventListener('click', () => {
      btn.disabled = true;
      btn.textContent = 'Atualizando…';
      worker.postMessage({ type: 'SKIP_WAITING' });
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'toast-close';
    closeBtn.setAttribute('aria-label', 'Fechar aviso de atualização');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', () => {
      el.hidden = true;
      el.classList.remove('toast-action');
    });

    el.append(span, btn, closeBtn);
    el.hidden = false;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';
  }

  if ('serviceWorker' in navigator &&
      (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      const hadController = !!navigator.serviceWorker.controller;
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || refreshing) return;
        refreshing = true;
        window.location.reload();
      });

      navigator.serviceWorker.register('sw.js').then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          promptSwUpdate(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              promptSwUpdate(reg.waiting || nw);
            }
          });
        });
      }).catch((err) => console.warn('Service worker não registrado:', err));
    });
  }
})();
