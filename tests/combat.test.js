import test from 'node:test';
import assert from 'node:assert/strict';
import { ULTIMATE_INTRO, ultimateSpec } from '../src/ultimate-data.js';
import { Arena } from '../src/combat.js';
import { animationFor, attackFrame, muzzleOffset, spriteGeometry } from '../src/animation.js';
import { CHARACTERS, UPCOMING_CHARACTERS, ASSET_FILES } from '../src/roster.js';

function advance(game, seconds) { for (let i = 0; i < Math.ceil(seconds * 120); i++) game.step(1 / 120); }
function duel(options = {}) {
  const game = new Arena({ mode: 'versus', ...options });
  advance(game, 2.7);
  game.fighters[0].x = 500; game.fighters[1].x = 675;
  return game;
}

test('countdown and pause reject attacks and freeze simulation', () => {
  const game = new Arena({ mode: 'versus' });
  assert.equal(game.command(0, 'light'), false);
  advance(game, 2.7); assert.equal(game.phase, 'fight');
  game.paused = true;
  const timer = game.timer;
  advance(game, 1);
  assert.equal(game.timer, timer);
  assert.equal(game.command(0, 'light'), false);
});

test('melee checks range; hit deals damage and builds energy', () => {
  const game = duel(), [a, b] = game.fighters;
  b.x = 1000;
  game.command(0, 'light'); advance(game, .5);
  assert.equal(b.hp, 1000);
  b.x = 675;
  game.command(0, 'light'); advance(game, .5);
  assert.equal(b.hp, 952);
  assert.equal(a.meter, 39);
  assert.equal(b.meter, 37);
});

test('J J K chains to finisher and emits a three hit combo', () => {
  const game = duel(), [a, b] = game.fighters;
  game.command(0, 'light'); advance(game, .4);
  game.command(0, 'light'); advance(game, .4);
  assert.equal(game.command(0, 'heavy'), true);
  assert.equal(a.action.kind, 'finisher');
  advance(game, .5);
  assert.equal(a.combo, 3);
  assert.equal(b.hp, 779);
  assert.ok(b.x > 750);
});

test('buffering a follow-up light works while the first move is active', () => {
  const game = duel();
  game.command(0, 'light'); advance(game, .2);
  assert.equal(game.command(0, 'light'), true);
  advance(game, .55);
  assert.equal(game.fighters[0].combo, 2);
});

test('block reduces damage and prevents interruption', () => {
  const game = duel(), b = game.fighters[1];
  game.setInput(1, { block: true }); advance(game, .02);
  game.command(0, 'heavy'); advance(game, .5);
  assert.ok(b.hp > 980 && b.hp < 1000);
  assert.equal(b.stun, 0);
  assert.ok(game.events.some(e => e.type === 'block'));
});

test('skills have cooldown, projectile hits at range and jumping can evade it', () => {
  const game = duel(), [a, b] = game.fighters;
  b.x = 900;
  game.command(0, 'skill'); advance(game, 1);
  assert.equal(b.hp, 922);
  assert.equal(game.command(0, 'skill'), false);
  advance(game, 2.5);
  assert.equal(game.command(0, 'skill'), true);
  assert.ok(a.cooldown > 0);
  const evade = duel();
  evade.fighters[1].x = 1100;
  evade.command(0, 'skill'); advance(evade, .25);
  evade.command(1, 'jump'); advance(evade, .4);
  assert.equal(evade.fighters[1].hp, 1000);
});

test('dash has recovery, invulnerability and respects arena edges', () => {
  const game = duel(), [a, b] = game.fighters;
  game.setInput(0, { left: true });
  assert.equal(game.command(0, 'dash'), true);
  assert.equal(game.hit(b, a, 100), 'miss');
  advance(game, .3);
  assert.ok(a.x < 500);
  assert.equal(game.command(0, 'dash'), false);
  game.setInput(0, { left: true }); advance(game, 3);
  assert.ok(a.x >= 110);
});

test('Lu Bu ultimate consumes full meter, grants eight seconds of God Mode and expires', () => {
  const game = duel(), [a, b] = game.fighters;
  assert.equal(game.command(0, 'ultimate'), false);
  a.meter = 100;
  assert.equal(game.command(0, 'ultimate'), true);
  assert.equal(a.meter, 0); assert.equal(a.ultimate, 8);
  assert.equal(game.hit(b, a, 100), 'immune');
  assert.equal(a.hp, 1000);
  advance(game, ULTIMATE_INTRO + .02);
  game.command(0, 'light'); advance(game, .3);
  assert.ok(b.hp < 952);
  advance(game, 8.5);
  assert.equal(a.ultimate, 0);
  assert.equal(game.hit(b, a, 100), 'hit');
  assert.equal(a.hp, 900);
});

test('Zhao Yun ultimate summons five dragon strikes and returns to normal', () => {
  const game = duel({ player: 'zhao' }), [a, b] = game.fighters;
  a.meter = 100;
  game.command(0, 'ultimate'); advance(game, 5);
  assert.equal(game.events.filter(e => e.type === 'dragonStrike').length, 5);
  assert.ok(b.hp < 1000);
  assert.equal(a.ultimate, 0);
});

test('best of three advances rounds and ends the match after two wins', () => {
  const game = duel();
  game.fighters[1].hp = 0; advance(game, .05);
  assert.equal(game.phase, 'roundOver');
  assert.equal(game.fighters[0].wins, 1);
  advance(game, 5.5);
  assert.equal(game.round, 2); assert.equal(game.phase, 'fight');
  assert.equal(game.fighters[1].hp, 1000);
  game.fighters[1].hp = 0; advance(game, .05);
  assert.equal(game.phase, 'matchOver');
  assert.equal(game.winner, 0);
});

test('timeout awards higher HP, equal HP draws without awarding a win', () => {
  const game = duel();
  game.timer = .01; game.fighters[0].hp = 500;
  advance(game, .05);
  assert.equal(game.winner, 1);
  const draw = duel(); draw.timer = .01; advance(draw, .05);
  assert.equal(draw.winner, -1);
  assert.equal(draw.fighters[0].wins, 0);
});

test('training never ends and restores defeated opponent and energy', () => {
  const game = duel({ mode: 'training' });
  game.fighters[0].meter = 0; game.fighters[1].hp = 0;
  advance(game, .05);
  assert.equal(game.fighters[0].meter, 100);
  assert.equal(game.fighters[1].hp, 1000);
  assert.equal(game.phase, 'fight'); assert.equal(game.timer, 99);
});

test('AI moves and attacks without controlling player input', () => {
  const game = duel({ mode: 'ai', random: () => .5 });
  game.fighters[1].x = 1000;
  advance(game, 10);
  assert.ok(game.events.some(e => e.type === 'attack' && e.index === 1));
  assert.ok(game.fighters[0].hp < 1000);
  assert.equal(game.inputs[0].left, undefined);
});

