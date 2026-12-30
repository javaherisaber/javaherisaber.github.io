(() => {
  'use strict';

  const EMAIL = 'contact@buildtoapp.com';

  /* Mobile menu */
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  if (menuBtn && nav) {
    const setMenu = (open) => {
      nav.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
    };
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* Hero: drag from drawing to finished app */
  const stage = document.querySelector('.stage');
  const range = document.querySelector('.stage-range');
  if (stage && range) {
    const show = (value) => {
      stage.classList.remove('is-intro');
      stage.style.setProperty('--split', `${value}%`);
      range.value = value;
      range.setAttribute('aria-valuetext', `${value}% drawing, ${100 - value}% finished app`);
    };
    range.addEventListener('pointerdown', () => stage.classList.add('is-dragging'));
    ['pointerup', 'pointercancel', 'blur'].forEach((type) =>
      range.addEventListener(type, () => stage.classList.remove('is-dragging')));
    range.addEventListener('input', () => show(Number(range.value)));
    document.querySelectorAll('[data-show]').forEach((btn) =>
      btn.addEventListener('click', () => show(Number(btn.dataset.show))));
  }

  /* "Start from..." links choose the matching answer in the brief */
  document.querySelectorAll('[data-start]').forEach((link) =>
    link.addEventListener('click', () => {
      const option = document.querySelector(`input[name="start"][value="${link.dataset.start}"]`);
      if (option) option.checked = true;
    }));

  /* Project brief */
  const form = document.getElementById('brief');
  if (!form) return;

  form.noValidate = true;
  const summary = form.querySelector('.error-summary');
  const summaryList = summary.querySelector('ul');
  const done = form.querySelector('.brief-done');
  const mailLink = form.querySelector('[data-mail]');
  const copyBtn = form.querySelector('[data-copy]');
  const copyStatus = form.querySelector('[data-copy-status]');

  const checks = {
    name: (v) => (v ? '' : 'Enter your name'),
    email: (v) => {
      if (!v) return 'Enter your email address';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email address like name@example.com';
    },
    message: (v) => (v ? '' : 'Tell us what the app should do'),
  };

  const validate = (id) => {
    const input = form.elements[id];
    const error = document.getElementById(`${id}-error`);
    const message = checks[id](input.value.trim());
    error.textContent = message;
    error.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
    return message;
  };

  Object.keys(checks).forEach((id) => {
    const input = form.elements[id];
    input.addEventListener('blur', () => { if (input.value.trim()) validate(id); });
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true' && !checks[id](input.value.trim())) {
        validate(id);
        const item = summaryList.querySelector(`[href="#${id}"]`);
        if (item) item.closest('li').remove();
        if (!summaryList.children.length) summary.hidden = true;
      }
    });
  });

  const briefText = () => {
    const data = new FormData(form);
    const platforms = data.getAll('platform');
    return [
      `Name: ${data.get('name').trim()}`,
      `Email: ${data.get('email').trim()}`,
      `Starting from: ${data.get('start') || 'Not chosen'}`,
      `Platforms: ${platforms.length ? platforms.join(', ') : 'Not chosen'}`,
      '',
      data.get('message').trim(),
    ].join('\r\n');
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    done.hidden = true;
    summaryList.replaceChildren();
    const failed = Object.keys(checks).filter((id) => validate(id));

    if (failed.length) {
      failed.forEach((id) => {
        const link = document.createElement('a');
        link.href = `#${id}`;
        link.textContent = document.getElementById(`${id}-error`).textContent;
        link.addEventListener('click', (ev) => { ev.preventDefault(); form.elements[id].focus(); });
        const li = document.createElement('li');
        li.append(link);
        summaryList.append(li);
      });
      summary.hidden = false;
      summary.focus();
      return;
    }

    summary.hidden = true;
    copyStatus.textContent = '';
    done.hidden = false;
    const subject = `App project: ${form.elements.name.value.trim()}`;
    mailLink.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(briefText())}`;
    mailLink.click();
  });

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(briefText());
      copyStatus.textContent = `Copied. Paste it into an email to ${EMAIL}.`;
    } catch {
      copyStatus.textContent = `Your browser blocked copying. Please email ${EMAIL} directly.`;
    }
  });
})();
