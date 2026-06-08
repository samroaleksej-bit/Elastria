// INDEX PAGE — builds the timeline from epochs data

document.addEventListener('DOMContentLoaded', () => {
  const nav   = document.querySelector('.site-nav .logo');
  const title = document.querySelector('.index-hero h1');
  if (nav)   nav.textContent   = UNIVERSE_NAME;
  if (title) title.textContent = UNIVERSE_NAME;

  buildTimeline();
  observeFadeIns();
});

function buildTimeline() {
  const container = document.getElementById('timeline');
  if (!container) return;

  EPOCHS.forEach((epoch) => {
    const card = document.createElement('article');
    card.className = 'epoch-card fade-in';
    card.style.setProperty('--epoch-color', epoch.color);

    card.innerHTML = `
      <div class="epoch-card-inner">
        <div class="epoch-years">${epoch.years}</div>
        <h2 class="epoch-card-title">${epoch.title}</h2>
        <div class="epoch-card-subtitle">${epoch.subtitle}</div>
        <p class="epoch-card-tagline">${epoch.tagline}</p>
        <a class="epoch-card-link" href="epoch.html#${epoch.id}">
          Открыть эпоху →
        </a>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if (e.target.tagName !== 'A') {
        window.location.href = `epoch.html#${epoch.id}`;
      }
    });

    container.appendChild(card);
  });
}

function observeFadeIns() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in').forEach(el => io.observe(el));
}
