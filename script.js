(() => {
  'use strict';

  // ==================== DATA CONFIGURATION ====================
  const SCENE_ICONS = ['✿', '🌿', '🖼️', '🌸', '✉️', '♥'];

  const BOUQUET_MESSAGES = [
    'Tulip merah muda ini buat Celsie: terima kasih sudah selalu jadi alasan tersenyumku setiap hari ♡ — Dzaki',
    'Mawar lembut ini untukmu: di mataku, kamu selalu secantik dan seistimewa hari pertama aku jatuh cinta 🌸 — Muhammad Dzaki',
    'Daisy putih ini titipan doa kecilku: semoga hari-harimu selalu ringan, hangat, dan penuh kebahagiaan ✨ — Dzaki'
  ];

  const PICK_FLOWER_MESSAGES = [
    {
      title: 'Bunga 1 • Pesan Kehadiran',
      text: 'Celsie, makasih ya sudah hadir dan bikin hari-hariku terasa jauh lebih berwarna. Kamu selalu jadi favoritku ♡'
    },
    {
      title: 'Bunga 2 • Pesan Senyuman',
      text: 'Sesibuk atau secapek apa pun hariku, lihat senyum manis kamu aja rasanya langsung tenang lagi 🌷'
    },
    {
      title: 'Bunga 3 • Pesan Doa Baik',
      text: 'Semoga semua hal baik selalu menghampiri kamu ya, sayang. Aku selalu dukung langkahmu dari dekat 🌼'
    },
    {
      title: 'Bunga 4 • Pesan Rindu',
      text: 'Kalau lagi jauh atau kangen, ingat aja ada Muhammad Dzaki yang selalu mikirin dan sayang banget sama kamu 💗'
    },
    {
      title: 'Bunga 5 • Janji Kecil',
      text: 'Tetap jadi Celsie Olivia yang hangat, lucu, dan apa adanya ya. Aku bersyukur banget punya kamu 🌸'
    }
  ];

  const PHOTO_MEMORIES = [
    {
      src: 'images/IMG-20261024-WA0037.jpg',
      fallback: 'IMG-20261024-WA0037.jpg',
      caption: 'My Cute Wink Girl ♡',
      note: 'Senyum sama kedipan manis ini selalu berhasil bikin aku senyum-senyum sendiri tiap lihat fotonya.'
    },
    {
      src: 'images/IMG-20261031-WA0021.jpg',
      fallback: 'IMG-20261031-WA0021.jpg',
      caption: 'So Pretty & Elegant ♡',
      note: 'Anggun banget, cantik banget—rasanya nggak pernah bosen bilang kalau kamu itu memesona sekali.'
    },
    {
      src: 'images/IMG-20261206-WA0011.jpg',
      fallback: 'IMG-20261206-WA0011.jpg',
      caption: 'Softest Glow, My Favorite ♡',
      note: 'Foto yang paling lembut dan bikin adem dilihat. Selalu jadi wajah favorit yang paling aku rindukan.'
    },
    {
      src: 'images/IMG-20261209-WA0045.jpg',
      fallback: 'IMG-20261209-WA0045.jpg',
      caption: 'Always My Precious One ♡',
      note: 'Di antara banyak hal indah di dunia, kamu akan selalu jadi pilihan nomor satu di hatiku.'
    }
  ];

  // ==================== DOM ELEMENTS ====================
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const scenePillText = document.getElementById('scene-pill-text');
  const scenePillIcon = document.getElementById('scene-pill-icon');
  const backBtn = document.getElementById('back-btn');
  const musicBtn = document.getElementById('music-btn');

  const envelopeBtn = document.getElementById('envelope-card');
  const openGiftBtn = document.getElementById('open-gift-btn');

  const bouquetFlowers = document.querySelectorAll('.bouquet-flower');
  const bouquetMsgBox = document.getElementById('bouquet-message-box');
  const bouquetMsgText = document.getElementById('bouquet-message-text');

  const polaroidCards = document.querySelectorAll('.polaroid-card');
  const photoModal = document.getElementById('photo-modal');
  const modalImg = document.getElementById('modal-img');
  const modalCaption = document.getElementById('modal-caption');
  const modalNote = document.getElementById('modal-note');
  const modalCloseBtn = document.getElementById('modal-close-btn');

  const flowerCards = document.querySelectorAll('.flower-card');
  const progressBadge = document.getElementById('flower-progress-badge');
  const progressFill = document.getElementById('flower-progress-fill');
  const pickMsgCard = document.getElementById('pick-message-card');
  const pickMsgLabel = document.getElementById('pick-message-label');
  const pickMsgText = document.getElementById('pick-message-text');
  const pickFooter = document.getElementById('pick-footer');

  const heartBouquetBtn = document.getElementById('heart-bouquet-btn');
  const hugBtn = document.getElementById('hug-btn');
  const replayBtn = document.getElementById('replay-btn');
  const hugModal = document.getElementById('hug-modal');
  const hugCloseBtn = document.getElementById('hug-close-btn');
  const hugCounterPill = document.getElementById('hug-counter-pill');

  const ambientLayer = document.getElementById('ambient-layer');
  const burstLayer = document.getElementById('burst-layer');

  // ==================== STATE ====================
  let currentScene = 1;
  let isTransitioning = false;
  const openedFlowers = new Set();
  let hugCount = 0;

  // ==================== SOFT WEB AUDIO MUSIC BOX ====================
  class GentleMusicBox {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.timer = null;
      this.step = 0;
      // Sweet lullaby / music-box arpeggio in C major / F major7
      this.notes = [
        523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 523.25,
        587.33, 698.46, 880.0, 698.46, 783.99, 659.25, 587.33, 523.25,
        440.0, 523.25, 659.25, 523.25, 698.46, 659.25, 587.33, 493.88
      ];
    }

    initContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    playTone(freq, duration = 0.65, volume = 0.045) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.04);
    }

    start() {
      this.initContext();
      if (!this.ctx || this.isPlaying) return;

      this.isPlaying = true;
      musicBtn.classList.add('playing');
      musicBtn.setAttribute('aria-pressed', 'true');

      const tick = () => {
        if (!this.isPlaying) return;
        const freq = this.notes[this.step % this.notes.length];
        this.playTone(freq, 0.72, 0.04);
        this.step += 1;
        this.timer = setTimeout(tick, 440);
      };
      tick();
    }

    stop() {
      this.isPlaying = false;
      clearTimeout(this.timer);
      musicBtn.classList.remove('playing');
      musicBtn.setAttribute('aria-pressed', 'false');
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
      } else {
        this.start();
      }
    }
  }

  const musicBox = new GentleMusicBox();

  musicBtn.addEventListener('click', () => {
    musicBox.toggle();
  });

  // ==================== PARTICLE & PETAL EFFECTS ====================
  function spawnBurst(x, y, symbols = ['♡', '🌸', '✨', '🌷'], count = 12) {
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('span');
      el.className = 'burst-particle';
      el.textContent = symbols[i % symbols.length];

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 42 + Math.random() * 68;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist - 18;
      const rot = `${Math.round((Math.random() - 0.5) * 90)}deg`;

      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty('--tx', `${tx}px`);
      el.style.setProperty('--ty', `${ty}px`);
      el.style.setProperty('--rot', rot);
      el.style.fontSize = `${14 + Math.random() * 9}px`;

      burstLayer.appendChild(el);
      setTimeout(() => el.remove(), 1000);
    }
  }

  function spawnBurstFromElement(element, symbols, count = 12) {
    const rect = element.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, symbols, count);
  }

  function spawnAmbientPetal() {
    if (document.hidden || ambientLayer.childElementCount > 14) return;
    const petal = document.createElement('span');
    petal.className = 'ambient-petal';

    const colors = ['#f7c6d6', '#fbdbe6', '#f2a9c1', '#d6e3cf'];
    const size = 8 + Math.random() * 8;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 1.25}px`;
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.background = colors[Math.floor(Math.random() * colors.length)];
    petal.style.setProperty('--drift', `${(Math.random() - 0.5) * 90}px`);
    petal.style.setProperty('--spin', `${(Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 180)}deg`);
    const duration = 7 + Math.random() * 5;
    petal.style.animationDuration = `${duration}s`;

    ambientLayer.appendChild(petal);
    setTimeout(() => petal.remove(), duration * 1000);
  }

  setInterval(spawnAmbientPetal, 950);
  for (let i = 0; i < 4; i += 1) {
    setTimeout(spawnAmbientPetal, i * 280);
  }

  // ==================== SCENE NAVIGATION ====================
  function goToScene(targetScene) {
    if (targetScene < 1 || targetScene > 6 || targetScene === currentScene) return;

    scenes.forEach((sec) => {
      const idx = Number(sec.dataset.scene);
      sec.classList.toggle('scene-active', idx === targetScene);
    });

    currentScene = targetScene;
    scenePillText.textContent = `Scene ${currentScene} of 6`;
    scenePillIcon.textContent = SCENE_ICONS[currentScene - 1];
    backBtn.classList.toggle('hidden', currentScene === 1);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  backBtn.addEventListener('click', () => {
    if (currentScene > 1) {
      goToScene(currentScene - 1);
    }
  });

  document.querySelectorAll('.next-scene-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.next);
      spawnBurstFromElement(btn, ['♡', '✿', '✨'], 8);
      goToScene(next);
    });
  });

  // ==================== SCENE 1: ENVELOPE OPEN ====================
  function handleOpenEnvelope(triggerEl) {
    if (isTransitioning) return;
    isTransitioning = true;

    envelopeBtn.classList.add('opening');
    spawnBurstFromElement(envelopeBtn, ['💌', '♡', '🌸', '✨'], 16);

    // Gentle start of music box on first interaction
    if (!musicBox.isPlaying) {
      musicBox.start();
    }

    setTimeout(() => {
      goToScene(2);
      envelopeBtn.classList.remove('opening');
      isTransitioning = false;
    }, 560);
  }

  envelopeBtn.addEventListener('click', () => handleOpenEnvelope(envelopeBtn));
  openGiftBtn.addEventListener('click', () => handleOpenEnvelope(openGiftBtn));

  // ==================== SCENE 2: INTERACTIVE BOUQUET ====================
  bouquetFlowers.forEach((flower) => {
    const activateFlower = (evt) => {
      const idx = Number(flower.dataset.bouquetId);
      const msg = BOUQUET_MESSAGES[idx] || BOUQUET_MESSAGES[0];

      flower.classList.remove('popping');
      void flower.offsetWidth;
      flower.classList.add('popping');

      bouquetMsgText.textContent = msg;
      bouquetMsgBox.classList.remove('updated');
      void bouquetMsgBox.offsetWidth;
      bouquetMsgBox.classList.add('updated');

      if (evt.clientX && evt.clientY) {
        spawnBurst(evt.clientX, evt.clientY, ['♡', '🌸', '✨', '🌷'], 12);
      } else {
        spawnBurstFromElement(flower, ['♡', '🌸', '✨'], 12);
      }
    };

    flower.addEventListener('click', activateFlower);
    flower.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateFlower(e);
      }
    });
  });

  // ==================== SCENE 3: POLAROID GALLERY & LIGHTBOX ====================
  // Safe image fallback if images/ folder path isn't used
  document.querySelectorAll('.polaroid-photo-wrap img').forEach((img) => {
    img.addEventListener('error', () => {
      const fallback = img.dataset.fallback;
      if (fallback && !img.dataset.triedFallback) {
        img.dataset.triedFallback = 'true';
        img.src = fallback;
      }
    });
  });

  function openPhotoModal(index) {
    const item = PHOTO_MEMORIES[index];
    if (!item) return;

    modalImg.dataset.triedFallback = '';
    modalImg.src = item.src;
    modalImg.alt = item.caption;
    modalImg.onerror = () => {
      if (!modalImg.dataset.triedFallback) {
        modalImg.dataset.triedFallback = 'true';
        modalImg.src = item.fallback;
      }
    };
    modalCaption.textContent = item.caption;
    modalNote.textContent = item.note;

    photoModal.classList.remove('hidden');
  }

  function closePhotoModal() {
    photoModal.classList.add('hidden');
  }

  polaroidCards.forEach((card) => {
    const idx = Number(card.dataset.photoIndex);
    const photoWrap = card.querySelector('.polaroid-photo-wrap');
    const zoomBtn = card.querySelector('.cam-badge');

    const handleCardTap = (e) => {
      card.classList.toggle('tilted-active');
      spawnBurstFromElement(card, ['♡', '✨'], 7);
      openPhotoModal(idx);
    };

    photoWrap.addEventListener('click', handleCardTap);
    photoWrap.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCardTap(e);
      }
    });

    zoomBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openPhotoModal(idx);
    });
  });

  modalCloseBtn.addEventListener('click', closePhotoModal);
  photoModal.addEventListener('click', (e) => {
    if (e.target === photoModal) closePhotoModal();
  });

  // ==================== SCENE 4: PICK 5 FLOWERS ====================
  flowerCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      const idx = Number(card.dataset.flowerIdx);
      const data = PICK_FLOWER_MESSAGES[idx];
      if (!data) return;

      openedFlowers.add(idx);
      card.classList.add('opened');

      flowerCards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');

      const count = openedFlowers.size;
      progressBadge.textContent = `${count} / 5`;
      progressFill.style.width = `${(count / 5) * 100}%`;

      pickMsgLabel.textContent = data.title;
      pickMsgText.textContent = data.text;
      pickMsgCard.classList.remove('updated');
      void pickMsgCard.offsetWidth;
      pickMsgCard.classList.add('updated');

      spawnBurst(e.clientX || 0, e.clientY || 0, ['🌸', '♡', '✨', '🌷'], 12);

      if (count === 5) {
        progressBadge.classList.add('complete');
        pickFooter.textContent = 'Yeay! Semua 5 pesan bunga sudah terbuka untuk Celsie 🌸';
        setTimeout(() => {
          spawnBurstFromElement(progressBadge, ['🌸', '💖', '✨', '🌺'], 16);
        }, 200);
      }
    });
  });

  // ==================== SCENE 6: FINALE & VIRTUAL HUG ====================
  heartBouquetBtn.addEventListener('click', (e) => {
    spawnBurstFromElement(heartBouquetBtn, ['💗', '🌸', '🌷', '✨', '♡'], 18);
  });

  hugBtn.addEventListener('click', () => {
    hugCount += 1;
    hugCounterPill.textContent = `Pelukan hangat ke-${hugCount} dari Dzaki ♥`;
    hugModal.classList.remove('hidden');

    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    spawnBurst(cx, cy, ['🫂', '🤍', '💗', '🌸', '✨'], 24);
  });

  hugCloseBtn.addEventListener('click', () => {
    hugModal.classList.add('hidden');
    spawnBurstFromElement(hugBtn, ['♡', '🌸'], 10);
  });

  hugModal.addEventListener('click', (e) => {
    if (e.target === hugModal) {
      hugModal.classList.add('hidden');
    }
  });

  replayBtn.addEventListener('click', () => {
    openedFlowers.clear();
    flowerCards.forEach((c) => c.classList.remove('opened', 'selected'));
    progressBadge.textContent = '0 / 5';
    progressBadge.classList.remove('complete');
    progressFill.style.width = '0%';
    pickMsgLabel.textContent = 'Pilih salah satu bunga di atas';
    pickMsgText.textContent = 'Ada 5 pesan rahasia yang menunggu untuk dibuka ♡';
    pickFooter.textContent = 'Open all 5 flowers to collect every message';

    bouquetMsgText.textContent =
      'Sentuh salah satu bunga di atas untuk melihat pesan kecil untukmu, Celsie ♡';

    goToScene(1);
  });

  // Escape key support for modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePhotoModal();
      hugModal.classList.add('hidden');
    }
  });
})();
