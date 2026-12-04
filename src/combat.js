import { DIFFICULTIES } from './solo-content.js?v=crossover21';
export const WIDTH = 1280, HEIGHT = 720, FLOOR = 606;
export const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
import { CHARACTERS, isMounted } from './roster.js?v=crossover21';
import { COMBO_NAMES } from './combo-data.js?v=crossover21';
import { muzzleOffset } from './animation.js?v=crossover21';
import { ULTIMATE_INTRO, ultimateSpec, ultimateBusy, ultimateStageName, spearRackOrigin } from './ultimate-data.js?v=crossover21';
export { CHARACTERS };
const LIGHT_CHAIN = [
  { windup: .12, duration: .32, damage: 48, range: 205, stun: .38, knock: 8, advance: 0 },
  { windup: .16, duration: .34, damage: 48, range: 215, stun: .4, knock: 8, advance: 11 },
  { windup: .14, duration: .38, damage: 64, range: 225, stun: .5, knock: 10, advance: 17 },
  { windup: .22, duration: .55, damage: 105, range: 245, stun: .5, knock: 100, advance: 33 },
];
const MOVES = {
  light: { windup: .12, duration: .32, damage: 48, range: 205, stun: .25, knock: 16, pose: 1 },
  heavy: { windup: .23, duration: .58, damage: 86, range: 235, stun: .38, knock: 55, pose: 2 },
  finisher: { windup: .19, duration: .57, damage: 125, range: 255, stun: .48, knock: 115, pose: 2 },
  skill: { windup: .24, duration: .6, pose: 4 },
};

function fighter(id, index, meter) {
  return { id, index, x: index ? 930 : 350, y: 0, vy: 0, face: index ? -1 : 1,
    hp: CHARACTERS[id].hp, maxHp: CHARACTERS[id].hp, meter, wins: 0, age: 0, stun: 0, flash: 0, block: false,
    action: null, buffered: [], chain: 0, chainUntil: 0, combo: 0, comboDamage: 0, comboUntil: 0,
    cooldown: 0, dashCooldown: 0, dash: 0, dashDir: 1, ultimate: 0, ultPulse: 0, ultShots: 0, ultStep: 0, ultSpears: 0, ultCast: null, ultIntro: null, slow: 0,
    aiClock: 0, aiMove: 0, aiBlock: 0, moving: 0, moveTime: 0, mountTime: 0 };
}

export class Arena {
  constructor({ mode = 'ai', player = 'lubu', opponent = player === 'lubu' ? 'zhao' : 'lubu', random = Math.random, difficulty = 'normal', roundsToWin = 2, timeLimit = 99, practice = false, drawIsLoss = false, playerHp = null, playerMeter = null } = {}) {
    if (!Object.hasOwn(CHARACTERS, player)) throw new RangeError('Character is not playable');
    if (!Object.hasOwn(CHARACTERS, opponent)) throw new RangeError('Opponent is not playable');
    if(!Object.hasOwn(DIFFICULTIES,difficulty))throw new RangeError('Unknown difficulty');
    if(!Number.isInteger(roundsToWin)||roundsToWin<1||roundsToWin>3)throw new RangeError('Invalid round target');
    if(!Number.isFinite(timeLimit)||timeLimit<30||timeLimit>180)throw new RangeError('Invalid time limit');
    this.difficulty=difficulty;this.roundsToWin=roundsToWin;this.timeLimit=timeLimit;this.practice=mode==='training'||practice;this.drawIsLoss=drawIsLoss;
    this.mode = mode;
    this.player = player;
    this.opponent = opponent;
    this.random = random;
    this.time = 0;
    this.round = 1;
    this.timer = timeLimit;
    this.phase = 'countdown';
    this.phaseTime = 2.6;
    this.paused = false;
    this.freeze = 0;
    this.cinematic = null;
    this.projectiles = [];
    this.events = [];
    this.inputs = [{}, {}];
    this.fighters = [fighter(player, 0, this.practice ? 100 : 30), fighter(opponent, 1, 30)];
    if(Number.isFinite(playerHp))this.fighters[0].hp=clamp(playerHp,1,this.fighters[0].maxHp);
    if(Number.isFinite(playerMeter)&&!this.practice)this.fighters[0].meter=clamp(playerMeter,0,100);
    this.winner = null;
  }