test('running plays all six drawn frames, loops, and reverses when backing away', () => {
  const game = duel(), f = game.fighters[0];
  f.moving = 1;
  const forward = Array.from({ length: 6 }, (_, i) => {
    f.moveTime = (i + .1) / 12;
    return animationFor(f).frame;
  });
  assert.deepEqual(forward, [0, 1, 2, 3, 4, 5]);
  f.moveTime = .51;
  assert.equal(animationFor(f).frame, 0);
  f.moving = -1;
  f.moveTime = 1.1 / 12;
  assert.equal(animationFor(f).frame, 5);
  f.moving = 0;
  assert.equal(animationFor(f).clip, 'idle');
});

test('every attack plays six phases and impact frame matches the hit/release time', () => {
  for (const id of ['lubu', 'zhao']) for (const kind of ['light', 'heavy', 'finisher', 'skill']) {
    const game = duel({ player: id }), f = game.fighters[0];
    if (kind === 'finisher') { f.chain = 2; f.chainUntil = game.time + 1; }
    game.command(0, kind === 'finisher' ? 'heavy' : kind);
    const action = f.action, impact = kind === 'skill' && id === 'lubu' ? 4 : 3;
    const seen = new Set();
    for (let i = 0; i <= 200; i++) {
      action.elapsed = action.duration * i / 200;
      seen.add(attackFrame(action, id));
    }
    assert.equal(seen.size, 6, `${id} ${kind} needs six frames`);
    action.elapsed = action.windup;
    assert.equal(attackFrame(action, id), impact);
    const expected = kind === 'skill' ? 3 : kind === 'light' ? id === 'lubu' ? 0 : 1 : 2;
    if (id === 'zhao') {
      const clip = animationFor(f);
      assert.equal(clip.row * clip.columns + clip.frame, impact);
      assert.equal(clip.sheet, kind === 'skill' ? 'zhaoSkill' : kind === 'light' ? 'zhaoLight' : 'zhaoHeavy');
    } else assert.equal(animationFor(f).row, expected);
  }
});

test('animation time advances only while moving and freezes during pause and hit stop', () => {
  const game = duel(), f = game.fighters[0];
  game.setInput(0, { right: true }); advance(game, .15);
  assert.ok(f.moveTime > 0);
  const clock = f.moveTime;
  game.paused = true; advance(game, .2);
  assert.equal(f.moveTime, clock);
  game.paused = false; game.freeze = .3; advance(game, .1);
  assert.equal(f.moveTime, clock);
  game.freeze = 0; game.setInput(0, {}); advance(game, .02);
  assert.equal(f.moveTime, 0);
});

test('mounted animation uses six gallop frames and a separate row per fighter', () => {
  for (const id of ['lubu', 'zhao']) {
    const game = duel({ player: id }), f = game.fighters[0];
    f.ultimate = CHARACTERS[id].ultimateDuration; f.moving=1;
    const frames = Array.from({ length: 6 }, (_, i) => {
      f.mountTime = (i + .1) / 12;
      const clip = animationFor(f);
      return clip.row * clip.columns + clip.frame;
    });
    assert.equal(new Set(frames).size, 6);
    assert.equal(animationFor(f).sheet, id === 'lubu' ? 'lubuGallop' : 'zhaoGallop');
    if (id === 'lubu') assert.equal(animationFor(f).columns, 3);
  }
});

test('swing effect is emitted at impact, never during anticipation', () => {
  const game = duel();
  game.command(0, 'heavy'); advance(game, .18);
  assert.equal(game.events.filter(e => e.type === 'swing').length, 0);
  assert.equal(game.fighters[1].hp, 1000);
  advance(game, .1);
  assert.equal(game.events.filter(e => e.type === 'swing').length, 1);
  assert.equal(game.fighters[1].hp, 914);
  advance(game, .4);
  assert.equal(game.events.filter(e => e.type === 'swing').length, 1);
});

test('Lu Bu combo changes from horizontal sweep to rising slash and overhead finisher', () => {
  const game = duel(), f = game.fighters[0];
  game.command(0, 'light');
  assert.equal(f.action.variant, 'sweep');
  assert.equal(animationFor(f).row, 0);
  advance(game, .4); game.command(0, 'light');
  assert.equal(f.action.variant, 'rising');
  assert.equal(animationFor(f).row, 1);
  advance(game, .4); game.command(0, 'heavy');
  assert.equal(f.action.kind, 'finisher');
  assert.equal(f.action.variant, 'overhead');
  assert.equal(animationFor(f).row, 2);
  assert.equal(animationFor(f).sheet, 'lubuSlash');
});

test('mounted melee, skill, block and hurt all retain a complete rider-and-horse frame', () => {
  for (const id of ['lubu', 'zhao']) {
    for (const action of ['light', 'heavy', 'skill', 'block', 'hurt']) {
      const game = duel({ player: id }), f = game.fighters[0];
      f.ultimate = CHARACTERS[id].ultimateDuration;
      if (action === 'block') f.block = true;
      else if (action === 'hurt') f.stun = .3;
      else game.command(0, action);
      const clip = animationFor(f);
      assert.equal(clip.mounted, true, `${id} ${action} must stay mounted`);
      if (id === 'zhao') {
        assert.equal(clip.rows, 2); assert.equal(clip.columns, 3);
        assert.equal(clip.sheet, action === 'block' || action === 'hurt' ? 'zhaoGallop' : action === 'skill' ? 'zhaoMountedSkill' : 'zhaoMountedMelee');
      } else if (action === 'block' || action === 'hurt') {
        assert.equal(clip.sheet, 'lubuGallop');
        assert.equal(clip.rows, 2);
        assert.equal(clip.columns, 3);
      } else if (action === 'skill') {
        assert.equal(clip.sheet, 'lubuGodBow');assert.equal(clip.columns,3);assert.equal(clip.rows,2);
      } else {
        assert.equal(clip.sheet, action==='light'?'lubuHdMelee1':'lubuHdMelee2');assert.equal(clip.columns,3);
        assert.equal(clip.rows, 2);
        assert.equal(clip.row, action === 'skill' ? 1 : 0);
      }
    }
  }
});

test('all 26 fighters are playable; unknown player or opponent is rejected', () => {
  assert.equal(Object.keys(CHARACTERS).length, 26);
  assert.ok(['lubu', 'zhao', 'dianwei', 'machao'].every(id => CHARACTERS[id]));
  assert.equal(UPCOMING_CHARACTERS.length, 0);
  assert.throws(() => new Arena({ player: 'unknown' }), /not playable/);
  assert.throws(() => new Arena({ opponent: 'unknown' }), /not playable/);
  assert.match(ASSET_FILES.zhao, /support-v3/);
  assert.match(ASSET_FILES.zhaoRun, /run-v3/);
});

test('mounted arrows leave the rider bow height and aim down at a standing opponent', () => {
  const game = duel(), [a, b] = game.fighters;
  b.x = 950; a.meter = 100;
  game.command(0, 'ultimate'); advance(game, ULTIMATE_INTRO + .02);
  game.command(0, 'skill'); advance(game, .26);
  assert.equal(game.projectiles.length, 3);
  assert.ok(game.projectiles.every(p => p.originY < 326 && p.vy > 0));
  advance(game, 1);
  assert.ok(b.hp < 1000);
});

