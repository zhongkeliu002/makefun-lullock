// The screenshot scenes behind ?shot=start|play|end. Each one stages the
// real puzzle at a point a short session genuinely reaches — the title
// with the moon at rest, the piece halfway home with the garden dimmed,
// and the closing breathing cue — so the frame is what the game really
// looks like, and the same seed always gives the same frame.
import { PHASE_BREATHE, PHASE_PLAY, PHASE_TITLE } from './world.js';
import { SCREEN_BREATHE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  const { state } = world;
  world.reset();
  if (name === 'play') {
    state.phase = PHASE_PLAY;
    // Halfway home: the moon turned half the distance, the garden half dim.
    state.angle = (state.targetAngle + 75) % 360;
    state.progress = 0.5;
    state.dim = 0.5;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    state.phase = PHASE_BREATHE;
    state.angle = state.targetAngle;
    state.progress = 1;
    state.dim = 1;
    state.breathIndex = 1;
    state.breathTime = 2;
    state.breathPhase = 'in';
    return { screen: SCREEN_BREATHE };
  }
  state.phase = PHASE_TITLE;
  return { screen: SCREEN_TITLE };
}
