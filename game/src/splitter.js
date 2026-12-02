// Twin-hull splitters make kill timing matter. Gunfire releases two seekers;
// bombs vaporise the hull before it splits. Children fan out before diving
// on the player's position at the moment of fracture, never homing forever.
export function fractureSplitter(enemy, player) {
  return [-1, 1].map(side => {
    const x = enemy.x + side * 29, y = enemy.y + 8;
    const dx = player.x - x, dy = Math.max(110, player.y - y), distance = Math.hypot(dx, dy);
    return { name: 'seeker', kind: 5, x, y, baseX: x, hp: 1, maxHp: 1, radius: 15,
      speed: 225, age: 0, phase: 0, side, vx: dx / distance * 225, vy: dy / distance * 225,
      fireTimer: 99, flash: 0, score: 125, armed: false };
  });
}

export function stepSplitter(enemy, dt) {
  if (enemy.name === 'splitter') {
    enemy.y += enemy.speed * dt;
    enemy.x = enemy.baseX + Math.sin(enemy.age * 1.5 + enemy.phase) * 85;
  } else {
    enemy.armed = enemy.age >= .45;
    if (!enemy.armed) { enemy.x += enemy.side * 165 * dt; enemy.y += 60 * dt; }
    else { enemy.x += enemy.vx * dt; enemy.y += enemy.vy * dt; }
  }
}
