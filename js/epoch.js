// EPOCH PAGE — loads data for the current epoch from URL ?id=

// Плавная смена портрета: fade out → смена src → fade in
function swapImage(container) {
  const img = container.querySelector('img');
  if (!img) return;
  const isA = container.dataset.state === 'a';
  const nextSrc = isA ? container.dataset.imgB : container.dataset.imgA;

  // Fade out
  img.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
  img.style.opacity = '0';
  img.style.transform = 'scale(0.96)';

  setTimeout(() => {
    img.src = nextSrc;
    container.dataset.state = isA ? 'b' : 'a';
    // Принудительный reflow чтобы transition сработал на fade-in
    img.getBoundingClientRect();
    img.style.opacity = '1';
    img.style.transform = 'scale(1)';
    // Убираем inline transition после завершения
    setTimeout(() => { img.style.transition = ''; }, 300);
  }, 260);
}

document.addEventListener('DOMContentLoaded', () => {
  const id    = location.hash.slice(1) || new URLSearchParams(location.search).get('id');
  const epoch = EPOCHS.find(e => e.id === id);

  if (!epoch) {
    document.body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;flex-direction:column;gap:1rem">
        <p style="font-family:'Cinzel',serif;color:#8a7d6a;font-size:1.2rem">Эпоха не найдена</p>
        <a href="index.html" style="color:#c9a227;font-family:'Cinzel',serif;font-size:.85rem">← Вернуться к хроникам</a>
      </div>`;
    return;
  }

  document.title = `${epoch.title} — ${UNIVERSE_NAME}`;
  document.documentElement.style.setProperty('--epoch-color', epoch.color);

  renderHero(epoch);
  renderMusicBar(epoch);
  renderContent(epoch);
  initLightbox();
  observeFadeIns();
  setTimeout(() => document.querySelector('.epoch-hero')?.classList.add('loaded'), 100);
});

// ---- HERO ----
function renderHero(epoch) {
  const hero = document.getElementById('epoch-hero');
  if (!hero) return;

  const bg = hero.querySelector('.epoch-hero-bg');
  if (epoch.backgroundImage) {
    bg.style.backgroundImage = `url(${epoch.backgroundImage})`;
  } else {
    bg.classList.add('hero-pattern');
  }

  hero.querySelector('.epoch-years-badge').textContent = epoch.years;
  hero.querySelector('.epoch-title').textContent       = epoch.title;
  hero.querySelector('.epoch-subtitle-line').textContent = epoch.subtitle;
  hero.querySelector('.epoch-tagline').textContent     = epoch.tagline;
}

// ---- MUSIC PLAYER ----
function renderMusicBar(epoch) {
  const bar = document.getElementById('music-bar');
  if (!bar || !epoch.music) { bar?.remove(); return; }

  const audio = new Audio(epoch.music);
  audio.loop   = true;
  audio.volume = 0.5;

  const btn      = bar.querySelector('.music-btn');
  const fill     = bar.querySelector('.music-progress-fill');
  const progWrap = bar.querySelector('.music-progress');
  const timeCur  = bar.querySelector('.music-time-cur');
  const timeTot  = bar.querySelector('.music-time-tot');
  const volSlider = bar.querySelector('.volume-slider');
  const nameEl   = bar.querySelector('.music-title-text');

  nameEl.textContent = epoch.title;

  function fmt(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2,'0')}`;
  }

  btn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().catch(() => {});
      btn.textContent = '⏸';
      btn.classList.add('playing');
    } else {
      audio.pause();
      btn.textContent = '▶';
      btn.classList.remove('playing');
    }
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    fill.style.width = pct + '%';
    timeCur.textContent = fmt(audio.currentTime);
    timeTot.textContent = fmt(audio.duration);
  });

  progWrap.addEventListener('click', (e) => {
    const rect = progWrap.getBoundingClientRect();
    const pct  = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * audio.duration;
  });

  volSlider.addEventListener('input', () => {
    audio.volume = volSlider.value;
  });
}