test('arrow tail originates exactly at the calibrated bow grip in both directions and in air', () => {
  for (const mounted of [false, true]) for (const face of [-1, 1]) for (const height of [0, 100]) {
    const game = duel(), f = game.fighters[0];
    f.face = face; f.y = height; f.ultimate = mounted ? 8 : 0;
    game.projectile(f);
    const p = game.projectiles[0], offset = muzzleOffset(f), angle = Math.atan2(p.vy, p.speed);
    assert.ok(Math.abs(p.originX - (f.x + offset.x)) < 1e-8);
    assert.ok(Math.abs(p.originY - (606 - height + offset.y)) < 1e-8);
    assert.ok(Math.abs((p.x - face * 110 * Math.cos(angle)) - p.originX) < 1e-8);
    assert.ok(Math.abs((p.y - 110 * Math.sin(angle)) - p.originY) < 1e-8);
    if (!mounted) assert.ok(Math.abs(p.originY - (606 - height - 249.4)) < 1e-8);
  }
});

test('all 676 selected matchups retain their fighters across round resets', () => {
  for (const player of Object.keys(CHARACTERS)) for (const opponent of Object.keys(CHARACTERS)) {
    const game = duel({ player, opponent });
    assert.deepEqual(game.fighters.map(f => f.id), [player, opponent]);
    assert.equal(game.fighters[0].maxHp, CHARACTERS[player].hp);
    game.nextRound();
    assert.deepEqual(game.fighters.map(f => f.id), [player, opponent]);
    assert.equal(game.fighters[1].hp, CHARACTERS[opponent].hp);
  }
});

test('Dian Wei claw rush moves forward, hits in melee, and creates no projectile', () => {
  const game = duel({ player: 'dianwei' }), [f, target] = game.fighters;
  assert.equal(f.hp, 1200);
  game.command(0, 'skill'); advance(game, .5);
  assert.ok(f.x > 500);
  assert.ok(target.hp < target.maxHp);
  assert.equal(game.projectiles.length, 0);
  assert.ok(f.cooldown > 3);
});

test('Dian Wei rage reduces incoming damage but does not grant immunity', () => {
  const game = duel({ player: 'dianwei' }), [f, target] = game.fighters;
  f.meter = 100; game.command(0, 'ultimate');
  advance(game, 3.5);
  game.command(0, 'light');
  assert.ok(f.action.duration < .32 && f.action.windup < .12);
  const before = target.hp; game.hit(f, target, 100);
  assert.equal(before - target.hp, 165);
  assert.equal(game.hit(target, f, 100), 'hit');
  assert.equal(f.hp, 1150);
  assert.notEqual(animationFor(f).sheet, 'mountedCombat');
});

test('Ma Chao ultimate rides through three passes, launches six javelins and dismounts', () => {
  const game = duel({ player: 'machao' }), f = game.fighters[0];
  f.meter = 100; game.command(0, 'ultimate');
  assert.equal(animationFor(f).sheet, 'machaoGallop');
  assert.equal(animationFor(f).mounted, true);
  advance(game, 4.5);
  assert.equal(game.events.filter(e => e.type === 'lanceVolley').length, 6);
  assert.equal(f.ultShots, 0);
  assert.equal(f.ultimate, 0);
});

test('new fighters have six-phase attack, skill and support animations', () => {
  for (const id of ['dianwei', 'machao']) {
    const game = duel({ player: id }), f = game.fighters[0];
    assert.equal(animationFor(f).row, 4);
    for (const action of ['light', 'heavy', 'skill']) {
      f.action = null; f.cooldown = 0; game.command(0, action);
      const phases = new Set();
      for (let i = 0; i <= 100; i++) { f.action.elapsed = f.action.duration * i / 100; phases.add(animationFor(f).frame); }
      assert.equal(phases.size, 6);
      assert.equal(animationFor(f).rows, 5);
    }
    f.action = null; f.block = true; assert.equal(animationFor(f).clip, 'guard');
    f.block = false; f.stun = .2; assert.equal(animationFor(f).clip, 'hurt');
  }
});

test('timeout compares health percentages when fighters have different maximum HP', () => {
  const game = duel({ player: 'dianwei', opponent: 'machao' });
  game.timer = .01; advance(game, .05);
  assert.equal(game.winner, -1);
});

test('AI can use each of the 26 fighters', () => {
  for (const opponent of Object.keys(CHARACTERS)) {
    const game = duel({ mode: 'ai', player: 'lubu', opponent, random: () => .5 });
    game.fighters[1].x = 1000; advance(game, 12);
    assert.ok(game.events.some(e => e.type === 'hit' && e.index === 1), opponent);
  }
});

test('new fighter frames keep their measured boot baseline on the floor without neighbouring rows', async () => {
  const { spriteGeometry } = await import('../src/animation.js');
  const { SPRITE_LAYOUT } = await import('../src/sprite-layout.js');
  for (const [sheet, layout] of Object.entries(SPRITE_LAYOUT)) {
    for (let row = 0; row < layout.frames.length; row++) {
      for (let frame = 0; frame < layout.frames[row].length; frame++) {
        const [top, end, ground] = layout.frames[row][frame];
        assert.ok(top < ground && ground <= end);
        const geometry = spriteGeometry({ sheet, row, frame, columns: layout.frames[row].length, rows: layout.frames.length });
        const bootY = geometry.offsetY + (ground - top) / (end - top) * geometry.heightPx;
        assert.ok(Math.abs(bootY) < 1e-9, `${sheet} ${row}:${frame} floats`);
        if (row) assert.equal(top, layout.frames[row - 1][frame][1]);
      }
    }
  }
  // Idle boots were formerly 59px / 40px above the floor.
  assert.equal(SPRITE_LAYOUT.machaoAnimation.frames[4][0][2], 1101);
  assert.equal(SPRITE_LAYOUT.dianweiAnimation.frames[4][0][2], 1111);
});

test('Ma Chao javelin stays attached to the grounded release pose in air and both directions', () => {
  for (const face of [-1, 1]) {
    const game = duel({ player: 'machao' }), f = game.fighters[0];
    f.face = face; f.y = 75;
    const offset = muzzleOffset(f);
    const geometry = spriteGeometry({ sheet: 'machaoAnimation', columns: 6, rows: 5, row: 3, frame: 3 });
    const gripY = (3 + CHARACTERS.machao.muzzle.foot[1]) / 5;
    assert.ok(Math.abs(offset.y - (geometry.offsetY +
      (gripY - geometry.top) / geometry.height * geometry.heightPx)) < 1e-9);
    assert.equal(offset.x * face, (CHARACTERS.machao.muzzle.foot[0] - .47) * 430);
  }
});

test('all new fighter skills cause damage at their intended distance and enforce cooldown', () => {
  for (const id of Object.keys(CHARACTERS).filter(id => CHARACTERS[id].combat)) {
    const game = duel({ player: id }), [f, target] = game.fighters;
    const skill = CHARACTERS[id].combat.skill;
    target.x = f.x + (skill.type === 'projectile' ? 440 : skill.type === 'rush' ? 280 : 170);
    assert.equal(game.command(0, 'skill'), true, `${id} cannot cast`);
    advance(game, 1.3);
    assert.ok(target.hp < target.maxHp, `${id} skill did not hit`);
    assert.ok(f.cooldown > 0, `${id} cooldown missing`);
    assert.equal(game.command(0, 'skill'), false, `${id} bypasses cooldown`);
  }
});

