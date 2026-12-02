// VOIDSTORM — tuning numbers and colours in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const PLAYER = {
  radius: 18,
  speed: 540,
  fireInterval: 0.13,
  invulnerable: 2.0,
  maxBombs: 3,
};

export const LIVES = 3;

/** Enemy kinds: hp, radius, base score, speed, fire rate, colour. */
export const ENEMIES = {
  drifter: { hp: 1, radius: 26, score: 100, speed: 70, fire: 0, colour: '#ff5d8f' },
  dart: { hp: 1, radius: 20, score: 150, speed: 190, fire: 0, colour: '#ff9f1c' },
  weaver: { hp: 2, radius: 24, score: 250, speed: 110, fire: 1.2, colour: '#b388ff' },
  bulwark: { hp: 6, radius: 38, score: 500, speed: 42, fire: 1.8, colour: '#ff5252' },
  elite: { hp: 22, radius: 52, score: 2500, speed: 55, fire: 0.9, colour: '#ffd54f' },
};

export const BULLET = { playerSpeed: 820, enemySpeed: 260, radius: 6 };

export const POWERUPS = {
  spread: { label: 'SPREAD', colour: '#4fc3f7', seconds: 12 },
  rapid: { label: 'RAPID', colour: '#69f0ae', seconds: 12 },
  shield: { label: 'SHIELD', colour: '#40c4ff', seconds: 0 },
  bomb: { label: '+BOMB', colour: '#ff8a65', seconds: 0 },
  gem: { label: 'GEM +500', colour: '#ffd54f', seconds: 0 },
};

/** A wave is a spawn list built from its number: count grows, mix hardens. */
export const WAVE = {
  baseCount: 14,
  perWave: 4,
  spawnInterval: 0.38,
  clearBonus: 100,
};

/** Combo: each kill within the window raises the multiplier, up to x8. */
export const COMBO = { window: 3.0, max: 8 };

/** How many entities can exist at once; pools are allocated once at boot. */
export const POOL = { enemies: 64, bullets: 320, particles: 768, powerups: 24, stars: 240 };

export const PALETTE = {
  backdrop: '#070512',
  nebulaA: '#1a0b2e',
  nebulaB: '#0b1e3a',
  grid: '#1c1440',
  text: '#f2f6ff',
  muted: '#9aa7c7',
  accent: '#00e5ff',
  accent2: '#ff2e88',
  gold: '#ffd54f',
  panel: 'rgba(10, 8, 28, 0.82)',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'voidstorm.best';

/** The flagship boss: one per 5th wave, named on its health bar. */
export const BOSS = { name: 'VOID REAPER', label: 'FLAGSHIP', score: 2500 };

/** OVERDRIVE: at max combo the ship fires a 5-way gold spread, faster. */
export const OVERDRIVE = { combo: 8, angles: [-0.24, -0.12, 0, 0.12, 0.24], fireScale: 0.7 };
