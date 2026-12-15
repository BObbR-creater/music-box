// ================================================================
// НАСТРОЙКА ФОТО И ПОДПИСЕЙ — МЕНЯЙ ПОД СЕБЯ
// ================================================================
const CARDS = [
  {
    img: 'images/photo1.jpg',
    caption: 'наша прогулка',
    backEmoji: '🌸',
    backText: 'Помнишь этот хэллуин? Я до сих пор улыбаюсь, когда вспоминаю тот день.',
    sign: 'твой любимый'
  },
  {
    img: 'images/photo2.jpg',
    caption: 'тот самый вечер',
    backEmoji: '✨',
    backText: 'С тобой даже обычный вечер превращается в самый лучший момент жизни.',
    sign: 'всегда с тобой'
  },
  {
    img: 'images/photo4.jpg',
    caption: 'твоя улыбка',
    backEmoji: '💗',
    backText: 'Твоя улыбка — моё самое любимое место на земле. Серьёзно.',
    sign: 'я скучаю'
  },
  {
    img: 'images/photo6.jpg',
    caption: 'наше приключение',
    backEmoji: '☁️',
    backText: 'Куда бы мы ни пошли, мне хорошо, пока ты держишь меня за руку.',
    sign: 'мой человек'
  },
  {
    img: 'images/photo3.jpg',
    caption: 'просто ты',
    backEmoji: '🎀',
    backText: 'Ты даже сонная, растрёпанная и ворчливая — самая красивая на свете.',
    sign: 'обожаю тебя'
  },
  {
    img: 'images/photo4.jpg',
    caption: 'навсегда вместе',
    backEmoji: '💌',
    backText: 'Спасибо, что ты есть. Это самая лучшая шкатулка для тебя.',
    sign: 'люблю ❤️'
  }
];

// ================================================================
// ЭЛЕМЕНТЫ
// ================================================================
const stage      = document.getElementById('stage');
const musicBox   = document.getElementById('musicBox');
const deck       = document.getElementById('deck');
const dotsBox    = document.getElementById('dots');
const prevBtn    = document.getElementById('prevBtn');
const nextBtn    = document.getElementById('nextBtn');
const tapHint    = document.getElementById('tapHint');
const musicBtn   = document.getElementById('musicBtn');
const musicIcon  = document.getElementById('musicIcon');
const musicLabel = document.getElementById('musicLabel');
const particles  = document.getElementById('particles');
const bgAudio    = document.getElementById('bgAudio');

let currentIndex = 0;
let isOpened = false;
let isPlaying = false;
let cardEls = [];

// ================================================================
// ГЕНЕРАЦИЯ КАРТОЧЕК
// ================================================================
function buildCards() {
  CARDS.forEach((data, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'card-wrap';

    const inner = document.createElement('div');
    inner.className = 'card-inner';

    // Лицевая сторона
    const front = document.createElement('div');
    front.className = 'card-face card-front';

    const photoBox = document.createElement('div');
    photoBox.className = 'card-photo';

    const img = document.createElement('img');
    img.src = data.img;
    img.alt = data.caption || 'наше фото';
    img.loading = 'lazy';
    img.draggable = false;

    // Если фото ещё нет — показываем милую заглушку, сайт не ломается
    img.onerror = () => {
      img.remove();
      const ph = document.createElement('div');
      ph.className = 'placeholder';
      ph.textContent = '☁️💗';
      photoBox.appendChild(ph);
    };

    photoBox.appendChild(img);
    front.appendChild(photoBox);

    const caption = document.createElement('div');
    caption.className = 'card-caption';
    caption.textContent = data.caption || '';
    front.appendChild(caption);

    // Задняя сторона
    const back = document.createElement('div');
    back.className = 'card-face card-back';
    back.innerHTML = `
      <div class="back-emoji">${data.backEmoji || '💌'}</div>
      <div class="back-text">${data.backText || ''}</div>
      <div class="back-sign">${data.sign || ''}</div>
    `;

    inner.appendChild(front);
    inner.appendChild(back);
    wrap.appendChild(inner);

    // Клик по карточке
    wrap.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!isOpened) return;

      if (i === currentIndex) {
        // активная карточка переворачивается
        wrap.classList.toggle('flipped');
        spawnMiniBurst(wrap);
      } else {
        // клик по боковой карточке переключает на неё
        goTo(i);
      }
    });

    deck.appendChild(wrap);
    cardEls.push(wrap);

    // Точки-индикаторы
    const dot = document.createElement('div');
    dot.className = 'dot';
    dotsBox.appendChild(dot);
  });

  updateDeck();
}

// ================================================================
// ОБНОВЛЕНИЕ ВЕЕРА
// ================================================================
function updateDeck() {
  cardEls.forEach((el, i) => {
    el.classList.remove('active', 'left-1', 'right-1', 'left-2', 'right-2', 'hidden');

    // сбрасываем переворот у неактивных
    if (i !== currentIndex) el.classList.remove('flipped');

    const diff = i - currentIndex;
    if (diff === 0) el.classList.add('active');
    else if (diff === -1) el.classList.add('left-1');
    else if (diff === 1) el.classList.add('right-1');
    else if (diff === -2) el.classList.add('left-2');
    else if (diff === 2) el.classList.add('right-2');
    else el.classList.add('hidden');
  });

  // активная точка
  Array.from(dotsBox.children).forEach((d, i) => {
    d.classList.toggle('active', i === currentIndex);
  });

  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === CARDS.length - 1;
}

