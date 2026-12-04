import test from 'node:test';
import assert from 'node:assert/strict';
import { Arena } from '../src/combat.js';
import { CHARACTERS } from '../src/roster.js';
import { STAGES } from '../src/stages.js';
import { CHALLENGES, campaignFor, hasCampaign } from '../src/solo-content.js';
import { BattleTracker, SoloRun } from '../src/solo.js';
import { createProgressStore, saveCampaign, saveRecord, saveChallenge, hasAdvanced, normalizeProgress, PROGRESS_KEY } from '../src/solo-progress.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};};
function tick(game,tracker,seconds){for(let i=0;i<Math.ceil(seconds*120);i++){game.step(1/120);for(const e of game.drainEvents())tracker.observe(e,game);}}
function combo(commands,{blocked=false,range=175}={}){const game=new Arena({mode:'training'}),tracker=new BattleTracker();tick(game,tracker,2.7);game.fighters[0].x=500;game.fighters[1].x=500+range;if(blocked)game.setInput(1,{block:true});for(const command of commands){game.command(0,command);tick(game,tracker,.4);}tick(game,tracker,.7);return {game,tracker};}
function victory(run,hp=600){const game=new Arena({...run.encounter().options,mode:'versus'});game.fighters[0].hp=hp;game.fighters[1].hp=0;game.fighters[0].wins=game.roundsToWin-1;game.endRound();return game;}
test('all 24 campaigns have three valid distinct rivals and optional goals',()=>{assert.equal(Object.keys(CHARACTERS).filter(hasCampaign).length,24);for(const id of Object.keys(CHARACTERS).filter(hasCampaign)){const arc=campaignFor(id);assert.equal(arc.stages.length,3);assert.equal(new Set(arc.stages.map(s=>s.opponent)).size,3);for(const node of arc.stages){assert.ok(CHARACTERS[node.opponent]);assert.notEqual(node.opponent,id);assert.ok(STAGES[node.stage]);assert.equal(node.goals.length,2);}}});
test('tracker counts actual four hit, heavy, long and skill routes',()=>{for(const [commands,route] of [[['light','light','light','light'],'four'],[['light','light','heavy'],'heavy'],[['light','light','light','heavy'],'long'],[['light','light','skill'],'skillRoute']]){const {tracker}=combo(commands);assert.equal(tracker.routes[route],1,route);}});
test('whiffs and guarded inputs do not complete combo challenges',()=>{for(const options of [{blocked:true},{range:500}]){const {tracker}=combo(['light','light','light','light'],options);assert.equal(tracker.routes.four,0);}});
test('taking damage breaks a tracked sequence; incoming blocks count for guard exercise',()=>{const t=new BattleTracker(),game={};t.observe({type:'hit',index:0,target:1,time:1,combo:1,comboStep:1,source:'light',damage:10},game);t.observe({type:'hit',index:1,target:0,time:1.1,damage:10},game);for(let i=2;i<=4;i++)t.observe({type:'hit',index:0,target:1,time:1+i*.1,combo:i,comboStep:i,source:i===4?'finisher':'light',damage:10},game);assert.equal(t.routes.cleanFour,0);for(let i=0;i<3;i++)t.observe({type:'block',target:0,index:1},game);assert.ok(t.challengeDone(CHALLENGES.find(c=>c.id==='guard')));});
test('arcade has five distinct opponents excluding player and stops after final win',()=>{for(const player of Object.keys(CHARACTERS)){const run=new SoloRun({mode:'arcade',player,random:()=>.5});assert.equal(new Set(run.pool).size,5);assert.ok(!run.pool.includes(player));for(let i=0;i<5;i++){run.beginBattle();const result=run.settle(victory(run));assert.equal(result.finished,i===4);assert.equal(run.advance(),i<4);}assert.equal(run.wins,5);}});
test('survival carries health and meter, heals 15 percent, ramps AI and treats draws as loss',()=>{const run=new SoloRun({mode:'survival',player:'lubu',difficulty:'easy'});let game=victory(run,400);game.fighters[0].meter=67;assert.equal(run.settle(game).finished,false);assert.equal(run.hp,550);run.advance();const next=new Arena(run.encounter().options);assert.equal(next.fighters[0].hp,550);assert.equal(next.fighters[0].meter,67);run.index=3;assert.equal(run.encounter().options.difficulty,'normal');run.index=6;assert.equal(run.encounter().options.difficulty,'hard');const draw=new Arena(run.encounter().options);draw.fighters[0].hp=draw.fighters[0].maxHp;draw.timer=0;draw.endRound();assert.equal(draw.winner,1);assert.equal(draw.phase,'matchOver');});
test('campaign checkpoints resume, side goals do not gate wins, completion unlocks advanced exercises',()=>{const backend=storage(),store=createProgressStore(backend);const run=new SoloRun({mode:'campaign',player:'zhao'});saveCampaign(store,run);for(let i=0;i<3;i++){const game=victory(run,200),result=run.settle(game);assert.equal(result.stars,1);assert.strictEqual(run.settle(game),result);saveCampaign(store,run,result);if(i<2){assert.equal(hasAdvanced(store.data),false);const restored=createProgressStore(backend);const resumed=new SoloRun({mode:'campaign',player:'zhao',checkpoint:restored.data.campaigns['zhao:normal'].active});assert.equal(resumed.index,i+1);run.advance();run.beginBattle();}}assert.equal(hasAdvanced(store.data),true);assert.equal(store.data.campaigns['zhao:normal'].active,null);assert.deepEqual(store.data.campaigns['zhao:normal'].stars,[1,1,1]);assert.equal(createProgressStore(backend).data.campaigns['zhao:normal'].clears,1);});
test('personal bests remain separated by fighter and difficulty',()=>{const store=createProgressStore(storage());for(const difficulty of ['easy','hard']){const run=new SoloRun({mode:'arcade',player:'lubu',difficulty});const result=run.settle(victory(run));saveRecord(store,run,result);}assert.equal(Object.keys(store.data.records).length,2);const run=new SoloRun({mode:'challenge',player:'zhao'});const game= new Arena(run.encounter().options);tick(game,run.tracker,3);game.finishPractice();saveChallenge(store,run,run.settle(game));assert.equal(store.data.challenges['zhao:normal:four'].completed,true);});
test('corrupt or blocked storage retains usable session and preserves existing corrupt data',()=>{const backend=storage();backend.setItem(PROGRESS_KEY,'broken');const store=createProgressStore(backend);assert.ok(store.warning);assert.equal(store.save(),false);assert.equal(backend.getItem(PROGRESS_KEY),'broken');const blocked=createProgressStore({getItem(){return null;},setItem(){throw Error('quota');}});assert.equal(blocked.save(),false);assert.ok(blocked.warning);assert.deepEqual(normalizeProgress({version:1,campaigns:{'lubu:normal':{stars:[99,-1,NaN],active:{next:99}}}}).campaigns['lubu:normal'].stars,[3,0,0]);});
test('selection validation rejects unknown options and advanced exercises before unlock',()=>{assert.throws(()=>new SoloRun({mode:'oops',player:'lubu'}));assert.throws(()=>new SoloRun({mode:'challenge',player:'lubu',challenge:'ultimate'}));assert.doesNotThrow(()=>new SoloRun({mode:'challenge',player:'lubu',challenge:'ultimate',advanced:true}));assert.throws(()=>new Arena({difficulty:'oops'}));});
test('practice completion requires live practice; difficulty does not alter fighter health or damage',()=>{const games=['easy','normal','hard'].map(difficulty=>new Arena({difficulty}));assert.equal(new Set(games.map(g=>g.fighters[0].maxHp)).size,1);assert.equal(games[0].finishPractice(),false);const game=new Arena({mode:'training'}),tracker=new BattleTracker();assert.equal(game.finishPractice(),false);tick(game,tracker,3);assert.equal(game.finishPractice(),true);assert.equal(game.phase,'matchOver');assert.equal(game.winner,0);});
test('three complete campaign matches progress from real combat damage without changing HP or winners',()=>{
  const store=createProgressStore(storage()),run=new SoloRun({mode:'campaign',player:'lubu',difficulty:'easy'});
  for(let stage=0;stage<3;stage++){
    run.beginBattle();const game=new Arena({...run.encounter().options,mode:'versus'});
    for(let frame=0;frame<60000&&game.phase!=='matchOver';frame++){
      const [a,b]=game.fighters;
      game.setInput(0,{right:b.x-a.x>160,left:a.x-b.x>160});
      if(frame%50===0)game.command(0,'light');
      tick(game,run.tracker,1/120);
    }
    assert.equal(game.phase,'matchOver');assert.equal(game.winner,0);assert.equal(game.fighters[0].wins,2);
    const result=run.settle(game);saveCampaign(store,run,result);
    assert.equal(result.finished,stage===2);if(stage<2)run.advance();
  }
  assert.equal(store.data.campaigns['lubu:easy'].clears,1);assert.equal(run.wins,3);
});
test('difficulty changes AI reaction intervals while preserving actual hit damage',()=>{
  const clocks=[],damage=[];
  for(const difficulty of ['easy','normal','hard']){
    const game=new Arena({mode:'ai',difficulty,random:()=>.5}),tracker=new BattleTracker();tick(game,tracker,2.7);game.fighters[1].aiClock=0;game.updateAI(0);clocks.push(game.fighters[1].aiClock);
    const duel=new Arena({mode:'versus',difficulty});tick(duel,new BattleTracker(),2.7);duel.fighters[0].x=500;duel.fighters[1].x=675;duel.command(0,'light');tick(duel,new BattleTracker(),.5);damage.push(duel.fighters[1].maxHp-duel.fighters[1].hp);
  }
  assert.ok(clocks[0]>clocks[1]&&clocks[1]>clocks[2]);assert.equal(new Set(damage).size,1);
});
