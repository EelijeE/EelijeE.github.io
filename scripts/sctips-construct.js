const HOUR_RATE = 1000;
const HOURS_PER_DAY = 4;
const BASE_HOURS = 8;

let currentHours = BASE_HOURS;
let currentPrice = BASE_HOURS * HOUR_RATE;
let currentDays = Math.ceil(BASE_HOURS / HOURS_PER_DAY);

let isMultiPage = false;
let currentCategory = 'landing';

const palettes = [
  { bg: '#FBEEC1', text: '#333333', primary: '#659DBD', card: '#DAAD86', border: 'rgba(0,0,0,0.1)' },
  { bg: '#CAFAFE', text: '#222222', primary: '#FC4445', card: '#97CAEF', border: 'rgba(0,0,0,0.1)' },
  { bg: '#1A1A1D', text: '#ffffff', primary: '#C3073F', card: '#4E4E50', border: 'rgba(255,255,255,0.1)' },
  { bg: '#0B0C10', text: '#ffffff', primary: '#66FCF1', card: '#1F2833', border: 'rgba(255,255,255,0.1)' },
  { bg: '#C1C8E4', text: '#111111', primary: '#5680E9', card: '#84CEEB', border: 'rgba(0,0,0,0.1)' },
  { bg: '#5A5560', text: '#ffffff', primary: '#FAED26', card: '#46344E', border: 'rgba(255,255,255,0.1)' },
];

const themeGrid = document.getElementById('theme-grid');
palettes.forEach((pal, index) => {
  const btn = document.createElement('div');
  btn.className = `theme-btn ${index === 5 ? 'active' : ''}`;
  btn.onclick = () => applyTheme(pal, btn);
  const c1 = document.createElement('div'); c1.style.background = pal.bg;
  const c2 = document.createElement('div'); c2.style.background = pal.primary;
  const c3 = document.createElement('div'); c3.style.background = pal.card;
  btn.appendChild(c1); btn.appendChild(c2); btn.appendChild(c3);
  themeGrid.appendChild(btn);
});

function applyTheme(pal, btn) {
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const root = document.documentElement;
  root.style.setProperty('--site-bg', pal.bg);
  root.style.setProperty('--site-text', pal.text);
  root.style.setProperty('--site-primary', pal.primary);
  root.style.setProperty('--site-card', pal.card);
  root.style.setProperty('--site-border', pal.border);
  document.getElementById('mock-header').style.backgroundColor = pal.bg;
}

