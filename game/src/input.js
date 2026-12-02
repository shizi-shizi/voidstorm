// Keyboard and pointer input. Held keys steer the ship; one-shot presses
// (start, restart, bomb, pause, mute) are queued as bit flags and taken once
// by the loop, so a press between two frames is never lost or counted twice.
// The pointer steers too: the ship chases the pointer's position.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_BOMB = 4;
export const ACTION_MUTE = 8;
export const ACTION_CARD_LEFT = 16;
export const ACTION_CARD_RIGHT = 32;
export const ACTION_CARD_1 = 64;
export const ACTION_CARD_2 = 128;
export const ACTION_CARD_3 = 256;
export const ACTION_POINTER = 512;
export const ACTION_HANGAR = 1024;
export const ACTION_MODE = 2048;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const BOMB = new Set(['KeyB', 'ShiftLeft', 'ShiftRight']);
const MUTE = new Set(['KeyM']);

export function createInput(canvas) {
  let left = false;
  let right = false;
  let up = false;
  let down = false;
  let actions = 0;
  // Pointer position in canvas pixels; null until the pointer first moves.
  let pointer = null;
  let pointerActive = false;

  window.addEventListener('keydown', (event) => {
    if (!event.repeat) {
      if (LEFT.has(event.code)) actions |= ACTION_CARD_LEFT;
      if (RIGHT.has(event.code)) actions |= ACTION_CARD_RIGHT;
    }
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (UP.has(event.code)) up = true;
    else if (DOWN.has(event.code)) down = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM | ACTION_BOMB;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else if (BOMB.has(event.code)) {
      if (!event.repeat) actions |= ACTION_BOMB;
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else if (event.code === 'Tab') {
      if (!event.repeat) actions |= ACTION_MODE;
    } else if (event.code === 'KeyH') {
      if (!event.repeat) actions |= ACTION_HANGAR;
    } else if (/^(Digit|Numpad)[123]$/.test(event.code)) {
      if (!event.repeat) actions |= [ACTION_CARD_1, ACTION_CARD_2, ACTION_CARD_3][Number(event.code.at(-1)) - 1];
    } else return;
    if (LEFT.has(event.code)||RIGHT.has(event.code)||UP.has(event.code)||DOWN.has(event.code)) pointerActive = false;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
    else if (UP.has(event.code)) up = false;
    else if (DOWN.has(event.code)) down = false;
  });
  // A key released while the tab is hidden never sends keyup: let go on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    up = false;
    down = false;
    pointerActive = false;
  });
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    pointerActive = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    pointerActive = true;
    actions |= ACTION_CONFIRM | ACTION_BOMB | ACTION_POINTER;
  });

  return {
    /** Steering direction as {x, y}, each -1, 0 or 1. */
    direction() {
      return { x: (right ? 1 : 0) - (left ? 1 : 0), y: (down ? 1 : 0) - (up ? 1 : 0) };
    },
    /** Pointer target in CSS pixels, or null when the pointer never steered. */
    pointerTarget() {
      return pointerActive ? pointer : null;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