test('new ultimates consume meter, emit their configured pulse count, and expire', () => {
  for (const [id, c] of Object.entries(CHARACTERS).filter(([, c]) => c.combat)) {
    const game = duel({ player: id }), f = game.fighters[0];
    f.meter = 100;
    assert.equal(game.command(0, 'ultimate'), true, id);
    assert.equal(f.meter, 0);
    assert.equal(game.command(0, 'ultimate'), false);
    let pulses = 0;
    for (let i = 0; i < Math.ceil((c.ultimateDuration + ULTIMATE_INTRO + 2) * 120); i++) {
      game.step(1 / 120);
      pulses += game.drainEvents().filter(e => e.type === 'ultimatePulse').length;
    }
    assert.equal(pulses, ultimateSpec(id,c).shots, `${id} pulse count`);
    assert.equal(f.ultimate, 0, `${id} ultimate never ends`);
  }
});

test('ice slows on a clean hit, but guarding prevents the slow', () => {
  for (const block of [false, true]) {
    const game = duel({ player: 'aobing' }), [f, target] = game.fighters;
    target.x = 920;
    game.setInput(1, { block });
    game.command(0, 'skill'); advance(game, .8);
    assert.equal(target.slow > 0, !block);
    if (!block) {
      const x = target.x; game.setInput(1, { right: true }); advance(game, .2);
      assert.ok(target.x - x < CHARACTERS[target.id].speed * .2 * .9);
    }
  }
});

test('Wukong changes sides with a real hit; fortress armor reduces damage without immunity', () => {
  const game = duel({ player: 'wukong', opponent: 'tiefutu' }), [f, target] = game.fighters;
  game.command(0, 'skill'); advance(game, .35);
  assert.ok(f.x > target.x); assert.equal(f.face, -1); assert.ok(target.hp < target.maxHp);
  f.action = null; f.ultimate = 0; target.meter = 100; target.stun = 0;
  game.command(1, 'ultimate');
  const hp = target.hp; game.hit(f, target, 100);
  const loss = hp - target.hp;
  assert.ok(loss > 0 && loss < 40);
});

test('every new fighter has dedicated run, attacks, supports and ultimate frames, including mounts', () => {
  for (const [id, c] of Object.entries(CHARACTERS).filter(([, c]) => c.atlas)) {
    const game = duel({ player: id }), f = game.fighters[0];
    const idle = animationFor(f); assert.equal(idle.sheet, id==='guanyu'?'guanHdSupport':id==='yuefei'?'yueHdSupport':c.atlas); assert.equal(idle.row,['guanyu','yuefei'].includes(id)?0:4);
    f.moving = 1; f.moveTime = .3; assert.equal(animationFor(f).row,['guanyu','yuefei'].includes(id)?1:0);
    f.moving = 0; f.meter = 100; game.command(0, 'ultimate');
    const ult = animationFor(f); assert.equal(ult.row,id==='yuefei'?0:5); assert.equal(Boolean(ult.mounted), Boolean(c.mountedUltimate));
  }
});

test('new projectile bodies start at their muzzle rather than jumping a whole arrow length ahead', () => {
  for (const [kind, length] of Object.entries({ ring: 49, orb: 49, wind: 40, crescent: 49, ice: 55, missile: 58, beam: 150, sword: 90, feather: 90 })) {
    for (const face of [-1, 1]) {
      const game = duel({ player: 'baiqi' }), f = game.fighters[0]; f.face = face;
      game.projectile(f, false, 0, 80, { kind });
      const p = game.projectiles[0], angle = Math.atan2(p.vy, p.speed);
      assert.ok(Math.abs(p.x - face * length * Math.cos(angle) - p.originX) < 1e-8, kind);
      assert.ok(Math.abs(p.y - length * Math.sin(angle) - p.originY) < 1e-8, kind);
    }
  }
});

test('all 20 new fighters ship real transparent PNG atlases and calibrated six-by-six layouts', async () => {
  const { readFileSync } = await import('node:fs');
  const { EXTENDED_LAYOUT } = await import('../src/extended-layout.js');
  const fighters = Object.entries(CHARACTERS).filter(([, c]) => c.atlas);
  assert.equal(fighters.length, 20);
  assert.equal(Object.keys(EXTENDED_LAYOUT).length, 20);
  for (const [id, c] of fighters) {
    const png = readFileSync(new URL(`../assets/${ASSET_FILES[c.atlas]}.png`, import.meta.url));
    assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], id);
    const { SPRITE_LAYOUT } = await import('../src/sprite-layout.js');
    const layout = SPRITE_LAYOUT[c.atlas];
    assert.equal(png.readUInt32BE(16), layout.width, `${id} width`);
    assert.equal(png.readUInt32BE(20), layout.height, `${id} height`);
    assert.equal(png[25], 6, `${id} must have an RGBA atlas`);
    assert.equal(layout.frames.length, 6);
    assert.ok(layout.frames.every(row => row.length === 6));
    for (let row = 0; row < 6; row++) for (let frame = 0; frame < 6; frame++) {
      const [top, end, ground] = layout.frames[row][frame];
      const geometry = spriteGeometry({ sheet: c.atlas, columns: 6, rows: 6, row, frame,
        mounted: row === 5 && c.mountedUltimate });
      assert.ok(Math.abs(geometry.offsetY + (ground - top) / (end - top) * geometry.heightPx) < 1e-8, `${id} ground ${row}:${frame}`);
    }
  }
});

test('Zhao Yun high-resolution sheets provide six 512px poses for all eight movement/combat states', async () => {
  const { readFileSync } = await import('node:fs');
  const { ZHAO_LAYOUT } = await import('../src/zhao-layout.js');
  const expected = ['zhaoRun', 'zhaoLight', 'zhaoHeavy', 'zhaoSkill', 'zhaoSupport', 'zhaoGallop', 'zhaoMountedMelee', 'zhaoMountedSkill'];
  assert.deepEqual(Object.keys(ZHAO_LAYOUT), expected);
  for (const key of expected) {
    const png = readFileSync(new URL(`../assets/${ASSET_FILES[key]}.png`, import.meta.url));
    assert.equal(png[25], 6, `${key} must retain alpha`);
    assert.ok(png.readUInt32BE(16) / 3 >= 512, `${key} horizontal detail`);
    assert.ok(png.readUInt32BE(20) / 2 >= 512, `${key} vertical detail`);
    assert.equal(ZHAO_LAYOUT[key].frames.flat().length, 6);
  }
  const game = duel({ player: 'zhao' }), f = game.fighters[0];
  assert.equal(animationFor(f).sheet, 'zhaoSupport');
  f.block = true; assert.equal(animationFor(f).frame, 1);
  f.block = false; f.y = 80; f.vy = 100;
  const jump = animationFor(f); assert.equal(jump.row * jump.columns + jump.frame, 3);
  f.vy = -100;
  const fall = animationFor(f); assert.equal(fall.row * fall.columns + fall.frame, 4);
});

