// Floating particle dust effect
(function () {
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const COUNT = 60;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function rand(a, b) { return a + Math.random() * (b - a); }

  function spawn() {
    return {
      x: rand(0, W),
      y: rand(0, H),
      r: rand(0.3, 1.4),
      vx: rand(-0.15, 0.15),
      vy: rand(-0.3, -0.05),
      alpha: rand(0.1, 0.5),
      fade: rand(0.001, 0.003)
    };
  }

  function init() {
    particles = Array.from({ length: COUNT }, spawn);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,162,39,${p.alpha})`;
      ctx.fill();

      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.fade;

      if (p.alpha <= 0 || p.y < -10) particles[i] = spawn();
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); });
  resize();
  init();
  draw();
})();
