(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');

  // ---------- Header shadow on scroll ----------
  const header = document.querySelector('[data-header]');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- Mobile menu ----------
  const menuBtn = document.querySelector('[data-menu]');
  const nav = document.querySelector('[data-nav]');
  if (menuBtn && nav) {
    const setOpen = (open) => {
      nav.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? menuBtn.dataset.closeLabel : menuBtn.dataset.openLabel);
      menuBtn.querySelector('[data-menu-open]').hidden = open;
      menuBtn.querySelector('[data-menu-close]').hidden = !open;
    };
    menuBtn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); menuBtn.focus(); } });
  }

  // ---------- Reveal on scroll ----------
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  // ---------- Portfolio pairs: the selected card comes forward ----------
  document.querySelectorAll('[data-pair]').forEach((pair) => {
    const cards = [...pair.querySelectorAll('[data-pcard]')];
    const select = (card) => {
      cards.forEach((c) => {
        const on = c === card;
        c.classList.toggle('is-active', on);
        c.querySelector('.pcard-hit').setAttribute('aria-pressed', String(on));
      });
      pair.classList.toggle('second-active', cards.indexOf(card) === 1);
    };
    cards.forEach((card) => {
      card.querySelector('.pcard-hit').addEventListener('click', () => select(card));
      card.addEventListener('mouseenter', () => { if (window.matchMedia('(hover: hover)').matches) select(card); });
    });
  });

  // ---------- Quiz ----------
  const quiz = document.querySelector('[data-quiz]');
  const quizField = document.querySelector('[data-quiz-field]');
  if (quiz) {
    const data = JSON.parse(quiz.querySelector('[data-quiz-data]').textContent);
    const $ = (s) => quiz.querySelector(s);
    const bar = $('[data-quiz-bar]');
    const stepEl = $('[data-quiz-step]');
    const qEl = $('[data-quiz-q]');
    const legend = $('[data-quiz-legend]');
    const options = $('[data-quiz-options]');
    const result = $('[data-quiz-result]');
    const back = $('[data-quiz-back]');
    const restart = $('[data-quiz-restart]');
    const total = data.questions.length;
    let answers = [];

    const arrow = '<svg class="icon icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

    // Decide recommendation from answers [business, web, timeSink, goal]
    const recommend = (a) => {
      const score = { web: 0, auto: 0, app: 0 };
      if (a[1] === 0) score.web += 3;
      if (a[1] === 1) score.web += 2;
      if (a[2] === 0) score.auto += 2;
      if (a[2] === 1) score.app += 2;
      if (a[2] === 2) score.auto += 2;
      if (a[2] === 3) score.app += 2;
      if (a[3] === 0) score.web += 2;
      if (a[3] === 1) score.auto += 2;
      if (a[3] === 2) score.app += 2;
      if (a[0] === 1) score.auto += 1;
      if (a[0] === 2) score.app += 1;
      return Object.keys(score).sort((x, y) => score[y] - score[x])[0];
    };

    const render = (focus) => {
      const i = answers.length;
      bar.style.width = `${(i / total) * 100}%`;
      back.hidden = i === 0 || i === total;
      restart.hidden = i !== total;
      if (i < total) {
        const q = data.questions[i];
        result.hidden = true;
        qEl.hidden = false;
        stepEl.textContent = `${data.step} ${i + 1} ${data.of} ${total}`;
        legend.textContent = q.q;
        options.innerHTML = '';
        q.a.forEach((label, idx) => {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'quiz-option';
          b.innerHTML = `<span></span>${arrow}`;
          b.firstChild.textContent = label;
          b.addEventListener('click', () => { answers.push(idx); render(true); });
          options.appendChild(b);
        });
        if (focus) options.firstChild.focus();
      } else {
        const key = recommend(answers);
        const r = data.results[key];
        qEl.hidden = true;
        stepEl.textContent = '';
        result.hidden = false;
        $('[data-quiz-rt]').textContent = r.t;
        $('[data-quiz-rd]').textContent = r.d;
        if (quizField) {
          quizField.value = data.questions.map((q, n) => `${q.q} ${q.a[answers[n]]}`).join(' | ') + ` => ${r.t}`;
        }
        if (focus) result.focus();
      }
    };

    back.addEventListener('click', () => { answers.pop(); render(true); });
    restart.addEventListener('click', () => { answers = []; if (quizField) quizField.value = ''; render(true); });
    render(false);
  }

  // ---------- Contact form: send the proposal via WhatsApp, Instagram or email ----------
  const form = document.querySelector('[data-contact]');
  if (form) {
    const cfg = JSON.parse(form.querySelector('[data-contact-data]').textContent);
    const status = form.querySelector('[data-form-status]');
    const L = cfg.labels;

    const setStatus = (msg, error) => {
      status.textContent = msg;
      status.classList.toggle('error', Boolean(error));
    };

    const validate = () => {
      let first = null;
      ['name', 'message'].forEach((n) => {
        const el = form[n];
        const ok = el.value.trim() !== '';
        el.setAttribute('aria-invalid', String(!ok));
        if (!ok && !first) first = el;
      });
      const email = form.email;
      if (email.value.trim() && !email.checkValidity()) {
        email.setAttribute('aria-invalid', 'true');
        if (!first) first = email;
      }
      const privacy = form.privacy;
      privacy.closest('.check').classList.toggle('invalid', !privacy.checked);
      if (!privacy.checked && !first) first = privacy;
      return first;
    };

    const compose = () => {
      const v = (n) => form[n].value.trim();
      const lines = [cfg.greeting, ''];
      lines.push(`${L.name}: ${v('name')}`);
      if (v('business')) lines.push(`${L.business}: ${v('business')}`);
      lines.push(`${L.need}: ${v('need')}`);
      if (v('email')) lines.push(`${L.email}: ${v('email')}`);
      if (v('country')) lines.push(`${L.country}: ${v('country')}`);
      lines.push('', `${L.message}:`, v('message'));
      if (v('quiz')) lines.push('', `${L.quiz}: ${v('quiz')}`);
      return lines.join('\n');
    };

    const copy = async (text) => {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        return false;
      }
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.website.value) return; // honeypot
      const invalid = validate();
      if (invalid) {
        setStatus(cfg.status.invalid, true);
        invalid.focus();
        return;
      }
      const channel = (e.submitter && e.submitter.value) || 'email';
      const text = compose();

      if (channel === 'whatsapp' && cfg.whatsapp) {
        setStatus(cfg.status.whatsapp);
        window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      } else if (channel === 'instagram' && cfg.instagram) {
        const copied = await copy(text);
        setStatus(copied ? cfg.status.instagram : cfg.status.instagramNoCopy);
        window.open(`https://ig.me/m/${cfg.instagram}`, '_blank', 'noopener');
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
