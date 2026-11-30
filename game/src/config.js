// The numbers Lullock is tuned by: one slow session, nothing hurried.
// The puzzle turns gently, the scene dims as it settles, and the whole
// session is meant to last a few unhurried minutes, never a race.

/** The world's fixed step, in seconds: the loop advances in sixtieths. */
export const STEP = 1 / 60;

/** Logical size the renderer paints in; the canvas scales to the window. */
export const VIEW = { width: 1280, height: 720 };

/** Centre and radius of the moon dial the crescent turns around. */
export const DIAL = { x: 640, y: 330, radius: 185 };

/** How close, in degrees, the crescent must be to settle into the stars. */
export const SETTLE_DEGREES = 3;

/** The fastest the crescent is ever allowed to turn, degrees per second. */
export const MAX_TURN_DEGREES_PER_SECOND = 28;

/** How far the crescent starts from its resting place, in degrees. */
export const START_OFFSET_DEGREES = 150;

/** Breathing cue: seconds to breathe in, seconds to breathe out, breaths. */
export const BREATH = { inSeconds: 4, outSeconds: 6, count: 4 };

/** How long the settled moon glows before the breathing cue begins. */
export const SETTLE_GLOW_SECONDS = 3;

/** Palette: a moonlit garden, deepening as the session dims. */
export const PALETTE = {
  skyTop: '#1b2350',
  skyMid: '#2c2a5e',
  skyBottom: '#4a3560',
  skyTopDim: '#070a18',
  skyMidDim: '#0d0f26',
  skyBottomDim: '#18122e',
  moon: '#f7ead0',
  moonGlow: '#ffe9b8',
  star: '#e8ecff',
  constellation: '#aab6e8',
  hillFar: '#232048',
  hillNear: '#171431',
  tree: '#100d26',
  firefly: '#ffe9a8',
  text: '#f2ead8',
  textSoft: '#c9c2de',
};
