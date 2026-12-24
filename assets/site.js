(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---------- Cabecera y menú ----------
  const header = $('[data-header]');
  const menuBtn = $('[data-menu]');
  const nav = $('[data-nav]');
  if (menuBtn && nav) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      header.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? menuBtn.dataset.closeLabel : menuBtn.dataset.openLabel);
    };
    menuBtn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); menuBtn.focus(); } });
  }

  // ---------- Aparecer al bajar ----------
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => {
    es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  $$('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  // ---------- Campo de destellos en la portada (reacciona al dedo o al ratón) ----------
  const canvas = $('[data-campo]');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, pts = [], mx = -999, my = -999, tx = -999, ty = -999, visible = true, t0 = performance.now();
    const hero = canvas.parentElement;
    const size = () => {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = w < 640 ? 34 : 42;
      pts = [];
      for (let y = gap / 2; y < h; y += gap) for (let x = gap / 2; x < w; x += gap) pts.push({ x, y, s: Math.random() * Math.PI * 2 });
    };
    const star = (x, y, r) => {
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
    };
    const draw = (now) => {
      if (!visible) return;
      const t = (now - t0) / 1000;
      mx += (tx - mx) * 0.12; my += (ty - my) * 0.12;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        const dx = p.x - mx, dy = p.y - my, d = Math.sqrt(dx * dx + dy * dy);
        const near = Math.max(0, 1 - d / 200);
        const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + p.s);
        const a = 0.08 + tw * 0.06 + near * 0.75;
        if (near > 0.02) {
          ctx.fillStyle = `rgba(43, 111, 255, ${Math.min(a * 1.1, .95)})`;
          star(p.x + dx * near * -0.08, p.y + dy * near * -0.08, 1.4 + near * 5.5);
        } else {
          ctx.fillStyle = `rgba(15, 30, 58, ${a * .9})`;
          ctx.fillRect(p.x - .8, p.y - .8, 1.6, 1.6);
        }
      }
      requestAnimationFrame(draw);
    };
    const mover = (e) => { const r = canvas.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; };
    hero.addEventListener('pointermove', mover, { passive: true });
    hero.addEventListener('pointerdown', mover, { passive: true });
    hero.addEventListener('pointerleave', () => { tx = -999; ty = -999; });
    // Sin ratón: el brillo recorre la portada solo
    let auto = true;
    hero.addEventListener('pointermove', () => { auto = false; }, { once: true, passive: true });
    setInterval(() => { if (auto && visible && !document.hidden) { const tt = performance.now() / 1000; tx = w * (0.5 + 0.38 * Math.sin(tt * 0.45)); ty = h * (0.45 + 0.3 * Math.sin(tt * 0.7)); } }, 60);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { const was = visible; visible = es[0].isIntersecting; if (visible && !was) requestAnimationFrame(draw); }).observe(hero);
    }
    size(); requestAnimationFrame(draw);
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
  }

  // ---------- Demo de la portada ----------
  const demo = $('[data-demo]');
  if (demo) {
    const N = {
      restaurante: {
        marca: 'La Terraza', boton: 'Reservar', titular: 'Cena con vistas al mar', sub: 'Abierto hoy hasta las 23:00',
        bg: '#f4efe6', ink: '#1d1a17', acc: '#9a1b1e', img: 'linear-gradient(160deg, #d79a5c, #5a2c1a)',
        panelTitulo: 'Hoy en La Terraza', kpi0: 'reservas hoy', kpi1: 'mensajes respondidos solos', k: [23, 61],
        chat: [['in', '¿Tienen mesa para 4 a las 9?'], ['out', '¡Sí! Te guardo la mesa de la terraza a las 21:00. ¿A nombre de quién?'], ['in', 'De Laura 🙂'], ['ok', 'Reserva confirmada · 21:00 · 4 personas']],
        feed: [['Reserva de Laura · 4 pax', '21:00'], ['Pedido para llevar #118', '20:42'], ['Reseña de 5 estrellas', '20:15']]
      },
      tienda: {
        marca: 'Mercado Sol', boton: 'Pedir', titular: 'Tu compra, lista en 30 min', sub: 'Recoge en tienda o a domicilio',
        bg: '#eef6f1', ink: '#10261b', acc: '#13834f', img: 'linear-gradient(160deg, #7fd3a2, #1d5b3c)',
        panelTitulo: 'Hoy en Mercado Sol', kpi0: 'pedidos online', kpi1: 'productos actualizados solos', k: [47, 312],
        chat: [['in', '¿Tienen leche en polvo?'], ['out', 'Sí, quedan 12. ¿Te la apartamos con el resto del pedido?'], ['in', 'Sí, y 2 paquetes de café'], ['ok', 'Pedido #204 listo para recoger']],
        feed: [['Pedido #204 · 3 productos', '18:20'], ['Stock bajo: café molido', '18:05'], ['Factura enviada por correo', '17:58']]
      },
      clinica: {
        marca: 'Clínica Vida', boton: 'Pedir cita', titular: 'Tu cita, sin llamar', sub: 'Odontología y medicina general',
        bg: '#eef4fb', ink: '#0f1e33', acc: '#1f6fd6', img: 'linear-gradient(160deg, #8fc1f0, #1f4f8f)',
        panelTitulo: 'Hoy en Clínica Vida', kpi0: 'citas agendadas', kpi1: 'recordatorios enviados', k: [18, 54],
        chat: [['in', 'Quiero una limpieza dental esta semana'], ['out', 'Tengo jueves 10:30 o viernes 16:00. ¿Cuál prefieres?'], ['in', 'Jueves 10:30'], ['ok', 'Cita confirmada · jueves 10:30']],
        feed: [['Cita de Marcos · limpieza', 'Jue 10:30'], ['Recordatorio enviado a 9 pacientes', '09:00'], ['Hueco libre cubierto', '08:47']]
      },
      belleza: {
        marca: 'Studio Nara', boton: 'Reservar', titular: 'Uñas, cejas y pestañas', sub: 'Reserva en 20 segundos',
        bg: '#f8eef1', ink: '#2a141b', acc: '#b8476a', img: 'linear-gradient(160deg, #f0a9bd, #7b2c47)',
        panelTitulo: 'Hoy en Studio Nara', kpi0: 'turnos reservados', kpi1: 'clientas que repiten', k: [31, 74],
        chat: [['in', '¿Hay hueco para manicura mañana?'], ['out', 'Mañana a las 15:00 con Ana. ¿Te lo reservo?'], ['in', '¡Perfecto!'], ['ok', 'Turno reservado · mañana 15:00']],
        feed: [['Manicura · Sofía', 'Mañana 15:00'], ['Recordatorio de cita enviado', '12:30'], ['Pago con tarjeta recibido', '12:12']]
      }
    };
    const site = $('[data-site]', demo), chat = $('[data-chat]', demo), feed = $('[data-feed]', demo);
    const screen = $('.phone-screen', demo);
    const spark = $('[data-spark]', demo), area = $('[data-spark-area]', demo);
    const tabs = $$('[data-negocio]', demo);
    let timers = [], actual = 'restaurante', ciclo = null, tocado = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, reduce ? 0 : ms));
    const contar = (el, to) => {
      if (reduce) { el.textContent = to; return; }
      const from = 0, t0 = performance.now(), dur = 1400;
      const step = (now) => { const p = Math.min((now - t0) / dur, 1); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const linea = () => {
      const n = 12, ys = []; let v = 30 + Math.random() * 10;
      for (let i = 0; i < n; i++) { v += (Math.random() - .35) * 9; v = Math.max(8, Math.min(50, v)); ys.push(56 - v); }
      const d = ys.map((y, i) => `${i ? 'L' : 'M'}${(i / (n - 1)) * 200} ${y.toFixed(1)}`).join(' ');
      spark.setAttribute('d', d); area.setAttribute('d', `${d} L200 56 L0 56 Z`);
      if (!reduce) { const len = spark.getTotalLength(); spark.style.transition = 'none'; spark.style.strokeDasharray = len; spark.style.strokeDashoffset = len; spark.getBoundingClientRect(); spark.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.16,1,.3,1)'; spark.style.strokeDashoffset = 0; }
    };
    const pintar = (key) => {
      const d = N[key];
      timers.forEach(clearTimeout); timers = [];
      actual = key;
      tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.negocio === key)));
      screen.style.setProperty('--sc-bg', d.bg); screen.style.setProperty('--sc-ink', d.ink); screen.style.setProperty('--sc-acc', d.acc); screen.style.setProperty('--sc-img', d.img);
      $$('[data-d]', demo).forEach((el) => { el.textContent = d[el.dataset.d]; });
      site.classList.remove('cambiando'); void site.offsetWidth; site.classList.add('cambiando');
      $$('[data-kpi]', demo).forEach((el, i) => { el.textContent = '0'; });
      chat.innerHTML = ''; feed.innerHTML = '';
      linea();
      let t = 500;
      d.chat.forEach(([tipo, texto], i) => {
        if (tipo === 'out') { later(() => { const e = document.createElement('div'); e.className = 'escribiendo'; e.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(e); }, t); t += 900; }
        later(() => { const typing = $('.escribiendo', chat); if (typing) typing.remove(); const m = document.createElement('div'); m.className = `msg msg-${tipo}`; m.textContent = texto; chat.appendChild(m); while (chat.children.length > 4) chat.firstChild.remove(); }, t);
        t += tipo === 'ok' ? 600 : 1100;
      });
      later(() => { $$('[data-kpi]', demo).forEach((el, i) => contar(el, d.k[i])); }, 900);
      d.feed.forEach(([txt, hora], i) => later(() => { const li = document.createElement('li'); li.textContent = txt; const s = document.createElement('span'); s.textContent = hora; li.appendChild(s); feed.appendChild(li); }, 1200 + i * 700));
    };
    tabs.forEach((b) => b.addEventListener('click', () => { tocado = true; clearInterval(ciclo); pintar(b.dataset.negocio); }));
    // Teclado: flechas entre pestañas
    $('.demo-tabs', demo).addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const i = tabs.findIndex((b) => b.dataset.negocio === actual);
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); n.click();
    });
    pintar('restaurante');
    // Rotación automática hasta que la persona toque una pestaña
    if (!reduce) ciclo = setInterval(() => { if (tocado || document.hidden) return; const i = tabs.findIndex((b) => b.dataset.negocio === actual); pintar(tabs[(i + 1) % tabs.length].dataset.negocio); }, 9000);
  }

  // ---------- Tarjetas que se inclinan con el ratón ----------
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    $$('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', `${(x - .5) * 7}deg`); card.style.setProperty('--rx', `${(.5 - y) * 7}deg`);
        card.style.setProperty('--mx', `${x * 100}%`); card.style.setProperty('--my', `${y * 100}%`);
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    });
  }

  // ---------- Calculadora de horas ----------
  const calc = {};
  const inputs = $$('[data-calc]');
  const horasEl = $('[data-horas]'), equiv = $('[data-equiv]'), arco = $('[data-arco]');
  let mostrado = 0;
  const animarNum = (to) => {
    const from = mostrado; mostrado = to;
    if (reduce) { horasEl.textContent = to; return; }
    const t0 = performance.now();
    const step = (now) => { const p = Math.min((now - t0) / 600, 1); horasEl.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const calcular = () => {
    inputs.forEach((i) => {
      calc[i.dataset.calc] = Number(i.value);
      $(`[data-out="${i.dataset.calc}"]`).textContent = i.value;
      i.style.setProperty('--p', `${((i.value - i.min) / (i.max - i.min)) * 100}%`);
    });
    const total = (calc.msg * calc.min * calc.dias) / 60;
    const ahorro = Math.round(total * 0.7);
    animarNum(ahorro);
    const jornadas = ahorro / 8;
    equiv.textContent = ahorro < 8
      ? 'Poco a poco suma: es tiempo que vuelve a tus clientes cada semana.'
      : `Son unas ${jornadas < 1.5 ? 'una jornada completa' : Math.round(jornadas) + ' jornadas completas'} de trabajo al mes que puedes dedicar a tus clientes.`;
    const frac = Math.min(ahorro / 160, 1);
    arco.style.strokeDashoffset = String(540.35 * (1 - Math.max(frac, .03)));
    const f = $('[data-calc-field]'); if (f) f.value = `${calc.msg} mensajes/día × ${calc.min} min × ${calc.dias} días → ~${ahorro} h/mes ahorradas`;
  };
  if (inputs.length) {
    inputs.forEach((i) => i.addEventListener('input', calcular));
    calcular();
    const cta = $('[data-calc-cta]');
    if (cta) cta.addEventListener('click', () => { const r = $('input[name="need"][value="Automatizar procesos"]'); if (r) r.checked = true; });
  }

  // ---------- Línea del proceso y fotos de proyectos al hacer scroll ----------
  const pasos = $('[data-pasos]'), lineaP = $('[data-linea]');
  const pasosLi = pasos ? $$('.paso', pasos) : [];
  const medias = $$('.proyecto-media');
  let pend = false;
  const onScroll = () => {
    pend = false;
    header.classList.toggle('scrolled', window.scrollY > 8);
    const vh = window.innerHeight;
    if (pasos) {
      const r = pasos.getBoundingClientRect();
      const p = Math.min(Math.max((vh * 0.75 - r.top) / (r.height + vh * 0.2), 0), 1);
      pasos.style.setProperty('--prog', p.toFixed(3));
      pasosLi.forEach((li, i) => li.classList.toggle('on', p >= (i / pasosLi.length) + 0.02 || p > .98));
    }
    if (!reduce) medias.forEach((m) => {
      const r = m.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      m.style.setProperty('--py', `${(c * 24).toFixed(1)}px`);
    });
  };
  window.addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ---------- Diagnóstico ----------
  const quiz = $('[data-quiz]');
  const quizField = $('[data-quiz-field]');
  if (quiz) {
    const data = JSON.parse($('[data-quiz-data]', quiz).textContent);
    const q = (s) => $(s, quiz);
    const bar = q('[data-quiz-bar]'), stepEl = q('[data-quiz-step]'), qEl = q('[data-quiz-q]'), legend = q('[data-quiz-legend]'), options = q('[data-quiz-options]'), result = q('[data-quiz-result]'), back = q('[data-quiz-back]'), restart = q('[data-quiz-restart]');
    const total = data.questions.length;
    let answers = [];
    const arrow = '<svg class="icon icon-sm" aria-hidden="true"><use href="#flecha"/></svg>';
    const recommend = (a) => {
      const score = { web: 0, auto: 0, app: 0 };
      if (a[1] === 0) score.web += 3; if (a[1] === 1) score.web += 2;
      if (a[2] === 0) score.auto += 2; if (a[2] === 1) score.app += 2; if (a[2] === 2) score.auto += 2; if (a[2] === 3) score.app += 2;
      if (a[3] === 0) score.web += 2; if (a[3] === 1) score.auto += 2; if (a[3] === 2) score.app += 2;
      if (a[0] === 1) score.auto += 1; if (a[0] === 2) score.app += 1;
      return Object.keys(score).sort((x, y) => score[y] - score[x])[0];
    };
    const needFor = { web: 'Una web o landing page', auto: 'Automatizar procesos', app: 'Una aplicación a medida' };
    const render = (focus) => {
      const i = answers.length;
      bar.style.width = `${(i / total) * 100}%`;
      back.hidden = i === 0 || i === total;
      restart.hidden = i !== total;
      if (i < total) {
        const item = data.questions[i];
        result.hidden = true; qEl.hidden = false;
        stepEl.textContent = `${data.step} ${i + 1} ${data.of} ${total}`;
        legend.textContent = item.q;
        options.innerHTML = '';
        item.a.forEach((label, idx) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'quiz-option';
          b.innerHTML = `<span></span>${arrow}`; b.firstChild.textContent = label;
          b.addEventListener('click', () => { answers.push(idx); render(true); });
          options.appendChild(b);
        });
        if (focus) options.firstChild.focus({ preventScroll: true });
      } else {
        const key = recommend(answers), r = data.results[key];
        qEl.hidden = true; stepEl.textContent = ''; result.hidden = false;
        q('[data-quiz-rt]').textContent = r.t; q('[data-quiz-rd]').textContent = r.d;
        if (quizField) quizField.value = data.questions.map((qq, n) => `${qq.q} ${qq.a[answers[n]]}`).join(' | ') + ` => ${r.t}`;
        const radio = $(`input[name="need"][value="${needFor[key]}"]`); if (radio) radio.checked = true;
        if (focus) result.focus({ preventScroll: true });
      }
    };
    back.addEventListener('click', () => { answers.pop(); render(true); });
    restart.addEventListener('click', () => { answers = []; if (quizField) quizField.value = ''; render(true); });
    render(false);
  }

  // ---------- Formulario de contacto ----------
  const form = $('[data-contact]');
  if (form) {
    const cfg = JSON.parse($('[data-contact-data]', form).textContent);
    const status = $('[data-form-status]', form);
    const L = cfg.labels;
    const setStatus = (msg, error) => { status.textContent = msg; status.classList.toggle('error', Boolean(error)); };
    const validate = () => {
      let first = null;
      ['name', 'message'].forEach((n) => { const el = form[n]; const ok = el.value.trim() !== ''; el.setAttribute('aria-invalid', String(!ok)); if (!ok && !first) first = el; });
      const email = form.email;
      if (email.value.trim() && !email.checkValidity()) { email.setAttribute('aria-invalid', 'true'); if (!first) first = email; }
      const privacy = form.privacy;
      privacy.closest('.check').classList.toggle('invalid', !privacy.checked);
      if (!privacy.checked && !first) first = privacy;
      return first;
    };
    const compose = () => {
      const v = (n) => (form[n] && form[n].value ? form[n].value.trim() : '');
      const lines = [cfg.greeting, ''];
      lines.push(`${L.name}: ${v('name')}`);
      if (v('business')) lines.push(`${L.business}: ${v('business')}`);
      lines.push(`${L.need}: ${v('need')}`);
      if (v('email')) lines.push(`${L.email}: ${v('email')}`);
      if (v('country')) lines.push(`${L.country}: ${v('country')}`);
      lines.push('', `${L.message}:`, v('message'));
      if (v('quiz')) lines.push('', `${L.quiz}: ${v('quiz')}`);
      if (v('calc')) lines.push(`${L.calc}: ${v('calc')}`);
      return lines.join('\n');
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.website.value) return;
      const invalid = validate();
      if (invalid) { setStatus(cfg.status.invalid, true); invalid.focus(); return; }
      const channel = (e.submitter && e.submitter.value) || 'email';
      const text = compose();
      if (channel === 'whatsapp' && cfg.whatsapp) {
        setStatus(cfg.status.whatsapp);
        const url = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}`;
        const w = window.open(url, '_blank');
        if (w) w.opener = null; else window.location.href = url;
      } else {
        setStatus(cfg.status.email);
        window.location.href = `mailto:${cfg.email}?subject=${encodeURIComponent(cfg.subject)}&body=${encodeURIComponent(text)}`;
      }
    });
    form.addEventListener('input', (e) => {
      if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false');
      if (e.target.name === 'privacy') e.target.closest('.check').classList.remove('invalid');
    });
  }
})();
