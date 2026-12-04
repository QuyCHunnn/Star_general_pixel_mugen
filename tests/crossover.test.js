import test from 'node:test';
import assert from 'node:assert/strict';
import { Arena } from '../src/combat.js';
import { CHARACTERS } from '../src/roster.js';
import { animationFor } from '../src/animation.js';
import { campaignFor, hasCampaign } from '../src/solo-content.js';
import { SoloRun } from '../src/solo.js';
const tick=(g,s)=>{for(let n=0;n<Math.ceil(s*120);n++)g.step(1/120);};
function duel(player,opponent='lubu'){const g=new Arena({mode:'versus',player,opponent});tick(g,2.7);g.fighters[0].x=400;g.fighters[1].x=620;g.drainEvents();return g;}
test('crossovers have four unique actual chained clips in both player slots',()=>{
 for(const id of ['fenrir','nemesis'])for(const slot of [0,1]){
  const g=duel(id,id),a=g.fighters[slot],b=g.fighters[1-slot];a.x=slot?620:400;b.x=slot?400:620;
  const sheets=[];
  for(let i=1;i<=4;i++){assert.equal(g.command(slot,'light'),true);sheets.push(animationFor(a).sheet);while(a.action)tick(g,.01);}
  tick(g,.6);assert.equal(new Set(sheets).size,4);assert.deepEqual(sheets,[1,2,3,4].map(i=>`${id}Melee${i}`));assert.ok(b.hp<b.maxHp-200);
 }
});
test('Fenrir shotgun releases three simultaneous spread pellets and expires at short range',()=>{
 const g=duel('fenrir'),a=g.fighters[0];g.fighters[1].x=1000;g.command(0,'skill');tick(g,.25);
 assert.equal(g.projectiles.length,3);assert.equal(new Set(g.projectiles.map(p=>p.vy)).size,3);assert.ok(g.projectiles.every(p=>p.delay===0&&p.life<=.55));
 tick(g,.7);assert.equal(g.projectiles.length,0);assert.equal(g.command(0,'skill'),false);assert.ok(a.cooldown>0);
 const close=duel('fenrir');close.command(0,'skill');tick(close,1);assert.ok(close.fighters[1].hp<close.fighters[1].maxHp);
});
test('Nemesis hook pulls only clean frontal grounded hits, preserving mounted targets',()=>{
 for(const condition of ['hit','block','whiff','behind','mounted','immune']){
  const g=duel('nemesis',condition==='mounted'?'guanyu':'lubu'),[a,b]=g.fighters;const spec=CHARACTERS.nemesis.combat.skill;
  if(condition==='block')b.block=true;if(condition==='whiff')b.x=1000;if(condition==='behind')b.x=180;
  if(['mounted','immune'].includes(condition))b.ultimate=4;
  const before=b.x;g.special(a,b,spec);
  if(condition==='hit')assert.equal(b.x,a.x+125);else assert.equal(b.x,before,condition);
  if(condition==='mounted')assert.equal(b.ultimate,4);
 }
});
test('Fenrir ultimate delivers three damage-bearing impacts with real approach',()=>{
 const g=duel('fenrir'),[a,b]=g.fighters;b.x=1000;a.meter=100;assert.equal(g.command(0,'ultimate'),true);tick(g,4.2);
 const events=g.drainEvents();assert.equal(events.filter(e=>e.type==='ultimateImpact').length,3);assert.ok(a.x>650);assert.ok(b.hp<b.maxHp-200);assert.equal(a.ultimate,0);
});
test('Nemesis ultimate launches eight blades then closes for one melee execution',()=>{
 const g=duel('nemesis'),[a,b]=g.fighters;b.x=1000;a.meter=100;g.command(0,'ultimate');tick(g,7);
 const events=g.drainEvents();assert.equal(events.filter(e=>e.type==='projectile').length,8);assert.equal(events.filter(e=>e.type==='ultimateImpact').length,9);
 assert.ok(events.some(e=>e.type==='hit'&&e.source==='ultimate'&&!e.projectile&&e.finisher));assert.ok(a.x>650);assert.ok(b.hp<b.maxHp);assert.equal(a.ultimate,0);
});
test('crossovers enter Arcade, Survival and challenges without inventing campaigns',()=>{
 for(const player of ['fenrir','nemesis']){assert.equal(hasCampaign(player),false);assert.throws(()=>campaignFor(player));assert.throws(()=>new SoloRun({mode:'campaign',player}));for(const mode of ['arcade','survival','challenge'])assert.doesNotThrow(()=>new SoloRun({mode,player}));}
});
test('crossovers retain six source poses per attack and valid transparent-sheet crops',async()=>{
 const {CROSSOVER_FILES}=await import('../src/crossover-roster.js');const {CROSSOVER_LAYOUT}=await import('../src/crossover-layout.js');const {readFileSync}=await import('node:fs');
 assert.equal(Object.keys(CROSSOVER_FILES).length,16);
 for(const [key,path] of Object.entries(CROSSOVER_FILES)){
  const png=readFileSync(new URL(`../assets/${path}.png`,import.meta.url)),layout=CROSSOVER_LAYOUT[key];
  assert.equal(png[25],6);assert.equal(png.readUInt32BE(16),1536);assert.equal(png.readUInt32BE(20),1024);
  assert.equal(layout.frames.length,2);for(const row of layout.frames){assert.equal(row.length,3);for(const [top,end,boot] of row)assert.ok(top<boot&&boot<=end&&end<=1024);}
 }
 for(const id of ['fenrir','nemesis'])for(let step=1;step<=4;step++){
  const g=duel(id),f=g.fighters[0];g.command(0,'light');f.action.comboStep=step;const poses=new Set();
  for(let i=0;i<6;i++){const a=f.action;a.elapsed=i<3?a.windup*(i+.2)/3:a.windup+(a.duration-a.windup)*(i-3+.2)/3;const c=animationFor(f);poses.add(`${c.sheet}:${c.row}:${c.frame}`);}
  assert.equal(poses.size,6);
 }
});
test('new ultimates allow guarding and interruption rather than granting hidden immunity',()=>{
 for(const id of ['fenrir','nemesis']){
  const guarded=duel(id),[a,b]=guarded.fighters;a.meter=100;guarded.setInput(1,{block:true});guarded.command(0,'ultimate');tick(guarded,7);
  const events=guarded.drainEvents();assert.ok(events.some(e=>e.type==='block'));assert.ok(b.hp>b.maxHp-160);
  const interrupted=duel(id),[c,d]=interrupted.fighters;c.meter=100;interrupted.command(0,'ultimate');tick(interrupted,.72);const hp=c.hp;
  interrupted.hit(d,c,50);assert.ok(c.hp<hp);assert.equal(c.ultCast,null);assert.ok(c.stun>0);
 }
});