test('Zhao dragon release stays aligned with the new foot and mounted source baselines', async () => {
  const { ZHAO_LAYOUT } = await import('../src/zhao-layout.js');
  for (const mounted of [false, true]) for (const face of [-1, 1]) {
    const game = duel({ player: 'zhao' }), f = game.fighters[0];
    f.face = face; f.y = 60; f.ultimate = mounted ? 2 : 0;
    game.command(0, 'skill'); f.action.elapsed = f.action.windup;
    const clip = animationFor(f), layout = ZHAO_LAYOUT[clip.sheet], geometry = spriteGeometry(clip);
    assert.equal(clip.row * clip.columns + clip.frame, 3);
    const [top, end] = layout.frames[clip.row][clip.frame];
    const [, v] = CHARACTERS.zhao.muzzle[mounted ? 'mounted' : 'foot'];
    const sourceY = (clip.row + v) * layout.height / clip.rows;
    const expected = geometry.offsetY + (sourceY - top) / (end - top) * geometry.heightPx;
    const muzzle = muzzleOffset(f);
    assert.ok(Math.abs(muzzle.y - expected) < 1e-8);
    game.projectile(f, true);
    assert.ok(Math.abs(game.projectiles[0].originY - (606 - f.y + expected)) < 1e-8);
  }
});

test('all 26 fighters accept four rapid J taps and deliver four different chained hits', () => {
  for (const id of Object.keys(CHARACTERS)) {
    for (const index of [0, 1]) {
      const game = duel({ player: id, opponent: id }), a = game.fighters[index], b = game.fighters[1-index];
      a.x = index ? 675 : 500; b.x = index ? 500 : 675;
      for (let n = 0; n < 4; n++) assert.equal(game.command(index, 'light'), true, `${id}: tap ${n}`);
      assert.equal(game.command(index, 'light'), false, 'queue cannot exceed four attacks');
      advance(game, 2);
      const attacks = game.drainEvents().filter(e => e.type === 'attack');
      assert.deepEqual(attacks.map(e => e.comboStep), [1,2,3,4], id);
      assert.equal(new Set(attacks.map(e => e.name)).size, 4, id);
      assert.equal(a.combo, 4, id);
      assert.equal(b.hp, b.maxHp - [48,48,64,105].reduce((sum,n) => sum + Math.round(n * CHARACTERS[id].damage), 0), id);
      assert.equal(a.chain, 0); assert.deepEqual(a.buffered, []);
      assert.equal(game.command(index, 'light'), true); assert.equal(a.action.comboStep, 1);
    }
  }
});

test('combo timeout and interruption reset chain and discard queued attacks', () => {
  const game = duel(), a = game.fighters[0], b = game.fighters[1];
  game.command(0, 'light'); advance(game, 1.2);
  game.command(0, 'light'); assert.equal(a.action.comboStep, 1);
  game.command(0, 'light'); game.command(0, 'light');
  game.hit(b, a, 20);
  assert.deepEqual(a.buffered, []); assert.equal(a.chain, 0);
  advance(game, .4); assert.equal(a.action, null);
  game.command(0, 'light'); assert.equal(a.action.comboStep, 1);
});

test('J J L buffers one skill, respects cooldown and ends the normal chain', () => {
  const game = duel(), a = game.fighters[0];
  game.command(0, 'light');
  assert.equal(game.command(0, 'skill'), false, 'need two J before skill route');
  game.command(0, 'light');
  assert.equal(game.command(0, 'skill'), true);
  assert.equal(game.command(0, 'light'), false, 'cannot queue attacks past the skill');
  advance(game, 1.5);
  assert.deepEqual(game.drainEvents().filter(e => e.type === 'attack').map(e => e.kind), ['light','light','skill']);
  assert.ok(a.cooldown > 0);
  game.command(0, 'light'); game.command(0, 'light');
  assert.equal(game.command(0, 'skill'), false);
});

import { fighterStats, fighterGuide, radarMarkup } from '../src/fighter-info.js';
test('six radar axes and skill descriptions use actual fighter configuration', () => {
  for (const [id, c] of Object.entries(CHARACTERS)) {
    const stats = fighterStats(id), guide = fighterGuide(id);
    assert.deepEqual(stats.map(s => s.raw), [c.hp,c.damage,c.speed,205+c.reach,c.cooldown,c.ultimateDuration]);
    assert.ok(stats.every(s => s.score > 0 && s.score <= 1));
    assert.equal(guide.combo.length, 4); assert.equal(new Set(guide.combo).size, 4);
    assert.equal(guide.skill.name, c.skill); assert.equal(guide.skill.cooldown, c.cooldown);
    assert.equal(guide.ultimate.duration, c.ultimateDuration); assert.ok(guide.skill.detail); assert.ok(guide.ultimate.detail);
    assert.ok(radarMarkup(id,'player').includes(c.name));
    if (c.combat?.skill.damage) assert.ok(guide.skill.detail.includes(String(Math.round(c.combat.skill.damage * c.damage))));
  }
  assert.ok(fighterStats('weiyuan')[4].score > fighterStats('jihu')[4].score);
});

test('four J attacks select four different drawn clips for every fighter and mount', async () => {
  const { COMBO_LAYOUT } = await import('../src/combo-layout.js');
  const { readFileSync } = await import('node:fs');
  assert.equal(Object.keys(COMBO_LAYOUT).length, 28);
  for (const [key, layout] of Object.entries(COMBO_LAYOUT)) {
    const png = readFileSync(new URL(`../assets/${ASSET_FILES[key]}.png`, import.meta.url));
    assert.equal(png[25], 6, `${key}: alpha`);
    assert.equal(png.readUInt32BE(16), layout.width); assert.equal(png.readUInt32BE(20), layout.height);
    assert.ok(layout.size > 0 && layout.size < 1300);
  }
  for (const [id, c] of Object.entries(CHARACTERS)) for (const mounted of c.mountedUltimate && id !== 'machao' ? [false,true] : [false]) {
    const game = duel({ player:id }), f=game.fighters[0];
    if (mounted) f.ultimate = 8;
    const clips=[];
    for (let step=1; step<=4; step++) {
      f.action=null; f.buffered=[];
      game.command(0,'light'); f.action.elapsed=f.action.windup;
      const clip=animationFor(f);
      clips.push(`${clip.sheet}:${clip.row}:${clip.frame}`);
      if (step >= (mounted?2:3)) {
        assert.equal(clip.sheet,['fenrir','nemesis'].includes(id)?`${id}Melee${step}`:id==='guanyu'&&!mounted?`guanHdMelee${step}`:id==='yuefei'?`yueHdCombo${step}`:id==='lubu'&&mounted?`lubuHdMelee${step}`:`${id}${mounted?'Mounted':''}Combo`);
        assert.equal(Boolean(clip.mounted), mounted);
        const poses=new Set();
        for (let i=0;i<6;i++) {
          f.action.elapsed=i<3?f.action.windup*(i+.25)/3:f.action.windup+(f.action.duration-f.action.windup)*(i-3+.25)/3;
          const pose=animationFor(f); poses.add(`${pose.row}:${pose.frame}`);
        }
        assert.equal(poses.size,6,`${id} step ${step}: distinct drawn poses`);
      }
    }
    assert.equal(new Set(clips).size,4,`${id} ${mounted}: no repeated attack clip`);
  }
});

