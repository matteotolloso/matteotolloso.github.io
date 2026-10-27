// --- UI
document.getElementById('year').textContent = new Date().getFullYear();

// --- A single 2D Lennard-Jones cluster (toy MD, reduced units: sigma = epsilon = mass = 1)
const canvas = document.getElementById('sim');
const ctx = canvas.getContext('2d');

const P = {
  N: 7, // Numero di atomi (7 = esagono + atomo centrale, minimo in 2D)
  dt: 0.004, // Passo temporale dell'integrazione
  substeps: 4, // Passi di integrazione per frame
  temp: 0.07, // Temperatura del termostato di Langevin
  gamma: 0.6, // Attrito del termostato (più alto = più smorzato)
  rCut: 2.5, // Cutoff del potenziale LJ
  confine: 0.02, // Molla debole verso il centro, tiene il cluster nel riquadro
  bondR: 1.35, // Distanza massima per disegnare un legame
  view: 4.2, // Larghezza del riquadro in unità sigma
  heatKick: 1.6 // Velocità aggiunta a ogni atomo quando clicchi
};

const COLORS = ['#7cf3d3', '#9aa7ff'];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let atoms = [];
let size = 0;

function resize() {
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  size = canvas.clientWidth;
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function gauss() {
  return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
}

function init() {
  const r0 = Math.pow(2, 1 / 6); // distanza di equilibrio LJ
  atoms = [{ x: 0, y: 0 }];
  for (let k = 0; k < P.N - 1; k++) {
    const a = (k / (P.N - 1)) * Math.PI * 2;
    atoms.push({ x: r0 * Math.cos(a), y: r0 * Math.sin(a) });
  }
  atoms.forEach((a, i) => {
    a.vx = gauss() * Math.sqrt(P.temp);
    a.vy = gauss() * Math.sqrt(P.temp);
    a.fx = 0; a.fy = 0;
    a.c = COLORS[i === 0 ? 1 : 0];
  });
  computeForces();
}

function computeForces() {
  const rc2 = P.rCut * P.rCut;
  for (const a of atoms) { a.fx = -P.confine * a.x; a.fy = -P.confine * a.y; }
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i], b = atoms[j];
      const dx = a.x - b.x, dy = a.y - b.y;
      const r2 = Math.max(dx * dx + dy * dy, 0.5);
      if (r2 > rc2) continue;
      const ir6 = 1 / (r2 * r2 * r2);
      const f = 24 * ir6 * (2 * ir6 - 1) / r2;
      a.fx += f * dx; a.fy += f * dy;
      b.fx -= f * dx; b.fy -= f * dy;
    }
  }
}

// Velocity Verlet + Langevin thermostat
function step() {
  const dt = P.dt;
  const c1 = Math.exp(-P.gamma * dt);
  const c2 = Math.sqrt((1 - c1 * c1) * P.temp);
  for (const a of atoms) {
    a.vx += 0.5 * dt * a.fx; a.vy += 0.5 * dt * a.fy;
    a.x += dt * a.vx; a.y += dt * a.vy;
  }
  computeForces();
  for (const a of atoms) {
    a.vx += 0.5 * dt * a.fx; a.vy += 0.5 * dt * a.fy;
    a.vx = c1 * a.vx + c2 * gauss();
    a.vy = c1 * a.vy + c2 * gauss();
  }
}

function draw() {
  const s = size / P.view;
  // Centra la vista sul centro di massa
  let cx = 0, cy = 0;
  for (const a of atoms) { cx += a.x; cy += a.y; }
  cx /= atoms.length; cy /= atoms.length;
  const px = (a) => size / 2 + (a.x - cx) * s;
  const py = (a) => size / 2 + (a.y - cy) * s;

  ctx.clearRect(0, 0, size, size);

  ctx.lineWidth = Math.max(1, s * 0.06);
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i], b = atoms[j];
      const r = Math.hypot(a.x - b.x, a.y - b.y);
      if (r > P.bondR) continue;
      ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - (r - 1) / (P.bondR - 1) * 0.7)})`;
      ctx.beginPath();
      ctx.moveTo(px(a), py(a));
      ctx.lineTo(px(b), py(b));
      ctx.stroke();
    }
  }

  for (const a of atoms) {
    ctx.fillStyle = a.c;
    ctx.beginPath();
    ctx.arc(px(a), py(a), s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function tick() {
  for (let k = 0; k < P.substeps; k++) step();
  draw();
  requestAnimationFrame(tick);
}

canvas.addEventListener('pointerdown', () => {
  for (const a of atoms) {
    a.vx += gauss() * P.heatKick;
    a.vy += gauss() * P.heatKick;
  }
});
window.addEventListener('resize', () => { resize(); draw(); });

resize();
init();
if (reduceMotion) draw();
else requestAnimationFrame(tick);
