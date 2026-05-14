const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const remainingEl = document.getElementById('remaining');
const newGameBtn = document.getElementById('newGameBtn');

const TABLE = {
  x: 40,
  y: 40,
  width: canvas.width - 80,
  height: canvas.height - 80,
  rail: 20,
  pocketR: 16,
  cloth: '#1d6a36',
  railColor: '#3a2a1f',
  railDark: '#291d15',
  pocketColor: '#0f1216'
};

const BALL_R = 10;
const FRICTION = 0.992;
const STOP_EPS = 0.03;

const colors = [
  '#f9d71c', '#1f77ff', '#e53935', '#6f42c1', '#ff7f0e',
  '#2ecc71', '#a52a2a', '#111111', '#f9d71c', '#1f77ff',
  '#e53935', '#6f42c1', '#ff7f0e', '#2ecc71', '#a52a2a'
];

const pockets = [
  { x: TABLE.x + TABLE.rail, y: TABLE.y + TABLE.rail },
  { x: TABLE.x + TABLE.width / 2, y: TABLE.y + TABLE.rail - 2 },
  { x: TABLE.x + TABLE.width - TABLE.rail, y: TABLE.y + TABLE.rail },
  { x: TABLE.x + TABLE.rail, y: TABLE.y + TABLE.height - TABLE.rail },
  { x: TABLE.x + TABLE.width / 2, y: TABLE.y + TABLE.height - TABLE.rail + 2 },
  { x: TABLE.x + TABLE.width - TABLE.rail, y: TABLE.y + TABLE.height - TABLE.rail }
];

let balls = [];
let cueBall;
let dragging = false;
let dragStart = null;
let dragCurrent = null;