  emit(type, data = {}) { this.events.push({ type, time: this.time, ...data }); }
  drainEvents() { return this.events.splice(0); }
  setInput(index, input) { this.inputs[index] = input; }

  command(index, name) {
    const f = this.fighters[index];
    if (!f || this.paused || this.cinematic || this.phase !== 'fight' || f.hp <= 0 || f.stun > 0 || ultimateBusy(f)) return false;
    if (name === 'jump') {
      if (f.y > 0 || f.action || f.dash > 0) return false;
      f.vy = 710; f.block = false;
      this.emit('jump', { index }); return true;
    }
    if (name === 'dash') {
      if (f.dashCooldown > 0 || f.action || f.y > 0) return false;
      const input = this.inputs[index];
      f.dashDir = input.left ? -1 : input.right ? 1 : f.face;
      f.dash = .2; f.dashCooldown = 1.25; f.block = false;
      this.emit('dash', { index }); return true;
    }
    if (name === 'ultimate') {
      if (f.action || f.meter < 100 || f.ultimate > 0 || f.y > 0 || f.dash > 0) return false;
      f.meter = 0; f.block = false; f.buffered = []; f.chain = 0; f.chainUntil = 0;
      f.ultimate = CHARACTERS[f.id].ultimateDuration;
      f.mountTime = 0;
      const spec = ultimateSpec(f.id, CHARACTERS[f.id]);
      f.ultPulse = spec.delay ?? .1; f.ultShots = spec.shots; f.ultSpears = spec.spears ?? 0; f.ultStep = 0; f.ultCast = null;
      this.cinematic = { index, elapsed: 0, duration: ULTIMATE_INTRO };
      f.ultIntro = this.cinematic;
      this.freeze = 0;
      this.emit('ultimate', { index, id: f.id, text: CHARACTERS[f.id].ultimate });
      return true;
    }
    if (!['light', 'heavy', 'skill'].includes(name) || f.dash > 0) return false;
    if (f.action) {
      if (f.action.kind !== 'light' || f.buffered.some(key => key !== 'light')) return false;
      if (name === 'skill' && (f.cooldown > 0 || f.chain + f.buffered.length < 2)) return false;
      if (f.chain + f.buffered.length >= 4) return false;
      f.buffered.push(name);
      return true;
    }
    if (name === 'skill' && f.cooldown > 0) return false;
    const finisher = name === 'heavy' && f.chain >= 2 && this.time < f.chainUntil;
    const comboStep = name === 'light' ? this.time < f.chainUntil ? f.chain % 4 + 1 : 1 : 0;
    f.chain = comboStep;
    f.chainUntil = comboStep ? this.time + 1 : 0;
    const kind = finisher || comboStep === 4 ? 'finisher' : name;
    const variant = comboStep ? ['sweep', 'rising', 'thrust', 'spin'][comboStep - 1] : 'overhead';
    f.action = { ...(comboStep ? LIGHT_CHAIN[comboStep - 1] : MOVES[kind]),
      kind, variant, comboStep, name: comboStep ? COMBO_NAMES[f.id][comboStep - 1] : name === 'skill' ? CHARACTERS[f.id].skill : 'Trọng kích',
      elapsed: 0, triggered: false };
    if (f.action.range !== undefined) f.action.range += CHARACTERS[f.id].reach;
    if (f.ultimate > 0 && f.action.range !== undefined) f.action.range += CHARACTERS[f.id].combat?.ultimate.reach ?? 0;
    const skill = CHARACTERS[f.id].combat?.skill;
    if (name === 'skill' && skill) Object.assign(f.action, {
      windup: skill.windup ?? .24, duration: skill.duration ?? .64,
      damage: skill.damage, range: skill.range ?? 205, stun: skill.stun ?? .35, knock: skill.knock ?? 55,
    });
    if (name === 'skill' && f.id === 'dianwei') Object.assign(f.action, { windup: .2, duration: .56, damage: 115, range: 190, stun: .4, knock: 75 });
    if (f.id === 'dianwei' && f.ultimate > 0) { f.action.windup *= .8; f.action.duration *= .8; }
    if (name === 'skill') f.cooldown = f.ultimate > 0 && f.id === 'lubu' ? 1.1 : CHARACTERS[f.id].cooldown;
    f.block = false;
    this.emit('attack', { index, kind, comboStep, name: f.action.name });
    return true;
  }

