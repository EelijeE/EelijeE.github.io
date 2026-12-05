let basePrice = 8000;
let baseDays = 1;
let currentPrice = basePrice;
let currentDays = baseDays;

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
  
  if (el.classList.contains('active')) { if(canvasBlock) canvasBlock.classList.add('active'); } 
  else { if(canvasBlock) canvasBlock.classList.remove('active'); }
  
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
  let price = basePrice;
  let days = baseDays;
  let activeBlocksCount = 0;
  
  document.querySelectorAll('.block-item.active').forEach(el => {
    price += parseInt(el.getAttribute('data-price')) || 0;
    days += parseFloat(el.getAttribute('data-days')) || 0;
    if(el.getAttribute('data-block') !== 'form') activeBlocksCount++;
  });
  activeBlocksCount += 1; 

  if (isMultiPage) { price += 3000; days += 1; }

  const catSelect = document.getElementById('site-type');
  if (catSelect.value === 'ecommerce') { price += 4000; days += 1.5; }
  if (catSelect.value === 'catalog') { price += 3000; days += 1; }
  if (catSelect.value === 'service') { price += 8000; days += 3; }
  if (catSelect.value === 'corporate') { price += 2000; days += 0.5; }

  const cmsSelect = document.getElementById('cms-type');
  if (cmsSelect.value === 'wp') { price += 3000; days += 1; }
  if (cmsSelect.value === 'bitrix') { price += 5000; days += 2; }
  if (cmsSelect.value === 'tilda') { price += 1000; days += 0.5; }

  const designSelect = document.getElementById('design-type');
  const infoIcon = document.getElementById('info-icon-container');
  
  if (designSelect.value === 'custom') { 
    price += (activeBlocksCount * 1200); 
    days += (activeBlocksCount * 0.2);
    infoIcon.style.display = 'flex';
  } else {
    infoIcon.style.display = 'none';
  }

  currentPrice = price;
  currentDays = days;

  const priceText = currentPrice.toLocaleString('ru-RU') + ' ₽';
  const daysText = currentDays % 1 === 0 ? currentDays + ' дн.' : currentDays.toFixed(1) + ' дн.';

  document.getElementById('total-price').textContent = priceText;
  document.getElementById('total-days').textContent = daysText;
  document.getElementById('modal-total-price').textContent = priceText;
  document.getElementById('modal-total-days').textContent = daysText;
}

function openMobilePreview() {
  const canvas = document.getElementById('canvas-area');
  canvas.classList.add('modal-mode');
  document.body.classList.add('modal-open'); // <--- ВОТ ОНА
}

function closeMobilePreview() {
  const canvas = document.getElementById('canvas-area');
  canvas.classList.remove('modal-mode');
  document.body.classList.remove('modal-open'); // <--- И ВОТ ОНА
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

Примерная стоимость: ${currentPrice} ₽.
Срок: ${currentDays} дн.`;

  window.open(`https://t.me/EelijeE_web_dev?text=${encodeURIComponent(text)}`, '_blank');
}

window.onload = () => {
  applyTheme(palettes[5], document.querySelectorAll('.theme-btn')[5]);
  setCategory('landing');
  recalculate(); 
};