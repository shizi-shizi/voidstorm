// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between four screens:
// title, play, paused and game over.
//
// ?seed=N fixes the random pattern. ?shot=start|play|power|core|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, FIELD, LIVES, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_HIT, EVENT_OVER, EVENT_WAVE } from './world.js';
import { ACTION_BOMB, ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_HANGAR, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { autopilot, stageShot } from './shots.js';
import { ACTION_CARD_LEFT, ACTION_CARD_RIGHT, ACTION_CARD_1, ACTION_CARD_2, ACTION_CARD_3, ACTION_POINTER } from './input.js';
import { SCREEN_REFIT } from './render.js';
import { refitAtPoint, REFITS } from './refit.js';
import { HULLS, hullAtPoint } from './hulls.js';
import { ACTION_MODE } from './input.js';
import { MODES, modeAtPoint, bestKey, modeFor } from './modes.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const world = createWorld(createRandom(seed), audio);
const renderer = createRenderer(canvas);

function readBest(mode=world.state.mode) {
  try {
    return Number.parseInt(window.localStorage.getItem(bestKey(mode)) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(bestKey(world.state.mode), String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit.
  }
}

function runShot(name) {
  const scene = stageShot(name, world, params.get('hull') || undefined, params.get('mode') || 'endless');
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else {
      const s=world.state;
      window.__shotInfo = {hull:s.hull,mode:s.mode,timeLeft:s.timeLeft,timeExpired:s.timeExpired,wardensDown:s.wardensDown,pulses:s.rift?.pulses,mines:s.mines,boss:s.rift?(s.rift.kind||'reaper'):null,pickups:s.powerups.map(p=>({kind:p.kind,x:p.x,y:p.y})),citadelsDown:s.citadelsDown,stasisTaken:s.stasisTaken,fluxTaken:s.fluxTaken,gate:s.rift?.gates,wave:s.wave,score:s.score,lives:s.lives,phase:s.rift?.phase,storm:s.stormTime,enemies:s.enemies.length,enemyKinds:s.enemies.map(e=>e.name),bullets:s.bullets.length,time:s.time,refit:s.refit,upgrades:s.upgrades,refitsTaken:s.refitsTaken,bossesDown:s.bossesDown,reward:s.reward,kills:s.kills,grazes:s.grazes,storms:s.storms,returned:s.returned,splits:s.splits,screen:scene.screen};
      window.__shotReady = true;
      // Developer capture can hand a legitimately reached scene back to live
      // controls, to verify selection, resuming, and restart in the browser.
      if(params.get('resume')==='1')runGame(scene);
    }
  }
  requestAnimationFrame(paint);
}

function runGame(initialScene = null) {
  const input = createInput(canvas);
  let screen = initialScene?.screen ?? SCREEN_TITLE;
  let best = Math.max(readBest(), initialScene?.best ?? 0);
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    audio.unlock();
    audio.startMusic();
    world.reset(false, HULLS[world.state.selectedHull].id);
    best=readBest();
    accumulator = 0;
    pendingBomb = false;
    screen = SCREEN_PLAY;
    announce(`Playing. ${LIVES} lives. Wave 1. ${HULLS[world.state.selectedHull].name} hull. ${modeFor(world.state).name} mode.`);
  }

  function endGame() {
    screen = SCREEN_OVER;
    audio.stopMusic();
    audio.gameOver();
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Game over. Final score ${world.state.score}. Best ${best}.`);
  }

  /** Translate raw input into the world's control for this frame. */
  function readControl() {
    const direction = input.direction();
    const pointer = input.pointerTarget();
    let logicalPointer = null;
    if (pointer) {
      const rect = canvas.getBoundingClientRect();
      logicalPointer = {
        x: (pointer.x / rect.width) * FIELD.width,
        y: (pointer.y / rect.height) * FIELD.height,
      };
    }
    return { dx: direction.x, dy: direction.y, pointer: logicalPointer, bomb: false };
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Muted.' : 'Sound on.');
    }
    if (screen === SCREEN_OVER && actions & ACTION_HANGAR) {
      world.reset(true);
      accumulator = 0; pendingBomb = false; screen = SCREEN_TITLE;
      announce('Hangar. Choose hull 1, 2, or 3, then press Space to launch.');
      return;
    }
    if (screen === SCREEN_TITLE) {
      if(actions & ACTION_MODE){
        world.state.selectedMode=world.state.selectedMode==='endless'?'blitz':'endless';
        best=readBest(world.state.selectedMode);
        announce(`${world.state.selectedMode.toUpperCase()} selected. Press Space to launch.`);
      }
      let selected = world.state.selectedHull;
      if (actions & ACTION_CARD_LEFT) selected = (selected + 2) % 3;
      if (actions & ACTION_CARD_RIGHT) selected = (selected + 1) % 3;
      if (actions & ACTION_CARD_1) selected = 0;
      if (actions & ACTION_CARD_2) selected = 1;
      if (actions & ACTION_CARD_3) selected = 2;
      if (actions & ACTION_POINTER) {
        const p = readControl().pointer;
        const mode=p?modeAtPoint(p.x,p.y):-1;
        if(mode>=0){world.state.selectedMode=MODES[mode].id;best=readBest(world.state.selectedMode);announce(`${MODES[mode].name} selected. Press Space to launch.`);return;}
        const card = p ? hullAtPoint(p.x, p.y) : -1;
        if (card >= 0) {
          world.state.selectedHull = card;
          announce(`${HULLS[card].name} selected. ${HULLS[card].gain}. ${HULLS[card].cost}. Press Space to launch.`);
          return;
        }
      }
      if (selected !== world.state.selectedHull) {
        world.state.selectedHull = selected;
        announce(`${HULLS[selected].name} selected. ${HULLS[selected].gain}. ${HULLS[selected].cost}. Press Space to launch.`);
      }
    }
    if (screen === SCREEN_REFIT) {
      const refit = world.state.refit;
      if (actions & ACTION_CARD_LEFT) refit.selected = (refit.selected + refit.options.length - 1) % refit.options.length;
      if (actions & ACTION_CARD_RIGHT) refit.selected = (refit.selected + 1) % refit.options.length;
      let choice = actions & ACTION_CARD_1 ? 0 : actions & ACTION_CARD_2 ? 1 : actions & ACTION_CARD_3 ? 2 : -1;
      if (actions & ACTION_CONFIRM) {
        if (actions & ACTION_POINTER) {
          const pointer = readControl().pointer;
          choice = pointer ? refitAtPoint(pointer.x, pointer.y) : -1;
        } else choice = refit.selected;
      }
      if (choice >= 0 && choice < refit.options.length) {
        const name = REFITS[refit.options[choice]].name;
        if (world.chooseUpgrade(choice)) {
          pendingBomb = false; accumulator = 0; screen = SCREEN_PLAY;
          announce(`${name} installed. Playing.`);
        }
      }
      return;
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) {
      startGame();
      return;
    }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
      return;
    }
    if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
      return;
    }
    if (actions & ACTION_BOMB && screen === SCREEN_PLAY) {
      // A bomb is spent inside the next world step.
      pendingBomb = true;
    }
  }

  let pendingBomb = false;

  function step() {
    if (screen === SCREEN_TITLE) {
      // Attract mode: the demo pilot flies behind the title.
      world.step(STEP, autopilot(world.state, 220));
      if (world.state.refit) world.chooseUpgrade(0);
      if (world.state.lives <= 0) world.reset(true);
      return;
    }
    const control = readControl();
    control.bomb = pendingBomb;
    pendingBomb = false;
    const events = world.step(STEP, control);
    if (events & EVENT_OVER) endGame();
    else if (world.state.refit) {
      screen = SCREEN_REFIT; pendingBomb = false;
      announce('Boss destroyed. Choose one permanent upgrade: 1, 2, 3, or click a card.');
    }
    else if (events & EVENT_HIT) announce(world.state.lives === 1 ? 'Hit. 1 life left.' : `Hit. ${world.state.lives} lives left.`);
    else if (events & EVENT_WAVE) {
      const s=world.state;
      const installed=s.lastRefit && s.bannerTimer>0 && s.banner.endsWith('INSTALLED') ? `${REFITS[s.lastRefit].name} installed. ` : '';
      announce(`${installed}Wave ${s.wave} clear.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
        if (screen === SCREEN_OVER) break;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting it play unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  if(!initialScene)world.reset(true);
  announce(initialScene?.screen===SCREEN_REFIT?'Boss destroyed. Choose one permanent upgrade: 1, 2, 3, or click a card.':'Voidstorm. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