  hit(attacker, defender, damage, { stun = .28, knock = 25, projectile = false, unblockable = false, finisher = false, source = null } = {}) {
    if (defender.hp <= 0 || this.phase !== 'fight') return 'miss';
    if (defender.id === 'lubu' && defender.ultimate > 0) {
      this.emit('immune', { index: defender.index, x: defender.x, y: FLOOR - 170 - defender.y });
      return 'immune';
    }
    if (defender.dash > 0) return 'miss';
    const blocked = !unblockable && defender.block && defender.y === 0 && defender.face === -attacker.face;
    const multiplier = CHARACTERS[attacker.id].damage * (attacker.ultimate > 0 ? attacker.id === 'lubu' ? 1.65 : attacker.id === 'dianwei' ? 1.4 : ultimateSpec(attacker.id, CHARACTERS[attacker.id]).damageBoost ?? 1 : 1);
    const armor = defender.ultimate > 0 ? defender.id === 'dianwei' ? .5 : ultimateSpec(defender.id, CHARACTERS[defender.id]).armor ?? 1
      : defender.action?.kind === 'skill' ? CHARACTERS[defender.id].combat?.skill.armor ?? 1 : 1;
    const actual = Math.round(damage * multiplier * armor * (blocked ? .12 : 1));
    defender.hp = Math.max(0, defender.hp - actual);
    defender.flash = blocked ? .06 : .16;
    if (!blocked) {
      defender.stun = stun;
      defender.action = null; defender.buffered = []; defender.block = false;
      defender.chain = 0; defender.chainUntil = 0;
      if ((!isMounted(defender) && ultimateBusy(defender)) || (defender.hp <= 0 && defender.ultimate > 0)) {
        defender.ultCast = null; defender.ultShots = 0; defender.ultSpears = 0; defender.ultimate = 0; defender.ultIntro = null;
        if (this.cinematic?.index === defender.index) this.cinematic = null;
        this.emit('ultimateInterrupted', { index: defender.index });
      }
    }
    defender.x = clamp(defender.x + attacker.face * knock * (blocked ? .25 : 1), 110, WIDTH - 110);
    attacker.meter = clamp(attacker.meter + (blocked ? 3 : 9), 0, 100);
    defender.meter = clamp(defender.meter + (blocked ? 4 : 7), 0, 100);
    if (!blocked) {
      if (this.time > attacker.comboUntil) { attacker.combo = 0; attacker.comboDamage = 0; }
      attacker.combo++; attacker.comboDamage += actual; attacker.comboUntil = this.time + 1.05;
    }
    this.freeze = blocked ? .025 : finisher ? .1 : .055;
    this.emit(blocked ? 'block' : 'hit', { index: attacker.index, target: defender.index,
      x: defender.x - attacker.face * 28, y: FLOOR - defender.y - 155,
      damage: actual, combo: attacker.combo, source:source??(attacker.ultCast?'ultimate':attacker.action?.kind??'direct'), comboStep:projectile?0:attacker.action?.comboStep??0, empowered:attacker.ultimate>0, finisher: finisher || attacker.action?.kind === 'finisher', projectile });
    return blocked ? 'block' : 'hit';
  }

  projectile(f, dragon = false, delay = 0, damage = null, spec = {}) {
    const target = this.fighters[1 - f.index];
    const muzzle = muzzleOffset(f), originX = spec.originX ?? f.x + muzzle.x, originY = spec.originY ?? FLOOR - f.y + muzzle.y;
    const speed = spec.speed ?? (dragon ? 700 : f.id === 'machao' ? 1000 : 850);
    const targetY = spec.targetY ?? FLOOR - target.y - (isMounted(target) ? 280 : 155);
    const vy = (targetY - originY) / Math.max(.1, Math.abs((spec.targetX ?? target.x) - originX) / speed);
    const lengths = { ring: 49, orb: 49, wind: 40, crescent: 49, ice: 55, missile: 58, beam: 150, sword: 90, feather: 90 };
    const angle = Math.atan2(vy, speed), length = lengths[spec.kind] ?? (dragon ? 35 : 110);
    const x = originX + f.face * length * Math.cos(angle), y = originY + length * Math.sin(angle);
    this.projectiles.push({ owner: f.index, x, y, vy, originX, originY, fresh: true, delay,
      direction: f.face, sweepX:(originX-f.x)*f.face>0?f.x:originX, speed, damage: damage ?? (dragon ? 93 : f.id === 'machao' ? 88 : 78),
      life: spec.life ?? 1.8, dragon, kind: spec.kind ?? (f.id === 'machao' ? 'javelin' : dragon ? 'dragon' : 'arrow'),
      radius: spec.radius ?? 108, stun: spec.stun ?? .28, slow: spec.slow ?? 0, knock: spec.knock ?? 45,
      ultimate: f.ultimate > 0, source:spec.source??(f.ultCast?'ultimate':f.action?.kind==='skill'?'skill':'projectile'), finisher: Boolean(spec.finisher), hit: false });
    this.emit('projectile', { index: f.index });
  }