test('ultimate intro freezes both fighters, projectiles, round clock and commands; pause freezes intro', () => {
  const game=duel(), [a,b]=game.fighters;
  a.meter=100; game.projectile(b); const shotX=game.projectiles[0].x,timer=game.timer,time=game.time;
  assert.equal(game.command(0,'ultimate'),true);
  const position=[a.x,b.x]; game.setInput(1,{right:true});
  advance(game,.3);
  assert.equal(game.timer,timer);assert.equal(game.time,time);assert.deepEqual([a.x,b.x],position);
  assert.equal(game.projectiles[0].x,shotX);assert.equal(a.ultimate,8);
  assert.equal(game.command(0,'light'),false);assert.equal(game.command(1,'ultimate'),false);assert.equal(game.command(1,'jump'),false);
  const intro=game.cinematic.elapsed;game.paused=true;advance(game,1);assert.equal(game.cinematic.elapsed,intro);
  game.paused=false;advance(game,.4);assert.equal(game.cinematic,null);assert.equal(a.ultIntro,null);
  assert.equal(game.command(0,'light'),true);
});

test('all 23 offensive ultimates autonomously wind up, release their configured attacks and recover on either side', () => {
  for(const [id,c] of Object.entries(CHARACTERS)){
    if(id==='lubu')continue;
    for(const index of [0,1]){
      const game=duel({player:id,opponent:id}), f=game.fighters[index],other=game.fighters[1-index];f.meter=100;
      assert.equal(game.command(index,'ultimate'),true,id);
      advance(game,ULTIMATE_INTRO+.02);
      const hp=other.hp;
      advance(game,.11);
      assert.ok(f.ultCast,`${id} missing windup`);assert.equal(other.hp,hp,`${id} damaged before contact`);
      assert.equal(game.command(index,'light'),false,`${id} bypassed cast lock`);
      advance(game,c.ultimateDuration+3);
      const events=game.drainEvents(), impacts=events.filter(e=>e.type==='ultimateImpact');
      const spec=ultimateSpec(id,c);
      assert.equal(impacts.length,spec.shots,`${id} releases`);
      assert.equal(impacts.filter(e=>e.final).length,1,`${id} finisher`);
      assert.ok(other.hp<other.maxHp,`${id} no real attack damage`);
      assert.equal(f.ultCast,null);assert.equal(f.ultShots,0);assert.equal(f.ultimate,0);
      assert.ok(Number.isFinite(f.x)&&Number.isFinite(other.hp));
    }
  }
});

test('an unguarded hit interrupts unmounted offensive ultimates without refund', () => {
  for(const id of Object.keys(CHARACTERS).filter(id=>!CHARACTERS[id].mountedUltimate)){
    const game=duel({player:id}),[f,other]=game.fighters;f.meter=100;
    game.command(0,'ultimate');advance(game,ULTIMATE_INTRO+.12);
    assert.ok(f.ultCast && !f.ultCast.triggered,id);
    assert.equal(game.hit(other,f,1),'hit');assert.equal(f.ultimate,0);assert.equal(f.ultCast,null);assert.equal(f.ultShots,0);
    advance(game,2);
    assert.equal(game.drainEvents().filter(e=>e.type==='ultimateImpact').length,0,id);
    assert.equal(game.command(0,'light'),true,id);assert.ok(f.meter<100,id);
  }
});

test('God Mode remains player-controlled without an automatic damage combo and starts after summon', () => {
  const game=duel(),[f,other]=game.fighters;f.meter=100;
  game.command(0,'ultimate');advance(game,ULTIMATE_INTRO+.02);
  assert.equal(f.ultShots,0);assert.equal(f.ultCast,null);assert.ok(f.ultimate>7.95);
  advance(game,1);assert.equal(other.hp,other.maxHp);
  assert.equal(game.command(0,'light'),true);
  advance(game,.2);assert.ok(other.hp<other.maxHp);
});

test('guard reduces an entire ultimate to chip and prevents final launch; leaving area range evades all pulses', () => {
  for(const id of ['dianwei','zhao','baiqi','niumowang','huanci']){
    const game=duel({player:id}),[f,other]=game.fighters;
    game.setInput(1,{block:true});advance(game,.02);f.meter=100;game.command(0,'ultimate');
    advance(game,CHARACTERS[id].ultimateDuration+ULTIMATE_INTRO+3);
    assert.ok(other.hp>other.maxHp*.75,`${id} guard failed`);assert.equal(other.y,0);assert.equal(other.vy,0);
    assert.equal(game.events.filter(e=>e.type==='hit').length,0,id);
  }
  const game=duel({player:'niumowang'}),[f,other]=game.fighters;
  other.x=1100;f.meter=100;game.command(0,'ultimate');advance(game,10);
  assert.equal(other.hp,other.maxHp);
});

test('rush ultimate travels through space before contact and lightning locks its warned position', () => {
  const game=duel({player:'guanyu'}),[f,other]=game.fighters;other.x=1120;f.meter=100;
  game.command(0,'ultimate');advance(game,ULTIMATE_INTRO+.11);const before=f.x;
  game.step(1/120);assert.ok(f.x>before && f.x-before<25,'rush teleported');assert.equal(other.hp,other.maxHp);
  const storm=duel({player:'wenzhong'}),[caster,target]=storm.fighters;caster.meter=100;
  storm.command(0,'ultimate');advance(storm,ULTIMATE_INTRO+.12);
  const lock=caster.ultCast.spec.targetX;target.x=lock+180;advance(storm,.35);
  const thunder=storm.events.find(e=>e.type==='thunder');assert.equal(thunder.x,lock);
  assert.equal(target.hp,target.maxHp,'thunder followed dodge after telegraph');
});

test('Ma Chao crosses the opponent, reverses direction, and releases exactly six rack spears', () => {
  for(const index of [0,1]){
    const game=duel({player:'machao',opponent:'machao'}),f=game.fighters[index],other=game.fighters[1-index];
    f.meter=100;const startSide=Math.sign(other.x-f.x),facings=[],sides=[],inventory=[6];
    game.command(index,'ultimate');
    for(let i=0;i<650;i++){
      game.step(1/120);
      for(const event of game.drainEvents()){
        if(event.type==='ultimateImpact'){facings.push(f.face);sides.push(Math.sign(other.x-f.x));}
        if(event.type==='lanceVolley')inventory.push(event.remaining);
      }
    }
    assert.deepEqual(facings,[startSide,-startSide,startSide]);
    assert.deepEqual(sides,[startSide,-startSide,startSide]);
    assert.deepEqual(inventory,[6,5,4,3,2,1,0]);
    assert.equal(f.ultSpears,0);assert.equal(f.ultimate,0);assert.equal(f.ultCast,null);
    assert.equal(game.command(index,'light'),true,'manual attacks restore on foot');
    assert.equal(Boolean(animationFor(f).mounted),false);
  }
});

