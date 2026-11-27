(function () {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palette = ['79, 211, 182', '245, 166, 35', '255, 255, 255'];
  let stars = [];
  let shooting = null;
  let width, height, dpr, compact;
  let rafId = null;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    compact = width < 768;
    dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createStars();
    draw();
  }

  function createStars() {
    const count = Math.min(
      Math.round((width * height) / (compact ? 26000 : 13000)),
      compact ? 55 : 130
    );
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.4,
      vy: -(Math.random() * 0.22 + 0.05),
      vx: (Math.random() - 0.5) * 0.12,
      color: palette[Math.random() < 0.72 ? 0 : Math.random() < 0.65 ? 1 : 2],
      phase: Math.random() * Math.PI * 2
    }));
  }

  function spawnShootingStar() {
    if (reduceMotion || compact || shooting) return;
    shooting = {
      x: Math.random() * width * 0.7 + width * 0.2,
      y: Math.random() * height * 0.35,
      len: 90 + Math.random() * 70,
      life: 0
    };
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    if (!compact) {
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        for (let j = i + 1; j < stars.length; j++) {
          const t = stars[j];
          const dx = s.x - t.x;
          const dy = s.y - t.y;
          const dist = dx * dx + dy * dy;
          if (dist < 12100) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(79, 211, 182, ${0.05 * (1 - dist / 12100)})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(t.x, t.y);
            ctx.stroke();
          }
        }
      }
    }

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = (compact ? 0.42 : 0.3) + (Math.sin(s.phase) + 1) * 0.25;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${s.color}, ${twinkle})`;
      if (!compact) {
        ctx.shadowBlur = 7;
        ctx.shadowColor = `rgba(${s.color}, 0.7)`;
      }
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      if (!reduceMotion) {
        s.x += s.vx;
        s.y += s.vy;
        s.phase += 0.015;
        if (s.y < -10) { s.y = height + 10; s.x = Math.random() * width; }
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;
      }
    }

    if (shooting) {
      const g = ctx.createLinearGradient(
        shooting.x, shooting.y,
        shooting.x - shooting.len, shooting.y + shooting.len * 0.45
      );
      g.addColorStop(0, 'rgba(79, 211, 182, 0.75)');
      g.addColorStop(1, 'rgba(79, 211, 182, 0)');
      ctx.beginPath();
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.4;
      ctx.moveTo(shooting.x, shooting.y);
      ctx.lineTo(shooting.x - shooting.len, shooting.y + shooting.len * 0.45);
      ctx.stroke();
      shooting.x -= 7;
      shooting.y += 3.15;
      shooting.life += 1;
      if (shooting.life > 42) shooting = null;
    }
  }

  function frame() {
    draw();
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (rafId === null && !document.hidden) rafId = requestAnimationFrame(frame);
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else start();
  });
  if (!reduceMotion) {
    setInterval(spawnShootingStar, 7000);
    start();
  }
})();