  special(f, other, spec) {
    if (spec.type === 'projectile' || spec.type === 'barrage') {
      for (let i = 0; i < (spec.count ?? 1); i++) this.projectile(f, false, i * (spec.interval ?? .1), spec.damage, {...spec,
        targetY:spec.spread?FLOOR-other.y-(isMounted(other)?280:155)+(i-((spec.count??1)-1)/2)*spec.spread:spec.targetY});
      return;
    }
    if (spec.type === 'rush' || spec.type === 'blink') {
      // Ultimate rushes close distance; the normal rush travels during its windup.
      if (spec.type === 'blink' || !f.action && !spec.travelled) {
        const originX = f.x;
        const dir = Math.sign(other.x - f.x) || f.face;
        f.x = clamp(other.x + (spec.type === 'blink' ? dir : -dir) * 155, 110, WIDTH - 110);
        f.face = Math.sign(other.x - f.x) || -dir;
        this.emit('dash', { index: f.index, x: originX, y: f.y });
      }
    }
    this.emit('swing', { index: f.index, kind: 'skill', variant: spec.type === 'thunder' ? 'overhead' : 'rising' });
    if (spec.type === 'thunder') this.emit('thunder', { index: f.index, x: spec.targetX ?? other.x, y: spec.targetY ?? FLOOR - other.y - 155 });
    if (spec.type === 'area') this.emit('shockwave', { index: f.index, range: spec.range });
    if ((spec.type !== 'thunder' || Math.abs(other.x - (spec.targetX ?? other.x)) < 90) && Math.abs(other.x - f.x) < (spec.range ?? 205) && Math.abs(other.y - f.y) < (spec.finisher !== undefined ? 95 : 140) &&
        (['area', 'thunder'].includes(spec.type) || (other.x - f.x) * f.face > 0)) {
      const hit = this.hit(f, other, spec.damage, { stun: spec.stun ?? .32, knock: spec.knock ?? 35, finisher:spec.finisher });
      if(hit==='hit'&&spec.type==='hook'&&other.hp>0&&!isMounted(other))other.x=clamp(f.x+f.face*Math.min(125,Math.abs(other.x-f.x)),110,WIDTH-110);
      if (hit === 'hit' && spec.finisher && !isMounted(other)) other.vy = 430;
    }
  }