// ---- CONTENT ----
function renderContent(epoch) {
  // Chronicle
  const chronicleEl = document.getElementById('chronicle-list');
  const chronicleSection = document.getElementById('chronicle-section');
  if (chronicleEl && epoch.chronicle?.length) {
    chronicleEl.innerHTML = epoch.chronicle.map((ch, i) => {
      const char = ch.character;
      const charHtml = char ? `
        <div class="chronicle-char fade-in ${i % 2 === 0 ? 'char-right' : 'char-left'}"
             ${char.altImage ? `data-img-a="${char.image}" data-img-b="${char.altImage}" data-state="a"` : ''}>
          <div class="chronicle-char-portrait${char.altImage ? ' swappable' : ''}"
               ${char.altImage ? `data-img-a="${char.image}" data-img-b="${char.altImage}" data-state="a"` : ''}>
            <img src="${char.image}" alt="${char.name}"
                 onerror="this.style.opacity='0.2'">
            ${char.altImage ? `<div class="swap-hint">⇄ ${char.altLabel || 'Сменить'}</div>` : ''}
          </div>
          <div class="chronicle-char-info">
            <div class="char-name">${char.name}</div>
            <div class="char-role">${char.role}</div>
            <div class="char-desc">${char.bio.map(p => `<p>${p}</p>`).join('')}</div>
          </div>
        </div>` : '';
      return `
        <div class="chronicle-entry fade-in${ch.isEpilogue ? ' epilogue' : ''}">
          <div class="chronicle-aside">
            <span class="chronicle-part-num">${ch.part}</span>
            <span class="chronicle-part-icon">${ch.isEpilogue ? '✦' : '◆'}</span>
          </div>
          <div class="chronicle-body">
            <h3 class="chronicle-title">${ch.title}</h3>
            <div class="chronicle-text">${ch.text.map(p => `<p>${p}</p>`).join('')}</div>
            ${charHtml}
          </div>
        </div>`;
    }).join('');

    // swap on chronicle chars
    chronicleEl.querySelectorAll('.chronicle-char-portrait.swappable').forEach(p => {
      p.addEventListener('click', () => swapImage(p));
    });
  } else if (chronicleSection) {
    chronicleSection.remove();
  }

  // Heroes
  const heroesEl = document.getElementById('heroes-list');
  const heroesSection = document.getElementById('heroes-section');
  if (heroesEl && epoch.heroes?.length) {
    heroesEl.innerHTML = epoch.heroes.map(hero => `
      <div class="hero-entry fade-in">
        <div class="hero-portrait${hero.altImage ? ' swappable' : ''}"
             ${hero.altImage ? `data-img-a="${hero.image}" data-img-b="${hero.altImage}" data-state="a"` : ''}>
          <img class="hero-portrait-img" src="${hero.image}" alt="${hero.name}"
               onerror="this.style.opacity='0.3'">
          ${hero.altImage ? `<div class="hero-portrait-swap">⇄ ${hero.altLabel || 'Сменить'}</div>` : ''}
        </div>
        <div class="hero-text">
          <h2 class="hero-name">${hero.name}</h2>
          <div class="hero-role">${hero.role}</div>
          <div class="hero-bio">${hero.bio.map(p => `<p>${p}</p>`).join('')}</div>
        </div>
      </div>
    `).join('');

    heroesEl.querySelectorAll('.hero-portrait.swappable').forEach(portrait => {
      portrait.addEventListener('click', () => swapImage(portrait));
    });
  } else if (heroesSection) {
    heroesSection.remove();
  }

  // Lore
  const loreEl = document.getElementById('lore-text');
  if (loreEl) {
    const paras = epoch.description.trim().split(/\n\s*\n/);
    loreEl.innerHTML = paras.map(p => `<p>${p.trim()}</p>`).join('');
  }

  // Key Events
  const eventsEl = document.getElementById('key-events');
  if (eventsEl && epoch.keyEvents?.length) {
    eventsEl.innerHTML = epoch.keyEvents
      .map(ev => `<li>${ev}</li>`)
      .join('');
  }

  // Characters
  const charsEl = document.getElementById('characters-grid');
  if (charsEl && epoch.characters?.length) {
    charsEl.innerHTML = epoch.characters.map(char => `
      <div class="char-card fade-in">
        <div class="char-image-wrap${char.altImage ? ' swappable' : ''}" ${char.altImage ? `data-img-a="${char.image}" data-img-b="${char.altImage}" data-state="a" title="Нажми чтобы сменить облик"` : ''}>
          ${char.image
            ? `<img src="${char.image}" alt="${char.name}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=char-placeholder>⚔</div>'">`
            : `<div class="char-placeholder">⚔</div>`
          }
          ${char.altImage ? `<div class="swap-hint">⇄ ${char.altLabel || 'Сменить'}</div>` : ''}
        </div>
        <div class="char-body">
          <div class="char-name">${char.name}</div>
          <div class="char-role">${char.role}</div>
          <p class="char-desc">${char.description}</p>
        </div>
      </div>
    `).join('');

    // swap logic
    charsEl.querySelectorAll('.swappable').forEach(wrap => {
      wrap.addEventListener('click', () => swapImage(wrap));
    });
  }

  // Gallery
  const galleryEl = document.getElementById('gallery-grid');
  if (galleryEl && epoch.gallery?.length) {
    galleryEl.innerHTML = epoch.gallery.map(item => `
      <div class="gallery-item fade-in" data-src="${item.image}">
        ${item.image
          ? `<img src="${item.image}" alt="${item.caption}" loading="lazy" onerror="this.parentElement.innerHTML='<div class=gallery-placeholder><span>🖼</span>${item.caption}</div>'">
             <div class="gallery-caption">${item.caption}</div>`
          : `<div class="gallery-placeholder"><span>🖼</span><span>${item.caption}</span></div>`
        }
      </div>
    `).join('');
  }
}

