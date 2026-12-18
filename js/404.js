const canvas = document.getElementById("gold-particles");
const ctx = canvas.getContext("2d");
let width, height, particles;

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}

class Particle {
  constructor() {
    this.reset(true);
  }

  reset(initial = false) {
    this.x = initial
      ? Math.random() * width
      : width / 2 + (Math.random() - 0.5) * 320;
    this.y = initial
      ? Math.random() * height
      : height / 2 + (Math.random() - 0.5) * 180;
    this.vx = (Math.random() - 0.5) * 0.45;
    this.vy = (Math.random() - 0.5) * 0.45 - 0.12;
    this.size = Math.random() * 2.6 + 0.8;
    this.alpha = Math.random() * 0.7 + 0.2;
    this.pulse = Math.random() * Math.PI * 2;

    const r = Math.random();
    this.type = r > 0.85 ? 2 : r > 0.7 ? 1 : 0;
    this.angle = Math.random() * Math.PI * 2;
    this.spin = (Math.random() - 0.5) * 0.015;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.pulse += 0.03;
    this.angle += this.spin;

    if (
      this.x < -30 ||
      this.x > width + 30 ||
      this.y < -30 ||
      this.y > height + 30
    ) {
      this.reset(false);
    }
  }

  draw() {
    const currentAlpha = this.alpha * (0.65 + 0.35 * Math.sin(this.pulse));
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.strokeStyle = `rgba(229, 193, 113, ${currentAlpha})`;
    ctx.fillStyle = `rgba(243, 217, 155, ${currentAlpha})`;
    ctx.lineWidth = 1;

    if (this.type === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, this.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 1) {
      const s = this.size * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.86, s * 0.5);
      ctx.lineTo(-s * 0.86, s * 0.5);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-this.size * 5, 0);
      ctx.lineTo(this.size * 5, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function init() {
  resize();
  const count = Math.min(95, Math.floor((width * height) / 14000));
  particles = Array.from({ length: count }, () => new Particle());
}

function animate() {
  ctx.clearRect(0, 0, width, height);
  particles.forEach((p) => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animate);
}

window.addEventListener("resize", init);
init();
animate();