  updateUltimate(f, other, dt) {
    if (f.ultimate <= 0) { f.ultCast = null; f.ultShots = 0; return; }
    if (f.stun > 0) return;
    const spec = ultimateSpec(f.id, CHARACTERS[f.id]);
    f.ultPulse -= dt;
    if (!f.ultCast && f.ultShots > 0 && f.ultPulse <= 0) {
      const step = ++f.ultStep, final = step === spec.shots;
      const attackType=spec.type==='revenge'?(final?'rush':'barrage'):spec.type;
      const windup = spec.kind === 'beam' ? .82 : ['rush','area','blink','thunder'].includes(attackType) ? .26 : .16;
      f.face = Math.sign(other.x - f.x) || f.face;
      f.ultCast = { elapsed:0, windup, duration:windup + (spec.passThrough ? .42 : .18), triggered:false, direction:f.face, exitX:clamp(other.x + f.face*190,110,WIDTH-110), step, total:spec.shots, final,
        name:ultimateStageName(f.id, step, spec.shots), spec:{ ...spec, type:attackType,
          damage:(spec.type==='revenge'&&final?90:spec.damage) * (final && spec.shots > 1 ? 1.6 : 1),
          knock:final ? 105 : spec.knock ?? 12, stun:final ? .5 : spec.stun ?? .28,
          finisher:final, radius:spec.kind === 'beam' ? 65 : spec.radius, travelled:true, targetX:other.x, targetY:FLOOR - other.y - (isMounted(other) ? 280 : 155) } };
      f.ultShots--; f.ultPulse = spec.interval ?? .7;
      this.emit('ultimateWindup', { index:f.index, step, total:spec.shots, final, name:f.ultCast.name });
    }
    const cast = f.ultCast;
    if (!cast) return;
    cast.elapsed += dt;
    if (cast.spec.type === 'rush' && !cast.triggered) {
      const delta = other.x - f.x, distance = Math.max(0, Math.abs(delta) - 155);
      const move = Math.min(distance, 2300 * dt);
      f.x += Math.sign(delta) * move;
      f.face = Math.sign(delta) || f.face;
    }
    if (spec.passThrough && cast.triggered) {
      const delta=cast.exitX-f.x;
      f.x+=Math.sign(delta)*Math.min(Math.abs(delta),1600*dt);
    }
    if (!cast.triggered && cast.elapsed >= cast.windup) {
      cast.triggered = true;
      this.special(f, other, cast.spec);
      if (spec.dragon) this.projectile(f, true, 0, cast.final ? 100 : 68, { ...cast.spec, kind:'dragon' });
      this.emit('ultimateImpact', { index:f.index, step:cast.step, total:cast.total, final:cast.final,
        theme:f.id, x:f.x, targetX:cast.spec.targetX, targetY:cast.spec.targetY, originX:this.projectiles.findLast(p=>p.owner===f.index)?.originX, originY:this.projectiles.findLast(p=>p.owner===f.index)?.originY, y:FLOOR - f.y - 150, name:cast.name });
      if (f.id === 'zhao') this.emit('dragonStrike', { index:f.index });
      if (f.id === 'machao') for(let i=0;i<2;i++) {
        const origin=spearRackOrigin(f,6-f.ultSpears); f.ultSpears--;
        this.projectile(f,false,i*.08,42*(cast.final?1.6:1),{...cast.spec,kind:'javelin',speed:1050,originX:origin.x,originY:origin.y});
        this.emit('lanceVolley',{index:f.index,remaining:f.ultSpears});
      }
      if (CHARACTERS[f.id].combat) this.emit('ultimatePulse', { index:f.index, remaining:f.ultShots });
    }
    if (cast.elapsed >= cast.duration) {
      f.ultCast = null;
      if (spec.passThrough) f.face=-cast.direction;
      if (spec.passThrough && cast.final) { f.ultimate=0; f.mountTime=0; this.emit('ultimateEnd',{index:f.index}); }
    }
  }

  updateAI(dt) {
    if (this.mode !== 'ai') return;
    const f = this.fighters[1], target = this.fighters[0], ai=DIFFICULTIES[this.difficulty];
    const distance = Math.abs(f.x - target.x);
    const range = 205 + CHARACTERS[f.id].reach;
    f.aiClock -= dt; f.aiBlock = Math.max(0, f.aiBlock - dt);
    const incoming = this.projectiles.some(p => p.owner === 0 && Math.abs(p.x - f.x) < 360 && (f.x - p.x) * p.direction > 0);
    if (f.aiClock <= 0) {
      f.aiClock = ai.reaction + this.random() * ai.jitter;
      const roll = this.random();
      if(incoming&&roll<ai.evade&&f.dashCooldown<=0&&!f.action)this.command(1,'dash');
      else if ((incoming || target.action && distance < 290) && roll < ai.guard) f.aiBlock = .36;
      else if (!this.practice && f.meter >= 100 && distance < 700) this.command(1, 'ultimate');
      else if (distance > range && (f.id !== 'dianwei' || distance < 380) &&
        (!['area', 'rush'].includes(CHARACTERS[f.id].combat?.skill.type) || distance < 380) &&
        f.cooldown <= 0 && roll < ai.skill) this.command(1, 'skill');
      else if (distance < range + 30 && roll < ai.attack) this.command(1, roll < ai.heavy ? 'heavy' : 'light');
      else if (distance > 350 && roll < .25) this.command(1, 'dash');
      else if (incoming && roll > .75) this.command(1, 'jump');
      f.aiMove = distance > range - 15 ? Math.sign(target.x - f.x) : distance < 120 ? -Math.sign(target.x - f.x) : 0;
    }
    this.inputs[1] = { left: f.aiMove < 0, right: f.aiMove > 0, block: f.aiBlock > 0 };
  }

