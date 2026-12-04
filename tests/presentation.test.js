import test from 'node:test';
import assert from 'node:assert/strict';
import { Arena } from '../src/combat.js';
import { CHARACTERS } from '../src/roster.js';
import { STAGES } from '../src/stages.js';
import { SoloRun } from '../src/solo.js';
import { PRESENTATION_KEY, normalizePresentation, loadPresentation } from '../src/presentation.js';
import { feedbackTier, addTrauma, decayTrauma, cameraOffset, drawCombatMark, drawStageAtmosphere, drawProjectileWake } from '../src/combat-fx.js';
import { drawUltimateGround, drawUltimateIntro, drawUltimateImpacts } from '../src/ultimate-fx.js';
const tick=(g,seconds)=>{for(let n=0;n<seconds*120;n++)g.step(1/120);};
function checkedContext(){
 let depth=0,calls=0;const target={save(){depth++;},restore(){assert.ok(depth>0);depth--;},createLinearGradient(){return {addColorStop(){}};},createRadialGradient(){return {addColorStop(){}};}};
 const ctx=new Proxy(target,{get(o,key){if(key in o)return o[key];return (...args)=>{calls++;for(const arg of args)if(typeof arg==='number')assert.ok(Number.isFinite(arg),`${String(key)} received nonfinite number`);};}});
 return {ctx,verify(){assert.equal(depth,0);assert.ok(calls>0);}};
}
test('overlapping visual impacts add bounded trauma, decay to rest and do not offset disabled cameras',()=>{
 let trauma=addTrauma(0,feedbackTier({type:'hit'}).trauma);trauma=decayTrauma(trauma,.03);trauma=addTrauma(trauma,feedbackTier({type:'hit',finisher:true}).trauma);
 assert.ok(trauma<=1&&trauma>.7);assert.deepEqual(cameraOffset(trauma,1,0),{x:0,y:0});
 for(let i=0;i<120;i++){const p=cameraOffset(trauma,i/120);assert.ok(Math.abs(p.x)<=10&&Math.abs(p.y)<=6);trauma=decayTrauma(trauma,1/120);}
 assert.equal(trauma,0);assert.deepEqual(cameraOffset(trauma,2),{x:0,y:0});assert.ok(feedbackTier({type:'block'}).trauma<feedbackTier({type:'hit'}).trauma);
});
test('presentation preferences validate storage and default to system reduced motion',()=>{
 assert.deepEqual(normalizePresentation(null,true),{quality:'high',shake:0,reduceMotion:true,reduceFlashes:true});
 const p=normalizePresentation({quality:'invalid',shake:99,reduceMotion:'false',reduceFlashes:false},true);assert.equal(p.quality,'high');assert.equal(p.shake,1);assert.equal(p.reduceMotion,true);assert.equal(p.reduceFlashes,false);
 assert.equal(loadPresentation({getItem(){throw Error('blocked');}},true).reduceMotion,true);
 assert.equal(loadPresentation({getItem(){return '{broken';}}).quality,'high');
 assert.equal(loadPresentation({getItem(key){assert.equal(key,PRESENTATION_KEY);return '{"quality":"low","shake":0}';}}).quality,'low');
});
test('slash, thrust, spin, guard and impact effects keep canvas state balanced in both quality tiers',()=>{
 for(const quality of ['low','high'])for(const reduced of [false,true]){
  const {ctx,verify}=checkedContext();
  for(const variant of ['sweep','rising','overhead','thrust','spin'])for(const life of [.24,.12,0])drawCombatMark(ctx,{x:500,y:400,life,max:.24,face:-1,color:'#7aefff',variant,heavy:true},quality,reduced);
  for(const extra of [{impact:true},{guard:true},{thunder:true},{ring:true,range:300}])drawCombatMark(ctx,{x:500,y:400,life:.1,max:.24,color:'#ffccaa',...extra},quality,reduced);
  for(const stage of Object.values(STAGES))drawStageAtmosphere(ctx,stage,12,reduced,quality);
  for(const kind of ['beam','missile','sword','ice','dragon','feather','ring','bolt'])drawProjectileWake(ctx,{kind,speed:800,delay:0,ultimate:true},'#7aefff',1,reduced,quality);
  verify();
 }
});
test('all 26 actual ultimate sequences render every release with finite coordinates in both quality tiers',()=>{
 for(const id of Object.keys(CHARACTERS))for(const quality of ['low','high']){
  const {ctx,verify}=checkedContext(),g=new Arena({mode:'versus',player:id});tick(g,2.7);g.fighters[0].meter=100;g.command(0,'ultimate');
  drawUltimateIntro(ctx,g,()=>{});drawUltimateGround(ctx,g,false,quality);
  for(let frame=0;frame<250;frame++){
   g.step(.04);drawUltimateGround(ctx,g,quality==='low',quality);
   const impacts=g.drainEvents().filter(e=>e.type==='ultimateImpact').map(e=>({...e,life:.4,max:.4}));
   drawUltimateImpacts(ctx,impacts,g.fighters,.016,quality==='low',()=>{},quality,quality==='low');
  }
  verify();
 }
});
test('new background assets have real dimensions and all six stages rotate in Survival',async()=>{
 const {readFileSync}=await import('node:fs');assert.equal(Object.keys(STAGES).length,6);
 for(const id of ['orbital','frost','storm']){
  const bytes=readFileSync(new URL(`../assets/${STAGES[id].file}.png`,import.meta.url));assert.equal(bytes.toString('ascii',1,4),'PNG');assert.equal(bytes.readUInt32BE(16),1672);assert.equal(bytes.readUInt32BE(20),941);
 }
 const run=new SoloRun({mode:'survival',player:'fenrir'}),stages=[];for(let i=0;i<6;i++){run.index=i;stages.push(run.encounter().stage);}assert.equal(new Set(stages).size,6);
});
