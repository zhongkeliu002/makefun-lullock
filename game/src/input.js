// The player's hands: drag the moon, or nudge it with the arrow keys.
// Everything here is deliberately slow — a drag turns the crescent at
// most a few degrees a frame, and the keys nudge it one gentle step —
// because the game is a wind-down, not a race.
import { MAX_TURN_DEGREES_PER_SECOND } from './world.js';

export const ACTION_BEGIN = 1;
export const ACTION_TOGGLE_SOUND = 2;

export function createInput(canvas, onTurn) {
  let dragging = false;
  let lastAngle = 0;
  let actions = 0;
  let keyHeld = 0;

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    return Math.atan2(y - 330, x - 640) * 180 / Math.PI;
  }

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
    actions |= ACTION_BEGIN;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    // A single drag step may turn the crescent only a little: slow by design.
    const cap = MAX_TURN_DEGREES_PER_SECOND / 60;
    onTurn(Math.max(-cap, Math.min(cap, delta)));
    lastAngle = angle;
  });
  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      keyHeld = event.key === 'ArrowLeft' ? -1 : 1;
      actions |= ACTION_BEGIN;
      event.preventDefault();
    } else if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_BEGIN;
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_TOGGLE_SOUND;
    }
  });
  window.addEventListener('keyup', (event) => {
    if ((event.key === 'ArrowLeft' && keyHeld === -1) || (event.key === 'ArrowRight' && keyHeld === 1)) keyHeld = 0;
  });

  /** The actions pressed since the last call, and the keys' gentle nudge. */
  function takeActions(dt) {
    const taken = actions;
    actions = 0;
    if (keyHeld !== 0) onTurn(keyHeld * MAX_TURN_DEGREES_PER_SECOND * dt);
    return taken;
  }

  return { takeActions };
}