  nextRound() {
    const previous = this.fighters;
    this.fighters = previous.map(f => ({ ...fighter(f.id, f.index, 30), wins: f.wins }));
    this.projectiles = []; this.cinematic = null; this.inputs = [{}, {}]; this.round++;
    this.timer = this.timeLimit; this.phase = 'countdown'; this.phaseTime = 2.6;
    this.emit('round', { round: this.round });
  }

  endRound() {
    const [a, b] = this.fighters;
    const healthA = a.hp / a.maxHp, healthB = b.hp / b.maxHp;
    this.winner = healthA === healthB ? -1 : healthA > healthB ? 0 : 1;
    if(this.winner<0&&this.drawIsLoss)this.winner=1;
    if (this.winner >= 0) this.fighters[this.winner].wins++;
    this.projectiles = [];
    this.cinematic = null;
    for (const f of this.fighters) { f.ultCast = null; f.ultIntro = null; f.ultShots = 0; f.ultSpears = 0; f.ultimate = 0; f.mountTime = 0; }
    this.phase = this.fighters.some(f => f.wins >= this.roundsToWin) ? 'matchOver' : 'roundOver';
    this.phaseTime = 2.7;
    this.emit(this.phase, { winner: this.winner, timeout: this.timer <= 0 });
  }

  finishPractice() {
    if(!this.practice||this.phase!=='fight')return false;
    this.winner=0;this.phase='matchOver';this.projectiles=[];this.cinematic=null;
    for(const f of this.fighters){f.ultCast=null;f.ultIntro=null;f.ultShots=0;f.ultSpears=0;f.ultimate=0;}
    this.emit('matchOver',{winner:0,challenge:true});return true;
  }