test('Ma Chao keeps horse and spear inventory when hit; both edge positions remain finite', () => {
  const game=duel({player:'machao'}),[f,other]=game.fighters;f.meter=100;
  game.command(0,'ultimate');advance(game,ULTIMATE_INTRO+.12);game.hit(other,f,1);
  assert.equal(f.ultSpears,6);assert.ok(f.ultimate>0);assert.ok(f.ultCast);assert.equal(animationFor(f).mounted,true);
  for(const edge of [110,1170]){
    const edgeGame=duel({player:'machao'}),[rider,target]=edgeGame.fighters;
    target.x=edge;rider.x=edge===110?700:500;rider.meter=100;
    edgeGame.command(0,'ultimate');advance(edgeGame,7);
    assert.ok(Number.isFinite(rider.x)&&rider.x>=110&&rider.x<=1170);
    assert.equal(rider.ultCast,null);assert.equal(rider.ultSpears,0);assert.equal(rider.ultimate,0);
  }
});

test('new ultimate art ships five RGBA HD sheets with grounded whole-body crops', async () => {
  const { ULTIMATE_LAYOUT }=await import('../src/ultimate-layout.js');
  const {readFileSync}=await import('node:fs');
  assert.deepEqual(Object.keys(ULTIMATE_LAYOUT),['lubuSummon','lubuGallop','lubuGodBow','machaoGallop','machaoCharge']);
  const {SPRITE_LAYOUT}=await import('../src/sprite-layout.js');
  for(const key of Object.keys(ULTIMATE_LAYOUT)){
    const layout=SPRITE_LAYOUT[key];
    const png=readFileSync(new URL(`../assets/${ASSET_FILES[key]}.png`,import.meta.url));
    assert.equal(png[25],6);assert.equal(png.readUInt32BE(16),1536);assert.equal(png.readUInt32BE(20),1024);
    assert.equal(layout.frames.flat().length,6);
    for(let row=0;row<2;row++)for(let frame=0;frame<3;frame++){
      const geometry=spriteGeometry({sheet:key,mounted:true,columns:3,rows:2,row,frame});
      const [top,end,ground]=layout.frames[row][frame];
      assert.ok(Math.abs(geometry.offsetY+(ground-top)/(end-top)*geometry.heightPx)<1e-8,`${key} floating`);
    }
  }
});

test('Lu Bu summon animates all six new poses; God Mode bow releases on its drawn release frame', () => {
  const game=duel(),f=game.fighters[0];f.meter=100;game.command(0,'ultimate');
  const poses=[];
  for(let i=0;i<6;i++){
    f.ultIntro.elapsed=ULTIMATE_INTRO*(i+.25)/6;
    const clip=animationFor(f);assert.equal(clip.sheet,'lubuSummon');assert.equal(clip.mounted,true);
    poses.push(clip.row*clip.columns+clip.frame);
  }
  assert.deepEqual(poses,[0,1,2,3,4,5]);
  advance(game,ULTIMATE_INTRO+.02);assert.equal(game.command(0,'skill'),true);
  f.action.elapsed=f.action.windup;
  const clip=animationFor(f);assert.equal(clip.sheet,'lubuGodBow');assert.equal(clip.row*clip.columns+clip.frame,3);
  assert.equal(attackFrame(f.action,'lubu'),4,'foot bow keeps its original release frame');
});

test('every offensive ultimate animates six different drawn poses through each attack', () => {
  for(const id of Object.keys(CHARACTERS).filter(id=>id!=='lubu')){
    const game=duel({player:id}),f=game.fighters[0];f.meter=100;game.command(0,'ultimate');advance(game,ULTIMATE_INTRO+.12);
    const cast=f.ultCast,poses=new Set();assert.ok(cast,id);
    for(let i=0;i<6;i++){
      cast.elapsed=i<3?cast.windup*(i+.25)/3:cast.windup+(cast.duration-cast.windup)*(i-3+.25)/3;
      const clip=animationFor(f);poses.add(`${clip.sheet}:${clip.row}:${clip.frame}`);
      assert.equal(Boolean(clip.mounted),Boolean(CHARACTERS[id].mountedUltimate),id);
    }
    assert.equal(poses.size,6,id);
  }
});

test('round reset clears pending ultimate, mount, spear rack, cinematic and projectiles', () => {
  const game=duel({player:'machao'}),f=game.fighters[0];f.meter=100;game.command(0,'ultimate');
  game.endRound();assert.equal(game.cinematic,null);assert.equal(f.ultIntro,null);assert.equal(f.ultShots,0);assert.equal(f.ultSpears,0);assert.equal(f.ultimate,0);assert.equal(f.ultCast,null);
  game.nextRound();assert.equal(game.projectiles.length,0);assert.equal(game.fighters[0].ultStep,0);
});

test('charged beam aims at the warned height so jumping after aim lock can evade it', () => {
  const game=duel({player:'huanci'}),[f,target]=game.fighters;
  target.x=900;f.meter=100;game.command(0,'ultimate');advance(game,ULTIMATE_INTRO+.12);
  const aimY=f.ultCast.spec.targetY;
  advance(game,.57);assert.equal(game.command(1,'jump'),true);
  advance(game,.6);
  assert.equal(target.hp,target.maxHp,'beam tracked the dodge');
  assert.equal(aimY,606-155);
});

test('mounted bow hits at point blank without moving its visible muzzle behind the bow', () => {
  for(const face of [-1,1]){
    const game=duel(),[f,target]=game.fighters;
    f.x=face===1?500:700;target.x=f.x+face*100;f.face=face;target.face=-face;f.ultimate=8;
    game.command(0,'skill');advance(game,.7);
    assert.ok(target.hp<target.maxHp,`point blank ${face}`);
    assert.ok(game.events.some(e=>e.type==='projectile'));
  }
});

test('mounted ultimates take damage but preserve their mount, duration, pending cast and inventory', () => {
  for(const id of ['zhao','machao','guanyu','whitetiger'])for(const index of [0,1]){
    const game=duel({player:id,opponent:id}),rider=game.fighters[index],attacker=game.fighters[1-index];
    rider.meter=100;game.command(index,'ultimate');advance(game,ULTIMATE_INTRO+.12);
    const duration=rider.ultimate,cast=rider.ultCast,remaining=rider.ultShots,spears=rider.ultSpears,hp=rider.hp;
    assert.equal(game.hit(attacker,rider,30,{stun:.08,knock:0}),'hit');
    assert.equal(rider.hp,hp-Math.round(30*CHARACTERS[id].damage),id);assert.equal(rider.ultimate,duration,id);
    assert.equal(rider.ultCast,cast);assert.equal(rider.ultShots,remaining);assert.equal(rider.ultSpears,spears);
    assert.equal(animationFor(rider).mounted,true);assert.ok(rider.stun>0);
    const elapsed=cast.elapsed;game.freeze=0;game.step(1/120);assert.equal(cast.elapsed,elapsed,'hit reaction pauses casting');
    advance(game,.5);assert.ok(game.events.some(e=>e.type==='ultimateImpact'),`${id} never resumes`);
    assert.equal(game.events.some(e=>e.type==='ultimateInterrupted'),false,id);
  }
});