function setStructure(type, btn) {
  if (btn.classList.contains('disabled')) return;
  document.querySelectorAll('.radio-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  isMultiPage = (type === 'multi');
  const pageStack = document.getElementById('page-stack');
  if (isMultiPage) pageStack.classList.add('active');
  else pageStack.classList.remove('active');
  recalculate();
}

function setCategory(type) {
  currentCategory = type;
  const cartIcon = document.getElementById('mock-cart');
  const radioMulti = document.getElementById('radio-multi');
  const radioSingle = document.getElementById('radio-single');

  if (type === 'ecommerce') cartIcon.classList.add('active');
  else cartIcon.classList.remove('active');

  if (type === 'landing') {
    radioMulti.classList.add('disabled');
    radioSingle.classList.add('active');
    radioMulti.classList.remove('active');
    isMultiPage = false;
    document.getElementById('page-stack').classList.remove('active');
  } else {
    radioMulti.classList.remove('disabled');
  }
  recalculate();
}

function toggleBlock(el) {
  el.classList.toggle('active');
  const blockName = el.getAttribute('data-block');
  const canvasBlock = document.getElementById(`canvas-${blockName}`);

  if (el.classList.contains('active')) { if (canvasBlock) canvasBlock.classList.add('active'); }
  else { if (canvasBlock) canvasBlock.classList.remove('active'); }

  updateNavigation();
  recalculate();
}

function updateNavigation() {
  const nav = document.getElementById('dynamic-nav');
  nav.innerHTML = '<span>Главная</span>';
  if (document.querySelector('[data-block="about"]').classList.contains('active')) nav.innerHTML += '<span>О нас</span>';
  if (document.querySelector('[data-block="services"]').classList.contains('active')) nav.innerHTML += '<span>Услуги</span>';
  if (currentCategory === 'ecommerce' || currentCategory === 'catalog') nav.innerHTML += '<span>Каталог</span>';
  const cartHtml = `<div class="mock-cart-icon ${currentCategory === 'ecommerce' ? 'active' : ''}" id="mock-cart">🛒 <span>0</span></div>`;
  nav.innerHTML += cartHtml;
}

function recalculate() {
  let hours = BASE_HOURS;

  // Блоки на главной
  document.querySelectorAll('.block-item.active').forEach(el => {
    hours += parseInt(el.getAttribute('data-hours')) || 0;
  });

  // Многостраничник: каждая активная страница из {about, services, form} = +4ч
  if (isMultiPage) {
    ['about', 'services', 'form'].forEach(name => {
      const block = document.querySelector(`.block-item[data-block="${name}"]`);
      if (block && block.classList.contains('active')) hours += 4;
    });
  }

  // Тип сайта
  const cat = document.getElementById('site-type').value;
  if (cat === 'corporate') hours += 16;
  else if (cat === 'catalog') hours += 32;
  else if (cat === 'ecommerce') hours += 48;
  else if (cat === 'service') hours += 24;

  // CMS
  const cms = document.getElementById('cms-type').value;
  if (cms === 'tilda') hours += 4;
  else if (cms === 'wp') hours += 8;
  else if (cms === 'bitrix') hours += 16;

  // Дизайн: +4ч за каждый активный блок
  const design = document.getElementById('design-type').value;
  const infoIcon = document.getElementById('info-icon-container');
  if (design === 'custom') {
    const activeBlocks = document.querySelectorAll('.block-item.active').length;
    hours += activeBlocks * 4;
    infoIcon.style.display = 'flex';
  } else {
    infoIcon.style.display = 'none';
  }

  currentHours = hours;
  currentPrice = hours * HOUR_RATE;
  currentDays = Math.ceil(hours / HOURS_PER_DAY);

  const priceText = currentPrice.toLocaleString('ru-RU') + ' ₽';
  const daysText = 'от ' + currentDays + ' дн.';

  document.getElementById('total-price').textContent = priceText;
  document.getElementById('total-days').textContent = daysText;
  document.getElementById('modal-total-price').textContent = priceText;
  document.getElementById('modal-total-days').textContent = daysText;
}

function openMobilePreview() {
  const canvas = document.getElementById('canvas-area');
  canvas.classList.add('modal-mode');
  document.body.classList.add('modal-open');
}

function closeMobilePreview() {
  const canvas = document.getElementById('canvas-area');
  canvas.classList.remove('modal-mode');
  document.body.classList.remove('modal-open');
}

function sendToTelegram() {
  const blocksNames = document.querySelectorAll('.block-item.active .block-info strong');
  let blocksText = [];
  blocksNames.forEach(el => blocksText.push(el.textContent));

  const structure = isMultiPage ? 'Многостраничник' : 'Одностраничник';
  const category = document.getElementById('site-type').options[document.getElementById('site-type').selectedIndex].text;
  const cms = document.getElementById('cms-type').options[document.getElementById('cms-type').selectedIndex].text;
  const design = document.getElementById('design-type').options[document.getElementById('design-type').selectedIndex].text;

  const text = `Привет! Собрал проект в конструкторе.

Тип: ${structure} (${category})
Технологии: ${cms}
Дизайн: ${design}
Блоки: ${blocksText.join(', ')}

Примерная стоимость: ${currentPrice.toLocaleString('ru-RU')} ₽.
Срок: от ${currentDays} дн.`;

  window.open(`https://t.me/EelijeE_web_dev?text=${encodeURIComponent(text)}`, '_blank');
}

window.onload = () => {
  applyTheme(palettes[5], document.querySelectorAll('.theme-btn')[5]);
  setCategory('landing');
  recalculate();
};