// ---- LIGHTBOX ----
function initLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const lbImg    = lb.querySelector('img');
  const lbClose  = lb.querySelector('.lightbox-close');
  const lbCaption = lb.querySelector('.lightbox-caption');

  function openLightbox(src, caption) {
    if (!src || src.endsWith('/')) return;
    lbImg.src = src;
    if (lbCaption) lbCaption.textContent = caption || '';
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { lbImg.src = ''; }, 300);
  }

  // Клик по любой картинке на странице — кроме swappable (там клик = смена облика)
  document.addEventListener('click', (e) => {
    const img = e.target.closest('img');
    if (!img) return;

    // gallery-item — берём src из data-src родителя
    const galleryItem = e.target.closest('.gallery-item');
    if (galleryItem) {
      openLightbox(galleryItem.dataset.src, galleryItem.querySelector('.gallery-caption')?.textContent);
      return;
    }

    // Портреты героев, персонажей хроники, карточек — но НЕ внутри swappable при первом клике
    const swappable = img.closest('.swappable');
    if (swappable) return; // свап обрабатывает сам

    const portrait = img.closest('.hero-portrait, .char-image-wrap, .chronicle-char-portrait');
    if (portrait) {
      openLightbox(img.src, img.alt);
    }
  });

  // Долгий клик (500ms) на swappable — открыть лайтбокс текущего изображения
  let pressTimer = null;
  document.addEventListener('pointerdown', (e) => {
    const swappable = e.target.closest('.swappable');
    if (!swappable) return;
    const img = swappable.querySelector('img');
    pressTimer = setTimeout(() => { openLightbox(img?.src, img?.alt); }, 500);
  });
  document.addEventListener('pointerup',    () => clearTimeout(pressTimer));
  document.addEventListener('pointermove',  () => clearTimeout(pressTimer));

  lbClose.addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
}

// ---- FADE-INS ----
function observeFadeIns() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.08 });
  document.querySelectorAll('.fade-in').forEach(el => io.observe(el));
}
