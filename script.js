// ============================================
// SETUP
// ============================================
const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============================================
// THEME TOGGLE (dark / light, remembered per visitor)
// ============================================
const themeToggle = document.getElementById('theme-toggle');

function setTheme(theme) {
  root.setAttribute('data-theme', theme);
  try { localStorage.setItem('theme', theme); } catch (e) { /* storage unavailable */ }
  themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  if (window.siteScene) window.siteScene.night(theme === 'dark');
}

themeToggle.addEventListener('click', () => {
  setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

themeToggle.setAttribute('aria-label', root.getAttribute('data-theme') === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');

// ============================================
// NAVIGATION: background on scroll, mobile menu, active link
// ============================================
const nav = document.querySelector('.nav');
const navLinks = document.getElementById('nav-links');
const menuToggle = document.getElementById('menu-toggle');

const storage = document.getElementById('storage');
const updateNav = () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
  // dark bar only while underground, light again over the silver sections
  const y = window.scrollY, end = storage.offsetTop + storage.offsetHeight - 64;
  nav.classList.toggle('under', y > storage.offsetTop * 0.9 && y < end);
};
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

menuToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  });
});

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.querySelectorAll('a').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('main section[id]').forEach(s => sectionObserver.observe(s));

// ============================================
// HERO ROLE ROTATION
// ============================================
const roleWord = document.getElementById('role-word');
const roles = [
  'Mechanical Engineering for Mining & Energy',
  'Robotics & Autonomous Mobile Plant',
  'PLC Control & Autonomous Fault Diagnosis',
  'Reliability & Condition Monitoring',
  'Electro-Hydraulics & Rotating Equipment',
  'Subsurface Oil & Gas Infrastructure',
  'Offshore Structural Integrity & Fatigue'
];
let roleIndex = 0;

if (!reduceMotion) {
  setInterval(() => {
    roleWord.classList.add('out');
    setTimeout(() => {
      roleIndex = (roleIndex + 1) % roles.length;
      roleWord.textContent = roles[roleIndex];
      roleWord.classList.remove('out');
    }, 450);
  }, 2800);
}

// ============================================
// SCROLL REVEAL
// ============================================
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ============================================
// STAT COUNTER ANIMATION
// ============================================
function animateCounter(el) {
  const targetStr = el.getAttribute('data-target');
  const isFloat = targetStr.includes('.');
  const target = parseFloat(targetStr);
  if (reduceMotion) { el.textContent = targetStr; return; }
  const start = performance.now();
  const duration = 1600;

  const tick = now => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const v = target * eased;
    el.textContent = p < 1 ? (isFloat ? v.toFixed(1) : Math.floor(v)) : targetStr;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach(s => statsObserver.observe(s));

// ============================================
// CONTACT FORM
// There is no backend on a static site, so hand the message to the
// visitor's own email app, pre-filled and addressed to the contact email.
// ============================================
const contactForm = document.querySelector('.contact-form');

if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();

    const [nameInput, emailInput, subjectInput] = contactForm.querySelectorAll('input');
    const messageInput = contactForm.querySelector('textarea');
    const contactLink = document.querySelector('.contact-row a[href^="mailto:"]');
    const toAddress = contactLink ? contactLink.getAttribute('href').replace('mailto:', '') : '';

    const body = `${messageInput.value}\n\n${nameInput.value} (${emailInput.value})`;
    window.location.href = `mailto:${toAddress}?subject=${encodeURIComponent(subjectInput.value)}&body=${encodeURIComponent(body)}`;

    // The form is left filled in, in case the visitor has no email app set up.
    const label = contactForm.querySelector('.btn span');
    const originalText = label.textContent;
    label.textContent = 'Opening your email app...';
    setTimeout(() => { label.textContent = originalText; }, 4000);
  });
}
