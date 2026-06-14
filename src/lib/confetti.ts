export function triggerConfetti() {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

  const colors = ['#10b981', '#3b82f6', '#8b5cf6', '#f43f5e', '#fbbf24'];
  const particles: {
    x: number;
    y: number;
    size: number;
    color: string;
    speedX: number;
    speedY: number;
    rotation: number;
    rotationSpeed: number;
    opacity: number;
  }[] = [];

  // Spawn particles
  for (let i = 0; i < 120; i++) {
    particles.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2 + 100,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedX: (Math.random() - 0.5) * 20,
      speedY: -Math.random() * 15 - 5,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
    });
  }

  function update() {
    ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);

    let active = false;
    particles.forEach((p) => {
      if (p.opacity <= 0) return;
      active = true;

      p.x += p.speedX;
      p.y += p.speedY;
      p.speedY += 0.4; // gravity
      p.speedX *= 0.98; // drag
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.012;

      ctx!.save();
      ctx!.translate(p.x, p.y);
      ctx!.rotate((p.rotation * Math.PI) / 180);
      ctx!.globalAlpha = p.opacity;
      ctx!.fillStyle = p.color;
      
      // Draw rectangular confetti
      ctx!.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
      ctx!.restore();
    });

    if (active) {
      requestAnimationFrame(update);
    } else {
      document.body.removeChild(canvas);
    }
  }

  update();
}
