// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The session
// moves through title, play, a glowing settle, the breathing cue, and
// good night — and then rests there, quietly, until the player asks again.
//
// ?seed=N fixes the garden's layout. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, PHASE_BREATHE, PHASE_NIGHT, PHASE_PLAY, PHASE_SETTLE, PHASE_TITLE } from './world.js';
import { ACTION_BEGIN, ACTION_TOGGLE_SOUND, createInput } from './input.js';
import { createRenderer, SCREEN_BREATHE, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_SETTLE, SCREEN_TITLE } from './render.js';
import { createLullabySound } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createLullabySound();

function announce(message) {
  status.textContent = message;
}

function screenFor(phase) {
  if (phase === PHASE_PLAY) return SCREEN_PLAY;
  if (phase === PHASE_SETTLE) return SCREEN_SETTLE;
  if (phase === PHASE_BREATHE) return SCREEN_BREATHE;
  if (phase === PHASE_NIGHT) return SCREEN_NIGHT;
  return SCREEN_TITLE;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (degrees) => world.turn(degrees));
  let last = performance.now();
  let accumulator = 0;
  let lastPhase = world.state.phase;
  let announcedQuiet = false;

  function handleActions(dt) {
    const actions = input.takeActions(dt);
    if (actions & ACTION_BEGIN) {
      sound.start();
      if (world.state.phase === PHASE_TITLE) {
        world.begin();
        announce('Playing. Drag the crescent moon slowly into the stars.');
      } else if (world.state.phase === PHASE_NIGHT) {
        world.reset();
        announce('Lullock. Click or drag to begin.');
      }
    }
    if (actions & ACTION_TOGGLE_SOUND) {
      sound.start();
      announce(sound.toggleMute() ? 'Sound off.' : 'Sound on.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    handleActions(1 / 60);
    while (accumulator >= STEP) {
      world.step(STEP);
      accumulator -= STEP;
    }
    // The sound quiets as the puzzle settles, and stays quiet to the end.
    const phase = world.state.phase;
    if (phase !== lastPhase) {
      if (phase === PHASE_SETTLE) {
        sound.chime();
        sound.setQuiet(0.85);
        announce('The moon is home. Breathe with the closing cue.');
      } else if (phase === PHASE_BREATHE) {
        sound.setQuiet(1);
      } else if (phase === PHASE_NIGHT) {
        announce('Good night.');
      }
      lastPhase = phase;
    }
    if (phase === PHASE_PLAY) sound.setQuiet(world.state.progress * 0.7);
    if (phase === PHASE_PLAY && world.state.progress > 0.5 && !announcedQuiet) {
      announcedQuiet = true;
      announce('The garden is dimming.');
    }
    renderer.draw(world.state, screenFor(phase));
  }

  // Leaving the tab pauses nothing — there is nothing timed to lose — but
  // the sound rests while the page is hidden, as it should at bedtime.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sound.setQuiet(1);
    else if (world.state.phase === PHASE_PLAY) sound.setQuiet(world.state.progress * 0.7);
  });

  announce('Lullock. Click or drag to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
