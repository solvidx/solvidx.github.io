(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const EN = doc.lang === 'en';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Entrada de la portada: un solo momento orquestado
  const arrancar = () => requestAnimationFrame(() => doc.classList.add('cargado'));
  if (document.readyState === 'complete') arrancar(); else window.addEventListener('load', arrancar);
  setTimeout(arrancar, 1200);

  // Cabecera y menú
  const header = $('[data-header]'), nav = $('[data-nav]'), menu = $('[data-menu]');
  const cerrar = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', menu.dataset.openLabel); };
  menu.addEventListener('click', () => {
    const abierto = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(abierto));
    menu.setAttribute('aria-label', abierto ? menu.dataset.closeLabel : menu.dataset.openLabel);
  });
  $$('a', nav).forEach((a) => a.addEventListener('click', cerrar));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });

  // Aparecer al bajar
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  // Marquesina: duplicar contenido para que el bucle sea continuo
  const mq = $('[data-marquee]');
  if (mq) mq.innerHTML += mq.innerHTML;

  // Brillo de la portada que sigue al dedo o al ratón
  const hero = $('[data-hero]');
  if (hero && !reduce) {
    const panel = $('.hero-panel', hero);
    let tx = 72, ty = 38, cx = 72, cy = 38, vivo = false;
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      panel.style.setProperty('--gx', cx.toFixed(2) + '%');
      panel.style.setProperty('--gy', cy.toFixed(2) + '%');
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) requestAnimationFrame(loop); else vivo = false;
    };
    panel.addEventListener('pointermove', (e) => {
      const r = panel.getBoundingClientRect();
      tx = 45 + ((e.clientX - r.left) / r.width) * 45;
      ty = 20 + ((e.clientY - r.top) / r.height) * 40;
      if (!vivo) { vivo = true; requestAnimationFrame(loop); }
    });
  }

  // Botones que preseleccionan lo que necesitas en el formulario
  $$('[data-need]').forEach((a) => a.addEventListener('click', () => {
    const r = $(`input[name="need"][value="${a.dataset.need}"]`); if (r) r.checked = true;
  }));

  // Calculadora
  const inputs = $$('[data-calc]');
  const horasEl = $('[data-horas]'), equiv = $('[data-equiv]');
  let mostrado = 0;
  const animarNum = (to) => {
    const from = mostrado; mostrado = to;
    if (reduce) { horasEl.textContent = to; return; }
    const t0 = performance.now();
    const step = (now) => { const p = Math.min((now - t0) / 600, 1); horasEl.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const calc = {};
  const calcular = () => {
    inputs.forEach((i) => {
      calc[i.dataset.calc] = Number(i.value);
      $(`[data-out="${i.dataset.calc}"]`).textContent = i.value;
      i.style.setProperty('--p', `${((i.value - i.min) / (i.max - i.min)) * 100}%`);
    });
    const ahorro = Math.round(((calc.msg * calc.min * calc.dias) / 60) * 0.7);
    animarNum(ahorro);
    const jornadas = ahorro / 8, n = Math.round(jornadas);
    equiv.textContent = EN
      ? (ahorro < 8 ? 'It adds up: time that goes back to your customers every week.'
        : `That's ${jornadas < 1.5 ? 'a full working day' : 'about ' + n + ' full working days'} a month you can give back to your customers.`)
      : (ahorro < 8 ? 'Poco a poco suma: es tiempo que vuelve a tus clientes cada semana.'
        : `Son ${jornadas < 1.5 ? 'una jornada completa' : 'unas ' + n + ' jornadas completas'} de trabajo al mes que puedes dedicar a tus clientes.`);
    const f = $('[data-calc-field]'); if (f) f.value = EN
      ? `${calc.msg} messages/day × ${calc.min} min × ${calc.dias} days → ~${ahorro} h/month saved`
      : `${calc.msg} mensajes/día × ${calc.min} min × ${calc.dias} días → ~${ahorro} h/mes ahorradas`;
  };
  if (inputs.length) { inputs.forEach((i) => i.addEventListener('input', calcular)); calcular(); }

  // Proyectos: desplazamiento horizontal fijado en pantallas grandes
  const pin = $('[data-pin]'), pista = $('[data-pista]'), barra = $('[data-pin-bar]');
  const grande = window.matchMedia('(min-width: 1000px)');
  let recorrido = 0;
  const medir = () => {
    if (!pin) return;
    const activo = grande.matches && !reduce;
    pin.classList.toggle('fijado', activo);
    if (!activo) { pista.style.removeProperty('--tx'); pin.style.removeProperty('--alto'); return; }
    recorrido = Math.max(0, pista.scrollWidth - window.innerWidth + 40);
    pin.style.setProperty('--alto', `${window.innerHeight + recorrido}px`);
  };
  const pistaMovil = () => {
    if (!barra || pin.classList.contains('fijado')) return;
    const max = pista.scrollWidth - pista.clientWidth;
    barra.parentElement.style.setProperty('--p', max > 0 ? (pista.scrollLeft / max).toFixed(3) : 0);
  };
  if (pista) pista.addEventListener('scroll', pistaMovil, { passive: true });

  // Scroll: cabecera, proyectos, proceso, parallax
  const pasos = $('[data-pasos]'), pasosLi = pasos ? $$('.paso', pasos) : [];
  const par = $$('[data-par]');
  const wa = $('.wa-float');
  let pend = false;
  const onScroll = () => {
    pend = false;
    const y = window.scrollY, vh = window.innerHeight;
    header.classList.toggle('scrolled', y > 8);
    if (wa) wa.classList.toggle('oculto', y < vh * 0.5);
    if (pin && pin.classList.contains('fijado')) {
      const r = pin.getBoundingClientRect();
      const p = Math.min(Math.max(-r.top / Math.max(recorrido, 1), 0), 1);
      pista.style.setProperty('--tx', `${(-p * recorrido).toFixed(1)}px`);
      barra.parentElement.style.setProperty('--p', p.toFixed(3));
    }
    if (pasos) {
      const r = pasos.getBoundingClientRect();
      const p = Math.min(Math.max((vh * 0.8 - r.top) / (r.height + vh * 0.1), 0), 1);
      pasosLi.forEach((li, i) => li.classList.toggle('on', p >= i / pasosLi.length + 0.05));
    }
    if (!reduce) par.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      el.style.setProperty('--py', `${(c * Number(el.dataset.par)).toFixed(1)}px`);
    });
  };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(onScroll); } };
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', () => { medir(); pedir(); });
  window.addEventListener('load', () => { medir(); pedir(); });
  medir(); onScroll();

  // Formulario de contacto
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
      if (v('calc')) lines.push('', `${L.calc}: ${v('calc')}`);
      return lines.join('\n');
    };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (form.website.value) return;
      const invalid = validate();
      if (invalid) { setStatus(cfg.status.invalid, true); invalid.focus(); return; }
      const channel = (e.submitter && e.submitter.value) || 'whatsapp';
      const text = compose();
      if (channel === 'whatsapp') {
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
