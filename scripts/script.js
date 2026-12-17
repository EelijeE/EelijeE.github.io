"use strict";

// ============ Анимация печати в Hero ============
const codeContent = document.getElementById('typewriter-target');
const codeToType = `
<span class="code-line"><span class="code-title">FULLSTACK-РАЗРАБОТЧИК</span></span>
<span class="code-line"><span class="code-keyword">&lt;div&gt;</span> <span class="code-string">'Создаю сайты, которые решают задачи бизнеса'</span></span>
<span class="code-line indent-1"><span class="code-var">name</span>: <span class="code-string">'Илья Бабабеков'</span></span>
<span class="code-line indent-2"><span class="code-tag">stack</span>: <span class="code-string">'Верстка с нуля, доработка и ускорение сайтов,</span></span>
<span class="code-line indent-3"><span class="code-string"><span class="code-bl">WordPress</span> и <span class="code-red">1С-Битрикс</span>.'</span></span>
<span class="code-line"><span class="code-keyword">&lt;/div&gt;</span></span><span class="cursor"></span>
`;

function typeWriterHTML(element, html, speed = 5) {
  let i = 0;
  let isTag = false;
  let currentHTML = "";

  function type() {
    if (i >= html.length) return;

    const char = html.charAt(i);
    if (char === '<') isTag = true;
    if (char === '>') isTag = false;

    currentHTML += char;

    if (!isTag) {
      element.innerHTML = currentHTML;
      // Мёртвый код: курсор уже присутствует в конце шаблона codeToType,
      // поэтому отдельное добавление во время печати не требуется.
      // const cursor = document.querySelector('.cursor');
      // if (cursor) element.appendChild(cursor);
      i++;
      setTimeout(type, speed + Math.random() * 10);
    } else {
      i++;
      type();
    }
  }

  element.innerHTML = "";
  type();
}

if (codeContent) {
  window.addEventListener('load', () => {
    setTimeout(() => typeWriterHTML(codeContent, codeToType, 5), 500);
  });
}

// ============ Эффект "Жидкой капли" ============
// (без изменений — работает как надо)
const navLinks = document.querySelectorAll('.nav-links a');
const path = document.getElementById('bubble-path');
const header = document.querySelector('.glass-header');

function updatePath(activeLink) {
  if (!activeLink) return;

  const headerRect = header.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();

  const cx = linkRect.left - headerRect.left + linkRect.width / 2;
  const w = headerRect.width;
  const h = headerRect.height;
  const r = h / 2;

  const isMobile = window.innerWidth <= 768;

  if (!isMobile) {
    // ДЕСКТОП (КАПЛЯ ВНИЗ)
    const dipDepth = -40;
    const dipWidth = 45;

    const d = `
      M ${r} 0 
      L ${w - r} 0 
      A ${r} ${r} 0 0 1 ${w} ${r} 
      L ${w} ${h - r} 
      A ${r} ${r} 0 0 1 ${w - r} ${h} 
      L ${cx + dipWidth} ${h} 
      C ${cx + dipWidth - 15} ${h}, ${cx + 30} ${h + dipDepth}, ${cx} ${h + dipDepth} 
      C ${cx - 30} ${h + dipDepth}, ${cx - dipWidth + 15} ${h}, ${cx - dipWidth} ${h} 
      L ${r} ${h} 
      A ${r} ${r} 0 0 1 0 ${h - r} 
      L 0 ${r} 
      A ${r} ${r} 0 0 1 ${r} 0 
      Z
    `;
    path.setAttribute('d', d);
  } else {
    // МОБИЛКА (КАПЛЯ ВВЕРХ)
    const dipDepth = 50;
    const dipWidth = 40;

    const d = `
      M ${r} 0
      L ${cx - dipWidth} 0
      C ${cx - dipWidth + 15} 0, ${cx - 40} ${dipDepth}, ${cx} ${dipDepth}
      C ${cx + 40} ${dipDepth}, ${cx + dipWidth - 15} 0, ${cx + dipWidth} 0
      L ${w - r} 0
      A ${r} ${r} 0 0 1 ${w} ${r}
      L ${w} ${h - r}
      A ${r} ${r} 0 0 1 ${w - r} ${h}
      L ${r} ${h}
      A ${r} ${r} 0 0 1 0 ${h - r}
      L 0 ${r}
      A ${r} ${r} 0 0 1 ${r} 0
      Z
    `;
    path.setAttribute('d', d);
  }
}