  step(dt) {
    if (this.paused || this.phase === 'matchOver') return;
    dt = clamp(dt, 0, .05);
    if (this.cinematic) {
      this.cinematic.elapsed += dt;
      if (this.cinematic.elapsed >= this.cinematic.duration) {
        const f = this.fighters[this.cinematic.index];
        f.ultIntro = null; this.cinematic = null;
        this.emit('ultimateReady', { index:f.index });
      }
      return;
    }
    this.time += dt;
    if (this.freeze > 0) { this.freeze = Math.max(0, this.freeze - dt); return; }
    if (this.phase !== 'fight') {
      this.phaseTime -= dt;
      if (this.phaseTime <= 0) {
        if (this.phase === 'countdown') { this.phase = 'fight'; this.emit('fight'); }
        else this.nextRound();
      }
      return;
    }
    if (!this.practice) this.timer = Math.max(0, this.timer - dt);
    this.updateAI(dt);
    if (this.cinematic) return;
    for (const f of this.fighters) {
      const other = this.fighters[1 - f.index], input = this.inputs[f.index];
      f.age += dt;
      f.stun = Math.max(0, f.stun - dt); f.flash = Math.max(0, f.flash - dt);
      f.cooldown = Math.max(0, f.cooldown - dt); f.dashCooldown = Math.max(0, f.dashCooldown - dt);
      f.slow = Math.max(0, f.slow - dt);
      const wasUltimate = f.ultimate > 0;
      f.ultimate = Math.max(0, f.ultimate - dt);
      if (wasUltimate && !f.ultimate) this.emit('ultimateEnd', { index:f.index });
      if (f.ultimate > 0) f.mountTime += dt;
      else f.mountTime = 0;
      if (Math.abs(other.x - f.x) > 10 && !f.action && !ultimateBusy(f) && f.dash <= 0) f.face = Math.sign(other.x - f.x);
      if (f.y > 0 || f.vy > 0) {
        f.y += f.vy * dt; f.vy -= 1850 * dt;
        if (f.y <= 0) { f.y = 0; f.vy = 0; this.emit('land', { index: f.index, x: f.x }); }
      }
      f.block = Boolean(input.block && f.y === 0 && !f.action && !ultimateBusy(f) && f.stun <= 0 && f.dash <= 0);
      f.moving = 0;
      if (f.dash > 0) { f.dash = Math.max(0, f.dash - dt); f.x += f.dashDir * 1050 * dt; }
      else if (!f.action && !ultimateBusy(f) && f.stun <= 0 && !f.block) {
        f.moving = Number(Boolean(input.right)) - Number(Boolean(input.left));
        f.x += f.moving * (isMounted(f) ? 380 : CHARACTERS[f.id].speed * (f.ultimate > 0 ? 1.15 * (CHARACTERS[f.id].combat?.ultimate.speed ?? 1) : 1)) * (f.slow > 0 ? .65 : 1) * dt;
      }
      f.moveTime = f.moving ? f.moveTime + dt : 0;
      if (this.practice) {
        f.meter = 100;
        if (f.hp <= 0) { f.hp = f.maxHp; f.stun = 0; this.emit('trainingReset', { index: f.index }); }
      }
      const kit = CHARACTERS[f.id].combat;
      this.updateUltimate(f, other, dt);
      if (f.action) {
        const action = f.action;
        action.elapsed += dt;
        if (action.advance && !action.triggered) f.x += f.face * action.advance / action.windup * dt;
        if (f.id === 'dianwei' && action.kind === 'skill' && !action.triggered) f.x += f.face * 560 * dt;
        if (kit?.skill.type === 'rush' && action.kind === 'skill' && !action.triggered) f.x += f.face * kit.skill.rush * dt;
        if (!action.triggered && action.elapsed >= action.windup) {
          action.triggered = true;
          if (action.kind !== 'skill') this.emit('swing', { index: f.index, kind: action.kind, variant: action.variant, comboStep: action.comboStep });
          if (action.kind === 'skill') {
            if (kit) this.special(f, other, kit.skill);
            else if (f.id === 'dianwei') {
              this.emit('swing', { index: f.index, kind: 'skill', variant: 'rising' });
              if ((other.x - f.x) * f.face > 0 && Math.abs(other.x - f.x) < action.range && Math.abs(other.y - f.y) < 140) this.hit(f, other, action.damage, action);
            } else this.projectile(f, f.id === 'zhao');
            if (f.id === 'lubu' && f.ultimate > 0) {
              this.projectile(f, false, .075);
              this.projectile(f, false, .15);
            }
          } else if ((other.x - f.x) * f.face > 0 && Math.abs(other.x - f.x) < action.range && Math.abs(other.y - f.y) < 140) {
            this.hit(f, other, action.damage, action);
            if (action.kind === 'finisher' && other.stun > 0 && !isMounted(other)) other.vy = 370;
          }
        }
        if (action.elapsed >= action.duration) {
          const next = f.buffered.shift();
          f.action = null;
          if (action.comboStep === 4) { f.chain = 0; f.chainUntil = 0; f.buffered = []; }
          if (next) this.command(f.index, next);
        }
      }
      f.x = clamp(f.x, 110, WIDTH - 110);
    }
    const [a, b] = this.fighters;
    if (!a.ultCast?.spec.passThrough && !b.ultCast?.spec.passThrough && Math.abs(a.x - b.x) < 100 && Math.abs(a.y - b.y) < 150) {
      const dir = a.x <= b.x ? -1 : 1, push = (100 - Math.abs(a.x - b.x)) / 2;
      a.x = clamp(a.x + dir * push, 110, WIDTH - 110);
      b.x = clamp(b.x - dir * push, 110, WIDTH - 110);
    }
    for (const p of this.projectiles) {
      if (p.delay > 0) { p.delay -= dt; continue; }
      const target = this.fighters[1 - p.owner];
      const start = p.fresh ? p.sweepX : p.x;
      p.fresh = false;
      p.x += p.direction * p.speed * dt; p.y += p.vy * dt; p.life -= dt;
      const crosses = Math.min(start, p.x) - 55 <= target.x && Math.max(start, p.x) + 55 >= target.x;
      if (!p.hit && crosses && Math.abs((FLOOR - target.y - (isMounted(target) ? 280 : 155)) - p.y) < p.radius) {
        const outcome = this.hit(this.fighters[p.owner], target, p.damage, { projectile: true, knock: p.knock, stun: p.stun, finisher:p.finisher, source:p.source });
        if (outcome === 'hit' && p.slow > 0) target.slow = p.slow;
        if (outcome === 'hit' && p.finisher && !isMounted(target)) target.vy = 360;
        p.hit = true;
      }
    }
    this.projectiles = this.projectiles.filter(p => !p.hit && p.life > 0 && p.x > -150 && p.x < WIDTH + 150);
    if (!this.practice && (a.hp <= 0 || b.hp <= 0 || this.timer <= 0)) this.endRound();
  }
}
