// The painting: a moonlit garden that deepens as the puzzle settles.
// Everything is drawn from the world's state, so the same frame the
// player sees is the frame a screenshot stages — nothing is faked.
import { BREATH, DIAL, PALETTE, VIEW } from './config.js';
import { CONSTELLATION_DEGREES, PHASE_BREATHE, PHASE_NIGHT, PHASE_PLAY, PHASE_SETTLE, PHASE_TITLE } from './world.js';

export const SCREEN_TITLE = PHASE_TITLE;
export const SCREEN_PLAY = PHASE_PLAY;
export const SCREEN_SETTLE = PHASE_SETTLE;
export const SCREEN_BREATHE = PHASE_BREATHE;
export const SCREEN_NIGHT = PHASE_NIGHT;

function hexToRgb(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEW.width * dpr;
    canvas.height = VIEW.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function drawSky(dim) {
    const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    gradient.addColorStop(0, mix(PALETTE.skyTop, PALETTE.skyTopDim, dim));
    gradient.addColorStop(0.55, mix(PALETTE.skyMid, PALETTE.skyMidDim, dim));
    gradient.addColorStop(1, mix(PALETTE.skyBottom, PALETTE.skyBottomDim, dim));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  function drawStars(state) {
    for (const star of state.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(state.time * star.speed + star.twinkle);
      ctx.globalAlpha = Math.max(0, (1 - state.dim * 0.8)) * twinkle;
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawDial(state) {
    // The faint ring the crescent turns on, and the constellation it settles into.
    ctx.strokeStyle = rgba(PALETTE.constellation, 0.28 + 0.1 * (1 - state.dim));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(DIAL.x, DIAL.y, DIAL.radius, 0, Math.PI * 2);
    ctx.stroke();
    for (const offset of CONSTELLATION_DEGREES) {
      const angle = (state.targetAngle + offset) * Math.PI / 180;
      const x = DIAL.x + Math.cos(angle) * DIAL.radius;
      const y = DIAL.y + Math.sin(angle) * DIAL.radius;
      ctx.fillStyle = rgba(PALETTE.constellation, 0.85);
      ctx.beginPath();
      ctx.arc(x, y, offset === 0 ? 5 : 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawCrescent(state) {
    const angle = state.angle * Math.PI / 180;
    ctx.save();
    ctx.translate(DIAL.x, DIAL.y);
    ctx.rotate(angle);
    // A soft halo, brightest when the moon is home.
    const glow = 18 + state.progress * 34;
    ctx.shadowColor = PALETTE.moonGlow;
    ctx.shadowBlur = glow;
    ctx.fillStyle = state.phase === PHASE_SETTLE || state.phase === PHASE_BREATHE || state.phase === PHASE_NIGHT
      ? PALETTE.moonGlow
      : PALETTE.moon;
    // Crescent: one circle, with a second circle bitten out of its right side.
    ctx.beginPath();
    ctx.arc(0, 0, 118, -Math.PI * 0.62, Math.PI * 0.62);
    ctx.arc(52, -14, 102, Math.PI * 0.58, -Math.PI * 0.58, true);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    // Three small stars carried on the crescent, its tip star brightest.
    ctx.fillStyle = rgba(PALETTE.star, 0.95);
    for (const [sx, sy, r] of [[-38, -38, 4.5], [-58, 18, 3.4], [-18, 52, 2.8]]) {
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // The tip star: the point that meets the middle star of the constellation.
    ctx.fillStyle = '#fff8e2';
    ctx.beginPath();
    ctx.arc(118, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGarden(state) {
    // Far hill, near hill, and three sleepy trees, all in silhouette.
    ctx.fillStyle = mix(PALETTE.hillFar, PALETTE.hillFar, state.dim);
    ctx.globalAlpha = 1 - state.dim * 0.25;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.bezierCurveTo(280, 500, 520, 590, 820, 545);
    ctx.bezierCurveTo(1020, 520, 1160, 570, 1280, 545);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.bezierCurveTo(300, 590, 640, 660, 960, 620);
    ctx.bezierCurveTo(1120, 602, 1210, 630, 1280, 622);
    ctx.lineTo(1280, 720);
    ctx.lineTo(0, 720);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.tree;
    for (const [tx, ty, r] of [[150, 610, 46], [1080, 600, 58], [1180, 625, 36]]) {
      ctx.beginPath();
      ctx.arc(tx, ty - r * 0.7, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(tx - 5, ty - r * 0.7, 10, r * 0.9);
    }
    ctx.globalAlpha = 1;
    // Fireflies, drifting low, fading as the garden dims.
    for (const fly of state.fireflies) {
      const drift = Math.sin(state.time * fly.speed + fly.phase) * 22;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(state.time * fly.speed * 1.7 + fly.phase));
      ctx.globalAlpha = Math.max(0, (1 - state.dim)) * glow * 0.85;
      ctx.fillStyle = PALETTE.firefly;
      ctx.shadowColor = PALETTE.firefly;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(fly.x + drift, fly.y + Math.sin(state.time * 0.5 + fly.phase) * 8, fly.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  function drawDim(state) {
    // The dimming itself: a slow veil over the whole garden.
    if (state.dim <= 0) return;
    ctx.fillStyle = `rgba(4, 6, 18, ${state.dim * 0.42})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const vignette = ctx.createRadialGradient(640, 330, 180, 640, 360, 760);
    vignette.addColorStop(0, 'rgba(4, 6, 18, 0)');
    vignette.addColorStop(1, `rgba(4, 6, 18, ${state.dim * 0.5})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }

  function text(str, x, y, font, color, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
    ctx.globalAlpha = 1;
  }

  function drawTitle(state) {
    text('Lullock', 640, 148, '92px Georgia, "Times New Roman", serif', PALETTE.text);
    text('a bedtime puzzle that dims you to sleep', 640, 216, 'italic 26px Georgia, serif', PALETTE.textSoft);
    text('drag the crescent moon, slowly, into the stars', 640, 636, '21px Georgia, serif', PALETTE.textSoft, 0.9);
    text('click or drag to begin  ·  sound starts softly  ·  m to mute', 640, 672, '17px Georgia, serif', PALETTE.textSoft, 0.7);
  }

  function drawPlayHint(state) {
    if (state.progress < 0.55) {
      text('turn the moon slowly into the stars', 640, 636, '20px Georgia, serif', PALETTE.textSoft, 0.85 - state.progress);
    } else if (state.progress < 1) {
      text('the garden is dimming…', 640, 636, 'italic 21px Georgia, serif', PALETTE.textSoft, 0.9);
    }
  }

  function drawSettle() {
    text('the moon is home', 640, 636, 'italic 24px Georgia, serif', PALETTE.textSoft, 0.95);
  }

  function drawBreathe(state) {
    const span = state.breathPhase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
    const t = Math.min(1, state.breathTime / span);
    const eased = state.breathPhase === 'in' ? t * t * (3 - 2 * t) : 1 - t * t * (3 - 2 * t);
    const radius = 62 + eased * 92;
    ctx.fillStyle = 'rgba(4, 6, 18, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.strokeStyle = rgba(PALETTE.moonGlow, 0.75);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(DIAL.x, DIAL.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = rgba(PALETTE.moonGlow, 0.10 + 0.12 * eased);
    ctx.beginPath();
    ctx.arc(DIAL.x, DIAL.y, radius, 0, Math.PI * 2);
    ctx.fill();
    text(state.breathPhase === 'in' ? 'breathe in…' : 'breathe out…', 640, 330, '44px Georgia, serif', PALETTE.text);
    // Four small dots: one fills for each breath finished.
    for (let i = 0; i < BREATH.count; i += 1) {
      ctx.fillStyle = i < state.breathIndex ? PALETTE.moonGlow : rgba(PALETTE.textSoft, 0.5);
      ctx.beginPath();
      ctx.arc(596 + i * 30, 560, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    text('four slow breaths, then good night', 640, 606, 'italic 20px Georgia, serif', PALETTE.textSoft, 0.9);
  }

  function drawNight() {
    ctx.fillStyle = 'rgba(4, 6, 18, 0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text('Good night.', 640, 320, '64px Georgia, serif', PALETTE.text);
    text('Lullock', 640, 392, 'italic 24px Georgia, serif', PALETTE.textSoft, 0.9);
    text('click to play again', 640, 636, '17px Georgia, serif', PALETTE.textSoft, 0.6);
  }

  function draw(state, screen) {
    drawSky(state.dim);
    drawStars(state);
    if (screen !== SCREEN_BREATHE && screen !== SCREEN_NIGHT) {
      drawDial(state);
      drawCrescent(state);
    }
    drawGarden(state);
    drawDim(state);
    if (screen === SCREEN_TITLE) drawTitle(state);
    else if (screen === SCREEN_PLAY) drawPlayHint(state);
    else if (screen === SCREEN_SETTLE) drawSettle();
    else if (screen === SCREEN_BREATHE) drawBreathe(state);
    else if (screen === SCREEN_NIGHT) drawNight();
  }

  return { draw };
}