function goTo(index) {
  if (index < 0 || index >= CARDS.length) return;
  currentIndex = index;
  updateDeck();
}

prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

// ================================================================
// СВАЙПЫ НА ТЕЛЕФОНЕ
// ================================================================
let touchStartX = 0;
let touchStartY = 0;

deck.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
}, { passive: true });

deck.addEventListener('touchend', (e) => {
  if (!isOpened) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) goTo(currentIndex + 1);
    else        goTo(currentIndex - 1);
  }
}, { passive: true });

// ================================================================
// ОТКРЫТИЕ ШКАТУЛКИ
// ================================================================
function openBox() {
  if (isOpened) return;
  isOpened = true;

  stage.classList.add('opened');
  musicBtn.classList.add('show');

  // Взрыв милых частиц из центра шкатулки
  const rect = musicBox.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  spawnBurst(cx, cy, 26);

  // Запуск музыки (по клику пользователя браузеры разрешают звук)
  startMusic();
}

musicBox.addEventListener('click', openBox);
musicBox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openBox();
  }
});

// ================================================================
// МУЗЫКА: MP3 ИЛИ ВСТРОЕННАЯ МЕЛОДИЯ ШКАТУЛКИ
// ================================================================
let audioAvailable = false;
let audioCtx = null;
let synthTimer = null;
let synthStep = 0;

bgAudio.addEventListener('canplaythrough', () => { audioAvailable = true; });
bgAudio.addEventListener('loadeddata', () => { audioAvailable = true; });
bgAudio.addEventListener('error', () => { audioAvailable = false; });

// Нежная мелодия шкатулки (частоты нот)
const MELODY = [
  523.25, 659.25, 783.99, 1046.50, // C5 E5 G5 C6
  987.77, 783.99, 659.25, 587.33,  // B5 G5 E5 D5
  523.25, 659.25, 783.99, 880.00,  // C5 E5 G5 A5
  783.99, 659.25, 523.25, null     // G5 E5 C5 пауза
];

function playSynthNote(freq, time, dur = 0.9) {
  if (!freq) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  // треугольная волна + обертон дают мягкий «шкатулочный» тембр
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(0.14, time + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(time);
  osc.stop(time + dur + 0.05);
}

function startSynthMelody() {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();

  stopSynthMelody();
  synthStep = 0;

  const stepDur = 0.42;
  let nextTime = audioCtx.currentTime + 0.05;

  function scheduleNext() {
    if (!isPlaying || audioAvailable) return;

    const freq = MELODY[synthStep % MELODY.length];
    playSynthNote(freq, nextTime, 0.95);
    synthStep++;
    nextTime += stepDur;

    synthTimer = setTimeout(scheduleNext, stepDur * 1000);
  }
  scheduleNext();
}

function stopSynthMelody() {
  if (synthTimer) {
    clearTimeout(synthTimer);
    synthTimer = null;
  }
}

function startMusic() {
  isPlaying = true;
  musicBtn.classList.add('playing');
  musicIcon.textContent = '🎶';
  musicLabel.textContent = 'Играет';

  bgAudio.volume = 0.85;
  bgAudio.currentTime = bgAudio.currentTime || 0;

  const playPromise = bgAudio.play();

  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        // MP3 успешно заиграло
        audioAvailable = true;
        stopSynthMelody();
      })
      .catch(() => {
        // Если mp3 не нашлось или браузер заблокировал — играем мелодию шкатулки
        audioAvailable = false;
        startSynthMelody();
      });
  } else {
    // старые браузеры
    startSynthMelody();
  }
}

function stopMusic() {
  isPlaying = false;
  musicBtn.classList.remove('playing');
  musicIcon.textContent = '🔇';
  musicLabel.textContent = 'Вкл';

  bgAudio.pause();
  stopSynthMelody();
}

musicBtn.addEventListener('click', () => {
  if (isPlaying) stopMusic();
  else startMusic();
});

// ================================================================
// ЧАСТИЦЫ: СЕРДЕЧКИ, ЗВЁЗДОЧКИ, ОБЛАЧКА
// ================================================================
const PARTICLE_EMOJIS = ['💗', '💖', '✨', '🌸', '☁️', '💕', '🫧'];

function spawnBurst(cx, cy, count = 20) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.textContent = PARTICLE_EMOJIS[Math.floor(Math.random() * PARTICLE_EMOJIS.length)];

    const angle = Math.random() * Math.PI * 2;
    const dist = 60 + Math.random() * 170;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 40; // чуть вверх

    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.fontSize = `${14 + Math.random() * 16}px`;
    p.style.setProperty('--dx', `${dx}px`);
    p.style.setProperty('--dy', `${dy}px`);
    p.style.setProperty('--rot', `${(Math.random() * 2 - 1) * 180}deg`);
    p.style.setProperty('--dur', `${1.2 + Math.random() * 0.9}s`);

    particles.appendChild(p);
    setTimeout(() => p.remove(), 2200);
  }
}

function spawnMiniBurst(el) {
  const rect = el.getBoundingClientRect();
  spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
}

// ================================================================
// СТАРТ
// ================================================================
buildCards();