class Ball {
  constructor(x, y, color, id, cue = false) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.color = color;
    this.id = id;
    this.cue = cue;
    this.active = true;
  }

  speed() {
    return Math.hypot(this.vx, this.vy);
  }

  update() {
    if (!this.active) return;

    this.x += this.vx;
    this.y += this.vy;

    this.vx *= FRICTION;
    this.vy *= FRICTION;

    if (Math.abs(this.vx) < STOP_EPS) this.vx = 0;
    if (Math.abs(this.vy) < STOP_EPS) this.vy = 0;

    const left = TABLE.x + TABLE.rail + BALL_R;
    const right = TABLE.x + TABLE.width - TABLE.rail - BALL_R;
    const top = TABLE.y + TABLE.rail + BALL_R;
    const bottom = TABLE.y + TABLE.height - TABLE.rail - BALL_R;

    if (this.x < left) {
      this.x = left;
      this.vx *= -1;
    } else if (this.x > right) {
      this.x = right;
      this.vx *= -1;
    }

    if (this.y < top) {
      this.y = top;
      this.vy *= -1;
    } else if (this.y > bottom) {
      this.y = bottom;
      this.vy *= -1;
    }

    for (const p of pockets) {
      const dx = this.x - p.x;
      const dy = this.y - p.y;
      if (Math.hypot(dx, dy) < TABLE.pocketR - 2) {
        if (this.cue) {
          this.resetCue();
        } else {
          this.active = false;
          this.vx = 0;
          this.vy = 0;
          updateScore();
        }
        break;
      }
    }
  }

  resetCue() {
    this.x = TABLE.x + TABLE.width * 0.25;
    this.y = TABLE.y + TABLE.height / 2;
    this.vx = 0;
    this.vy = 0;
  }

  draw() {
    if (!this.active) return;

    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, BALL_R, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.arc(this.x - BALL_R * 0.25, this.y - BALL_R * 0.25, BALL_R * 0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function initGame() {
  balls = [];

  cueBall = new Ball(
    TABLE.x + TABLE.width * 0.25,
    TABLE.y + TABLE.height / 2,
    '#f3f5f9',
    0,
    true
  );
  balls.push(cueBall);

  const startX = TABLE.x + TABLE.width * 0.72;
  const startY = TABLE.y + TABLE.height / 2;
  let colorIndex = 0;
  let id = 1;

  for (let row = 0; row < 5; row++) {
    for (let col = 0; col <= row; col++) {
      const x = startX + row * (BALL_R * 1.8);
      const y = startY + (col - row / 2) * (BALL_R * 2.1);
      balls.push(new Ball(x, y, colors[colorIndex], id));
      colorIndex++;
      id++;
    }
  }

  updateScore();
}

function updateScore() {
  const remaining = balls.filter((b) => !b.cue && b.active).length;
  remainingEl.textContent = String(remaining);
}

function ballsMoving() {
  return balls.some((b) => b.active && b.speed() > 0);
}

function resolveCollisions() {
  for (let i = 0; i < balls.length; i++) {
    const a = balls[i];
    if (!a.active) continue;

    for (let j = i + 1; j < balls.length; j++) {
      const b = balls[j];
      if (!b.active) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = BALL_R * 2;

      if (dist === 0 || dist >= minDist) continue;

      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = minDist - dist;

      a.x -= nx * overlap * 0.5;
      a.y -= ny * overlap * 0.5;
      b.x += nx * overlap * 0.5;
      b.y += ny * overlap * 0.5;

      const dvx = a.vx - b.vx;
      const dvy = a.vy - b.vy;
      const velAlongNormal = dvx * nx + dvy * ny;

      if (velAlongNormal > 0) continue;

      const impulse = -velAlongNormal;

      a.vx += -impulse * nx;
      a.vy += -impulse * ny;
      b.vx += impulse * nx;
      b.vy += impulse * ny;
    }
  }
}

function drawTable() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = TABLE.railDark;
  ctx.fillRect(TABLE.x, TABLE.y, TABLE.width, TABLE.height);

  ctx.fillStyle = TABLE.railColor;
  ctx.fillRect(
    TABLE.x + 6,
    TABLE.y + 6,
    TABLE.width - 12,
    TABLE.height - 12
  );

  ctx.fillStyle = TABLE.cloth;
  ctx.fillRect(
    TABLE.x + TABLE.rail,
    TABLE.y + TABLE.rail,
    TABLE.width - TABLE.rail * 2,
    TABLE.height - TABLE.rail * 2
  );

  for (const p of pockets) {
    ctx.beginPath();
    ctx.fillStyle = TABLE.pocketColor;
    ctx.arc(p.x, p.y, TABLE.pocketR, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCueGuide() {
  if (!dragging || !dragStart || !dragCurrent || ballsMoving()) return;

  const dx = dragCurrent.x - dragStart.x;
  const dy = dragCurrent.y - dragStart.y;

  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.moveTo(cueBall.x, cueBall.y);
  ctx.lineTo(cueBall.x - dx, cueBall.y - dy);
  ctx.stroke();
}

function animate() {
  drawTable();

  for (const b of balls) b.update();
  resolveCollisions();

  for (const b of balls) b.draw();
  drawCueGuide();

  requestAnimationFrame(animate);
}

function pointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) * canvas.width) / rect.width,
    y: ((e.clientY - rect.top) * canvas.height) / rect.height
  };
}

canvas.addEventListener('mousedown', (e) => {
  if (ballsMoving()) return;

  const pos = pointerPos(e);
  const distToCue = Math.hypot(pos.x - cueBall.x, pos.y - cueBall.y);
  if (distToCue <= BALL_R + 12) {
    dragging = true;
    dragStart = { x: cueBall.x, y: cueBall.y };
    dragCurrent = pos;
  }
});

canvas.addEventListener('mousemove', (e) => {
  if (!dragging) return;
  dragCurrent = pointerPos(e);
});

window.addEventListener('mouseup', () => {
  if (!dragging || !dragStart || !dragCurrent || ballsMoving()) {
    dragging = false;
    return;
  }

  const dx = dragCurrent.x - dragStart.x;
  const dy = dragCurrent.y - dragStart.y;
  const power = Math.min(Math.hypot(dx, dy), 120);

  if (power > 2) {
    const scale = 0.12;
    cueBall.vx = -dx * scale;
    cueBall.vy = -dy * scale;
  }

  dragging = false;
  dragStart = null;
  dragCurrent = null;
});

newGameBtn.addEventListener('click', initGame);

initGame();
animate();
