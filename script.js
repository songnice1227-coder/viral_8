const sliderTrack    = document.getElementById('sliderTrack');
const sliderWrapper  = document.getElementById('sliderWrapper');
const sliderDots     = document.getElementById('sliderDots');
const addSlideBtn    = document.getElementById('addSlideBtn');
const heartsContainer = document.getElementById('heartsContainer');
const handImg        = document.getElementById('handImg');

const HEARTS   = ['❤️', '🩷', '💕', '💖', '💗', '💓', '💝', '💞'];
const SLIDE_W  = 290;

let slides     = [];
let currentIdx = 0;
let isHolding  = false;
let heartTimer = null;

// 스와이프 상태
let touchX     = 0;
let justSwiped = false;

// ── 슬라이드 생성 ──────────────────────────────

function createSlide() {
  const slideEl = document.createElement('div');
  slideEl.className = 'slide';

  const area = document.createElement('div');
  area.className = 'photo-area';

  const img = document.createElement('img');
  img.alt = '아이돌 사진';

  const ph = document.createElement('div');
  ph.className = 'upload-placeholder';
  ph.innerHTML = '<span class="plus-icon">+</span><p>사진을 눌러 추가하세요</p>';

  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.style.display = 'none';

  area.append(img, ph, input);
  slideEl.appendChild(area);
  sliderTrack.appendChild(slideEl);

  const data = { imgEl: img, ph, input, area };
  slides.push(data);

  area.addEventListener('click', () => {
    if (justSwiped) return;
    input.click();
  });

  input.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    img.src = URL.createObjectURL(file);
    img.classList.add('visible');
    ph.style.display = 'none';
    area.style.border = 'none';
  });

  renderDots();
}

// ── 슬라이드 이동 ──────────────────────────────

function goTo(idx) {
  if (idx < 0 || idx >= slides.length) return;
  currentIdx = idx;
  sliderTrack.style.transform = `translateX(${-idx * SLIDE_W}px)`;
  renderDots();
}

// ── 닷 인디케이터 ──────────────────────────────

function renderDots() {
  sliderDots.innerHTML = '';
  slides.forEach((_, i) => {
    const d = document.createElement('span');
    d.className = 'dot' + (i === currentIdx ? ' active' : '');
    d.addEventListener('click', () => goTo(i));
    sliderDots.appendChild(d);
  });
}

// ── 슬라이드 추가 버튼 ─────────────────────────

addSlideBtn.addEventListener('click', () => {
  createSlide();
  goTo(slides.length - 1);
});

// ── 스와이프 (마우스 + 터치 모두 지원) ───────────

let pointerActive = false;

sliderWrapper.addEventListener('pointerdown', e => {
  touchX = e.clientX;
  pointerActive = true;
});

document.addEventListener('pointerup', e => {
  if (!pointerActive) return;
  pointerActive = false;
  const dx = e.clientX - touchX;
  if (Math.abs(dx) < 40) return;
  justSwiped = true;
  setTimeout(() => { justSwiped = false; }, 400);
  if (dx < 0) goTo(Math.min(currentIdx + 1, slides.length - 1));
  else        goTo(Math.max(currentIdx - 1, 0));
});

// ── 하트 생성 ──────────────────────────────────

function spawnHeart() {
  const el = document.createElement('span');
  el.className = 'heart';
  el.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];

  const size = 20 + Math.random() * 18;
  const x    = Math.random() * (heartsContainer.offsetWidth - size);
  const y    = heartsContainer.offsetHeight - size - 10;
  const rot  = (Math.random() - 0.5) * 30;
  const dur  = 1.2 + Math.random() * 0.5;

  el.style.cssText = `font-size:${size}px;left:${x}px;top:${y}px;--rot:${rot}deg;--dur:${dur}s;`;
  heartsContainer.appendChild(el);
  setTimeout(() => el.remove(), dur * 1000 + 100);
}

// ── 손깍지 핸들링 ──────────────────────────────

function startHold() {
  if (isHolding) return;
  isHolding = true;
  handImg.src = 'images/hand_lock.png';
  handImg.classList.add('holding');
  spawnHeart();
  heartTimer = setInterval(spawnHeart, 320);
}

function endHold() {
  if (!isHolding) return;
  isHolding = false;
  clearInterval(heartTimer);
  heartTimer = null;
  handImg.src = 'images/hand_open.png';
  handImg.classList.remove('holding');
}

handImg.addEventListener('mousedown', e => { e.preventDefault(); startHold(); });
document.addEventListener('mouseup', endHold);
handImg.addEventListener('touchstart', e => { e.preventDefault(); startHold(); }, { passive: false });
document.addEventListener('touchend', endHold);
document.addEventListener('touchcancel', endHold);

// ── 초기화 ─────────────────────────────────────
createSlide();
