import { CHARACTERS } from './roster.js?v=facing23';
import { STAGES } from './stages.js?v=facing23';
import { BOSSES, CHALLENGES, DIFFICULTIES, SOLO_MODES, campaignFor, shuffledOpponents } from './solo-content.js?v=facing23';

export class BattleTracker {
  constructor(){this.startedAt=null;this.maxCombo=0;this.damage=0;this.damageTaken=0;this.blocks=0;this.skillHits=0;this.ultimateHits=0;this.routes={four:0,heavy:0,long:0,skillRoute:0,cleanFour:0};this.steps=[];this.lastCombo=0;this.lastHit=0;this.clean=true;}
  observe(event,game){
    if(event.type==='fight'&&this.startedAt===null)this.startedAt=event.time;
    if(event.type==='block'&&event.target===0)this.blocks++;
    if(event.type==='hit'&&event.target===0){this.damageTaken+=event.damage;this.clean=false;this.steps=[];}
    if(event.index!==0)return;
    if(['ultimate','dash','jump'].includes(event.type))this.steps=[];
    if(event.type!=='hit')return;
    this.damage+=event.damage;this.maxCombo=Math.max(this.maxCombo,event.combo);
    if(event.source==='skill')this.skillHits++;
    if(event.source==='ultimate'||event.empowered)this.ultimateHits++;
    const adjacent=event.combo===this.lastCombo+1&&event.time-this.lastHit<=1.4;
    if(event.comboStep===1){this.steps=[1];this.clean=true;}
    else if(['light','finisher'].includes(event.source)&&event.comboStep===this.steps.length+1&&adjacent){
      this.steps.push(event.comboStep);
      if(this.steps.length===4){this.routes.four++;if(this.clean)this.routes.cleanFour++;}
    } else {
      if(adjacent&&event.source==='finisher'&&event.comboStep===0){
        if(this.steps.length===2)this.routes.heavy++;
        if(this.steps.length===3)this.routes.long++;
      }
      if(adjacent&&event.source==='skill'&&this.steps.length===2)this.routes.skillRoute++;
      this.steps=[];
    }
    this.lastCombo=event.combo;this.lastHit=event.time;
  }
  seconds(game){return this.startedAt===null?0:Math.max(0,game.time-this.startedAt);}
  challengeDone(challenge){return challenge.goal==='guard'?this.blocks>=3:challenge.goal==='ultimate'?this.ultimateHits>0:this.routes[challenge.goal]>0;}
  goalValue(goal,game){return goal.id==='combo4'?this.routes.four:goal.id==='skill'?this.skillHits:goal.id==='guard'?this.blocks:game.fighters[0].hp/game.fighters[0].maxHp>=.5?1:0;}
}

export class SoloRun {
  constructor({mode,player,difficulty='normal',challenge='four',checkpoint=null,advanced=false,random=Math.random}={}){
    if(!Object.hasOwn(SOLO_MODES,mode)||!Object.hasOwn(CHARACTERS,player)||!Object.hasOwn(DIFFICULTIES,difficulty))throw new RangeError('Invalid solo selection');
    if(mode==='campaign')campaignFor(player);
    this.mode=mode;this.player=player;this.difficulty=difficulty;this.random=random;this.index=0;this.wins=0;this.score=0;this.seconds=0;this.hp=null;this.meter=30;this.result=null;this.tracker=new BattleTracker();
    if(mode==='challenge'){
      this.challenge=CHALLENGES.find(c=>c.id===challenge);
      if(!this.challenge||this.challenge.advanced&&!advanced)throw new RangeError('Challenge is not available');
    }
    if(mode==='campaign'&&checkpoint&&Number.isInteger(checkpoint.next)&&checkpoint.next>=0&&checkpoint.next<3){
      this.index=checkpoint.next;this.wins=this.index;this.score=Number.isFinite(checkpoint.score)?Math.max(0,checkpoint.score):0;this.seconds=Number.isFinite(checkpoint.seconds)?Math.max(0,checkpoint.seconds):0;
    }
    this.pool=shuffledOpponents(player,random);
    if(mode==='arcade'){
      const boss=BOSSES.find(id=>id!==player);this.pool=this.pool.filter(id=>id!==boss).slice(0,4).concat(boss);
    }
  }
  encounter(){
    const campaign=this.mode==='campaign'?campaignFor(this.player):null;
    const node=campaign?.stages[this.index];
    const boss=this.mode==='survival'&&(this.index+1)%5===0;
    const enemy=this.mode==='challenge'?(this.player==='zhao'?'lubu':'zhao'):node?.opponent??(boss?BOSSES.filter(id=>id!==this.player)[Math.floor(this.index/5)%BOSSES.filter(id=>id!==this.player).length]:this.pool[this.index%this.pool.length]);
    const base=Object.keys(DIFFICULTIES).indexOf(this.difficulty);
    const difficulty=this.mode==='survival'?Object.keys(DIFFICULTIES)[Math.min(2,base+Math.floor(this.index/3))]:this.difficulty;
    return {
      opponent:enemy,stage:node?.stage??Object.keys(STAGES)[this.index%Object.keys(STAGES).length],goals:node?.goals??[],
      title:this.mode==='campaign'?`${campaign.title} · ${this.index+1}/3`:this.mode==='arcade'?`Arcade · ${this.index+1}/5`:this.mode==='survival'?`Survival · lượt ${this.index+1}${boss?' · Thủ lĩnh':''}`:this.challenge.name,
      brief:node?.brief??(this.mode==='challenge'?this.challenge.hint:`Đối thủ: ${CHARACTERS[enemy].name}`),
      options:{mode:this.mode==='challenge'&&!this.challenge.ai?'training':'ai',player:this.player,opponent:enemy,difficulty,
        practice:this.mode==='challenge',roundsToWin:this.mode==='survival'?1:2,timeLimit:this.mode==='survival'?90:99,
        drawIsLoss:this.mode==='survival',playerHp:this.mode==='survival'?this.hp:null,playerMeter:this.mode==='survival'?this.meter:30},
    };
  }
  beginBattle(){this.tracker=new BattleTracker();this.result=null;}
  observe(event,game){this.tracker.observe(event,game);}
  settle(game){
    if(this.result)return this.result;
    const won=game.winner===0,seconds=this.tracker.seconds(game),node=this.encounter();
    this.seconds+=seconds;
    const completed=won?node.goals.filter(goal=>this.tracker.goalValue(goal,game)>=goal.target):[];
    const stars=won?1+completed.length:0;
    if(won){
      this.wins++;
      if(this.mode!=='challenge')this.score+=1000+this.tracker.maxCombo*40+completed.length*200+Math.floor(game.timer)*5+Math.floor(game.fighters[0].hp/game.fighters[0].maxHp*200);
      if(this.mode==='survival'){
        this.hp=Math.min(game.fighters[0].maxHp,game.fighters[0].hp+Math.round(game.fighters[0].maxHp*.15));
        this.meter=game.fighters[0].meter;
      }
    }
    const finished=!won||this.mode==='challenge'||this.mode==='campaign'&&this.index===2||this.mode==='arcade'&&this.index===4;
    this.result={won,finished,seconds,stars,completed:completed.map(g=>g.label),score:this.score,wins:this.wins};
    return this.result;
  }
  advance(){
    if(!this.result?.won||this.result.finished)return false;
    this.index++;this.result=null;return true;
  }
}
