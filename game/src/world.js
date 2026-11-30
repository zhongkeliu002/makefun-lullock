// The puzzle's state: one crescent moon turning slowly toward the stars.
// There is no score, no timer and no fail state — only a slow settling.
// `progress` runs 0 at the start to 1 when the moon is home, and the
// dimming and the quieting both follow it, so the garden winds down as
// the player turns the piece into place.
import { BREATH, DIAL, MAX_TURN_DEGREES_PER_SECOND, SETTLE_DEGREES, SETTLE_GLOW_SECONDS, START_OFFSET_DEGREES } from './config.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_SETTLE = 'settle';
export const PHASE_BREATHE = 'breathe';
export const PHASE_NIGHT = 'night';

/** Seven stars of the constellation the crescent settles into, as angles. */
export const CONSTELLATION_DEGREES = [-72, -48, -24, 0, 24, 48, 72];

function angleDiff(a, b) {
  let d = (a - b) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

export function createWorld(random) {
  const targetAngle = Math.floor(random() * 360);
  const state = {
    angle: (targetAngle + START_OFFSET_DEGREES) % 360,
    targetAngle,
    progress: 0,
    dim: 0,
    phase: PHASE_TITLE,
    settleTime: 0,
    breathIndex: 0,
    breathTime: 0,
    breathPhase: 'in',
    time: 0,
    // The garden, laid out once per session so the stars and fireflies stay put.
    stars: [],
    fireflies: [],
  };
  for (let i = 0; i < 90; i += 1) {
    state.stars.push({
      x: random() * 1280,
      y: random() * 460,
      radius: 0.6 + random() * 1.5,
      twinkle: random() * Math.PI * 2,
      speed: 0.3 + random() * 0.7,
    });
  }
  for (let i = 0; i < 14; i += 1) {
    state.fireflies.push({
      x: 80 + random() * 1120,
      y: 480 + random() * 170,
      phase: random() * Math.PI * 2,
      speed: 0.25 + random() * 0.4,
      radius: 1.4 + random() * 1.6,
    });
  }

  /** Turn the crescent by `degrees` (already capped by the caller). */
  function turn(degrees) {
    if (state.phase !== PHASE_PLAY) return;
    state.angle = (state.angle + degrees + 360) % 360;
    const away = Math.abs(angleDiff(state.angle, state.targetAngle));
    state.progress = Math.max(0, Math.min(1, 1 - away / START_OFFSET_DEGREES));
    state.dim = state.progress;
    if (away <= SETTLE_DEGREES) {
      state.angle = state.targetAngle;
      state.progress = 1;
      state.dim = 1;
      state.phase = PHASE_SETTLE;
      state.settleTime = 0;
    }
  }

  function step(dt) {
    state.time += dt;
    if (state.phase === PHASE_SETTLE) {
      state.settleTime += dt;
      if (state.settleTime >= SETTLE_GLOW_SECONDS) {
        state.phase = PHASE_BREATHE;
        state.breathIndex = 0;
        state.breathTime = 0;
        state.breathPhase = 'in';
      }
    } else if (state.phase === PHASE_BREATHE) {
      state.breathTime += dt;
      const span = state.breathPhase === 'in' ? BREATH.inSeconds : BREATH.outSeconds;
      if (state.breathTime >= span) {
        state.breathTime = 0;
        if (state.breathPhase === 'in') {
          state.breathPhase = 'out';
        } else {
          state.breathPhase = 'in';
          state.breathIndex += 1;
          if (state.breathIndex >= BREATH.count) state.phase = PHASE_NIGHT;
        }
      }
    }
  }

  function begin() {
    if (state.phase === PHASE_TITLE) state.phase = PHASE_PLAY;
  }

  function reset() {
    state.angle = (state.targetAngle + START_OFFSET_DEGREES) % 360;
    state.progress = 0;
    state.dim = 0;
    state.phase = PHASE_TITLE;
    state.settleTime = 0;
    state.breathIndex = 0;
    state.breathTime = 0;
    state.breathPhase = 'in';
  }

  return { state, turn, step, begin, reset, angleDiff };
}

export { MAX_TURN_DEGREES_PER_SECOND };