// ============ SCROLL SPY (Авто-переключение иконок) ============
const sections = document.querySelectorAll('section[id]');
let isClickScrolling = false;
let scrollTimeout; // было window.scrollTimeout — глобальная переменная, вынес в локальную

const observerOptions = {
  root: null,
  rootMargin: '-40% 0px -55% 0px',
  threshold: 0
};

const spyObserver = new IntersectionObserver((entries) => {
  if (isClickScrolling) return;

  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const activeId = entry.target.id;
      const activeLink = document.querySelector(`.nav-links a[data-section="${activeId}"]`);

      if (activeLink && !activeLink.classList.contains('active')) {
        document.querySelector('.nav-links a.active')?.classList.remove('active');
        activeLink.classList.add('active');
        updatePath(activeLink);
      }
    }
  });
}, observerOptions);

sections.forEach(section => spyObserver.observe(section));

// Клик по ссылке
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    isClickScrolling = true;
    document.querySelector('.nav-links a.active')?.classList.remove('active');
    link.classList.add('active');
    updatePath(link);

    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
      isClickScrolling = false;
    }, 800);
  });
});

// Инициализация и ресайз
window.addEventListener('load', () => updatePath(document.querySelector('.nav-links a.active')));
window.addEventListener('resize', () => updatePath(document.querySelector('.nav-links a.active')));

// ============ Модалка ============
const modal = document.getElementById('contactModal');
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const floatingContact = document.getElementById('floatingContact');

function openModal() {
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

openModalBtn.addEventListener('click', openModal);
floatingContact.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);

window.addEventListener('scroll', () => {
  if (window.scrollY > 300) {
    floatingContact.classList.add('visible');
  } else {
    floatingContact.classList.remove('visible');
  }
});

// ============ Reveal-анимации ============
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
revealElements.forEach(el => revealObserver.observe(el));

// ============ Форма (webhook/CORS — позже) ============
const WEBHOOK_URL = 'ВСТАВЬТЕ_ВАШ_WEBHOOK_URL'; // TODO: заменить на реальный endpoint (настроим отдельно)
const form = document.getElementById('contact-form');
const status = document.getElementById('form-status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  status.textContent = 'Отправка...';
  status.style.color = 'var(--text-muted)';

  // form.elements — надёжный доступ к полям.
  // form.name конфликтует со встроенным HTMLFormElement.name.
  const data = {
    name: form.elements.name.value,
    contact: form.elements.contact.value,
    message: form.elements.message.value
  };

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (response.ok) {
      status.textContent = 'Спасибо! Я свяжусь с вами.';
      status.style.color = 'var(--accent-green)';
      form.reset();
      setTimeout(closeModal, 2000);
    } else {
      status.textContent = 'Ошибка. Попробуйте позже.';
      status.style.color = 'var(--accent-red)';
    }
  } catch (error) {
    status.textContent = 'Ошибка сети. Попробуйте позже.';
    status.style.color = 'var(--accent-red)';
  }
});

// ============ Фон Hero (FinisherHeader) ============
// if (typeof FinisherHeader !== 'undefined') {
//   new FinisherHeader({
//     "className": "finisher-header",
//     "count": 64,
//     "size": {
//       "min": 4,
//       "max": 329,
//       "pulse": 0.2
//     },
//     "speed": {
//       "x": {
//         "min": 0,
//         "max": 0.6
//       },
//       "y": {
//         "min": 0,
//         "max": 0.6
//       }
//     },
//     "colors": {
//       "background": "#080b11",
//       "particles": [
//         "#000fff",
//         "#5ddaf7",
//         "#fad1ae"
//       ]
//     },
//     "blending": "screen",
//     "opacity": {
//       "center": 0.15,
//       "edge": 0
//     },
//     "skew": 0,
//     "shapes": [
//       "c"
//     ]
//   });
// } else {
//   console.warn('FinisherHeader не загружен — анимированный фон hero отключён.');
// }