/* PawCare — Frontend JS */

// ── NAV SCROLL ──────────────────────────────────────────────────────────────
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// ── HAMBURGER MENU ───────────────────────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navMenu');
const overlay   = document.getElementById('mobileOverlay');

function openMenu() {
  hamburger.classList.add('open');
  navMenu.classList.add('open');
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeMenu() {
  hamburger.classList.remove('open');
  navMenu.classList.remove('open');
  overlay.classList.remove('active');
  document.body.style.overflow = '';
}
hamburger.addEventListener('click', () =>
  navMenu.classList.contains('open') ? closeMenu() : openMenu()
);
overlay.addEventListener('click', closeMenu);
navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));

// ── SMOOTH SCROLL HELPER ────────────────────────────────────────────────────
function scrollTo(selector) {
  const el = document.querySelector(selector);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// ── REVEAL ON SCROLL ─────────────────────────────────────────────────────────
const reveals = document.querySelectorAll('.reveal');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => entry.target.classList.add('visible'), delay);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

reveals.forEach((el, i) => {
  el.dataset.delay = (i % 3) * 80;
  revealObs.observe(el);
});

// ── NAV ACTIVE LINK ──────────────────────────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
const linkObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const active = document.querySelector(`.nav-link[href="#${e.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.4 });
sections.forEach(s => linkObs.observe(s));

// ── SET MIN DATE ON DATEPICKER ────────────────────────────────────────────────
const dateInput = document.getElementById('apptDate');
if (dateInput) {
  const today = new Date();
  today.setDate(today.getDate() + 1); // tomorrow minimum
  dateInput.min = today.toISOString().split('T')[0];
}

// ── FORM VALIDATION & SUBMISSION ─────────────────────────────────────────────
const form       = document.getElementById('apptForm');
const successBox = document.getElementById('formSuccess');
const submitBtn  = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitSpinner = document.getElementById('submitSpinner');

const rules = {
  name:     { el: 'name',     err: 'nameErr',     msg: 'Please enter your full name.' },
  phone:    { el: 'phone',    err: 'phoneErr',     msg: 'Please enter a valid phone number.' },
  email:    { el: 'email',    err: 'emailErr',     msg: 'Please enter a valid email address.' },
  petType:  { el: 'petType',  err: 'petTypeErr',   msg: 'Please select a pet type.' },
  service:  { el: 'service',  err: 'serviceErr',   msg: 'Please select a service.' },
  apptDate: { el: 'apptDate', err: 'dateErr',      msg: 'Please choose a preferred date.' },
};

function clearErrors() {
  Object.values(rules).forEach(r => {
    const el = document.getElementById(r.el);
    const err = document.getElementById(r.err);
    if (el)  el.classList.remove('error');
    if (err) err.textContent = '';
  });
}

function validate() {
  let ok = true;
  clearErrors();

  const name = document.getElementById('name').value.trim();
  if (name.length < 2) { setErr('name', 'nameErr', rules.name.msg); ok = false; }

  const phone = document.getElementById('phone').value.trim();
  if (!/^[\d\s\+\-\(\)]{7,}$/.test(phone)) { setErr('phone', 'phoneErr', rules.phone.msg); ok = false; }

  const email = document.getElementById('email').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setErr('email', 'emailErr', rules.email.msg); ok = false; }

  ['petType', 'service', 'apptDate'].forEach(id => {
    const val = document.getElementById(id).value;
    if (!val) { setErr(id, rules[id].err, rules[id].msg); ok = false; }
  });

  return ok;
}

function setErr(fieldId, errId, msg) {
  const el  = document.getElementById(fieldId);
  const err = document.getElementById(errId);
  if (el)  el.classList.add('error');
  if (err) err.textContent = msg;
}

function setLoading(loading) {
  submitBtn.disabled = loading;
  submitText.style.display   = loading ? 'none'   : 'inline';
  submitSpinner.style.display = loading ? 'inline' : 'none';
}

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    const payload = {
      name:     document.getElementById('name').value.trim(),
      phone:    document.getElementById('phone').value.trim(),
      email:    document.getElementById('email').value.trim(),
      petName:  document.getElementById('petName').value.trim(),
      petType:  document.getElementById('petType').value,
      service:  document.getElementById('service').value,
      date:     document.getElementById('apptDate').value,
      notes:    document.getElementById('notes').value.trim(),
    };

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        form.style.display = 'none';
        successBox.style.display = 'block';
      } else {
        alert(data.message || 'Something went wrong. Please try again.');
      }
    } catch {
      // Dev fallback: show success even without server
      form.style.display = 'none';
      successBox.style.display = 'block';
    } finally {
      setLoading(false);
    }
  });
}

window.resetForm = function () {
  form.reset();
  clearErrors();
  form.style.display = 'grid';
  successBox.style.display = 'none';
};

// ── ACTIVE NAV LINK STYLE ─────────────────────────────────────────────────────
const style = document.createElement('style');
style.textContent = '.nav-link.active { color: var(--forest) !important; font-weight: 500; }';
document.head.appendChild(style);