test('melee and projectile finishers cannot launch a living rider off their mount; KO still ends it', () => {
  for(const id of ['zhao','machao','guanyu','whitetiger']){
    const game=duel({opponent:id}),[attacker,rider]=game.fighters;
    rider.ultimate=5;
    game.special(attacker,rider,{type:'area',range:400,damage:1,finisher:true,knock:0});
    assert.equal(rider.vy,0,id);assert.equal(animationFor(rider).mounted,true);
    game.projectile(attacker,false,0,1,{kind:'arrow',finisher:true,knock:0});advance(game,.1);
    assert.equal(rider.vy,0,id);assert.equal(animationFor(rider).mounted,true);
    attacker.chain=3;attacker.chainUntil=game.time+1;game.command(0,'light');advance(game,.35);
    assert.equal(rider.vy,0,id);assert.equal(animationFor(rider).mounted,true);
    rider.hp=1;game.hit(attacker,rider,100);assert.equal(rider.hp,0);assert.equal(rider.ultimate,0);
    assert.equal(rider.ultCast,null);assert.equal(rider.ultShots,0);assert.equal(rider.ultSpears,0);
  }
});

test('HD registry provides 22 six-pose RGBA clips at 512px per source cell', async () => {
  const {HD_FILES,HD_FIGHTER_KEYS}=await import('../src/hd-roster.js');
  const {HD_LAYOUT}=await import('../src/hd-layout.js');const {readFileSync}=await import('node:fs');
  assert.equal(Object.keys(HD_FILES).length,22);assert.equal(Object.keys(HD_LAYOUT).length,15);
  assert.equal(HD_FIGHTER_KEYS.yuefei.length,8);assert.equal(HD_FIGHTER_KEYS.lubu.length,7);
  for(const key of Object.keys(HD_FILES)){
    const { SPRITE_LAYOUT } = await import('../src/sprite-layout.js');
    const png=readFileSync(new URL(`../assets/${ASSET_FILES[key]}.png`,import.meta.url)),layout=SPRITE_LAYOUT[key];
    assert.equal(png[25],6,key);assert.equal(png.readUInt32BE(16)/3,512,key);assert.equal(png.readUInt32BE(20)/2,512,key);
    assert.equal(layout.frames.flat().length,6,key);
    for(let row=0;row<2;row++)for(let frame=0;frame<3;frame++){
      const geometry=spriteGeometry({sheet:key,mounted:key.startsWith('lubu'),columns:3,rows:2,row,frame});
      const [top,end,ground]=layout.frames[row][frame];
      assert.ok(Math.abs(geometry.offsetY+(ground-top)/(end-top)*geometry.heightPx)<1e-8,`${key} floats`);
    }
  }
});

test('Yue Fei uses the corrected HD model for support, movement, four attacks, skill and ultimate', () => {
  const game=duel({player:'yuefei'}),f=game.fighters[0];
  assert.equal(animationFor(f).sheet,'yueHdSupport');f.block=true;assert.equal(animationFor(f).frame,1);f.block=false;
  f.stun=.1;assert.equal(animationFor(f).frame,2);f.stun=0;
  f.y=20;f.vy=100;assert.equal(animationFor(f).row*3+animationFor(f).frame,3);f.vy=-100;assert.equal(animationFor(f).row*3+animationFor(f).frame,4);f.y=0;
  f.moving=1;const running=new Set();for(let i=0;i<6;i++){f.moveTime=(i+.25)/12;const pose=animationFor(f);running.add(`${pose.row}:${pose.frame}`);assert.equal(pose.sheet,'yueHdRun');}assert.equal(running.size,6);f.moving=0;
  for(let step=1;step<=4;step++){
    f.action=null;game.command(0,'light');assert.equal(animationFor(f).sheet,['yueHdLight','yueHdHeavy','yueHdCombo3','yueHdCombo4'][step-1]);
  }
  f.action=null;f.chain=0;f.cooldown=0;game.command(0,'skill');assert.equal(animationFor(f).sheet,'yueHdSkill');
  f.action=null;f.meter=100;game.command(0,'ultimate');assert.equal(animationFor(f).sheet,'yueHdUltimate');
});

test('all 26 fighters use distinct optimized original portraits instead of package photographs',async()=>{
  const {readFileSync,statSync}=await import('node:fs');const paths=new Set();
  for(const [id,c] of Object.entries(CHARACTERS)){
    assert.equal(c.boxart,['fenrir','nemesis'].includes(id)?`assets/portraits/crossover/${id}.webp`:id==='zhao'?'assets/portraits/v18/zhao-horse.webp':`assets/portraits/v17/${id}.webp`);paths.add(c.boxart);
    const path=new URL(`../${c.boxart}`,import.meta.url),bytes=readFileSync(path);
    assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
    assert.ok(statSync(path).size<700000,`${id} portrait exceeds download budget`);
  }
  assert.equal(paths.size,26);
});

test('Guan Yu HD preserves visible whole-body crops, six-frame motions and mounted ultimate routing',async()=>{
  const {SPRITE_LAYOUT}=await import('../src/sprite-layout.js');const game=duel({player:'guanyu'}),f=game.fighters[0];
  assert.equal(animationFor(f).sheet,'guanHdSupport');f.block=true;assert.equal(animationFor(f).frame,1);f.block=false;f.stun=.2;assert.equal(animationFor(f).frame,2);f.stun=0;
  for(const vy of [100,-100]){f.y=20;f.vy=vy;const pose=animationFor(f);assert.equal(pose.row*3+pose.frame,vy>0?3:4);}f.y=0;
  f.moving=1;const run=new Set();for(let i=0;i<6;i++){f.moveTime=(i+.25)/12;const pose=animationFor(f);assert.equal(pose.sheet,'guanHdRun');run.add(`${pose.row}:${pose.frame}`);}assert.equal(run.size,6);f.moving=0;
  for(let step=1;step<=4;step++){
    f.action=null;game.command(0,'light');const frames=new Set();
    for(let i=0;i<6;i++){f.action.elapsed=i<3?f.action.windup*(i+.25)/3:f.action.windup+(f.action.duration-f.action.windup)*(i-3+.25)/3;const pose=animationFor(f);assert.equal(pose.sheet,`guanHdMelee${step}`);frames.add(`${pose.row}:${pose.frame}`);const layout=SPRITE_LAYOUT[pose.sheet],[top,end,ground]=layout.frames[pose.row][pose.frame];assert.ok(top<ground&&ground<=end);assert.equal(layout.width/3,512);}
    assert.equal(frames.size,6);
  }
  f.action=null;f.buffered=[];f.cooldown=0;game.command(0,'skill');assert.equal(animationFor(f).sheet,'guanHdSkill');f.action=null;f.meter=100;game.command(0,'ultimate');assert.equal(animationFor(f).mounted,true);assert.equal(animationFor(f).sheet,'guanyuAnimation');
});
