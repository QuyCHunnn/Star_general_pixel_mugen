import { CHARACTERS } from './roster.js?v=crossover21';
import { CHALLENGES, DIFFICULTIES } from './solo-content.js?v=crossover21';
export const PROGRESS_KEY='star-general.solo.v1';
const empty=()=>({version:1,records:{},campaigns:{},challenges:{}});
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const number=(v,max=1e9)=>Number.isFinite(v)?Math.max(0,Math.min(max,v)):0;
export const progressKey=(player,difficulty)=>`${player}:${difficulty}`;
export function normalizeProgress(raw){
  const out=empty();if(!object(raw)||raw.version!==1)return out;
  for(const player of Object.keys(CHARACTERS))for(const difficulty of Object.keys(DIFFICULTIES)){
    const key=progressKey(player,difficulty),campaign=raw.campaigns?.[key];
    if(object(campaign)){
      const active=campaign.active;
      out.campaigns[key]={clears:Math.floor(number(campaign.clears)),bestScore:number(campaign.bestScore),bestSeconds:number(campaign.bestSeconds),
        stars:[0,1,2].map(i=>Math.floor(number(campaign.stars?.[i],3))),
        active:object(active)&&Number.isInteger(active.next)&&active.next>=0&&active.next<3?{next:active.next,score:number(active.score),seconds:number(active.seconds)}:null};
    }
    for(const mode of ['arcade','survival']){
      const record=raw.records?.[`${mode}:${key}`];
      if(object(record))out.records[`${mode}:${key}`]={bestScore:number(record.bestScore),bestWins:Math.floor(number(record.bestWins)),clears:Math.floor(number(record.clears)),bestSeconds:number(record.bestSeconds)};
    }
    for(const challenge of CHALLENGES){
      const result=raw.challenges?.[`${key}:${challenge.id}`];
      if(object(result)&&result.completed===true)out.challenges[`${key}:${challenge.id}`]={completed:true,bestSeconds:number(result.bestSeconds)};
    }
  }
  return out;
}
export function hasAdvanced(progress){return Object.values(progress.campaigns).some(c=>c.clears>0);}
export function createProgressStore(storage){
  let data=empty(),warning='';
  try{const raw=storage.getItem(PROGRESS_KEY);if(raw){const parsed=JSON.parse(raw);if(parsed?.version!==1)throw Error('Unsupported progress');data=normalizeProgress(parsed);}}
  catch{warning='Không đọc được kỷ lục cũ; dữ liệu mới chỉ giữ trong phiên này.';}
  let writable=!warning;
  return {get data(){return data;},get warning(){return warning;},save(){
    if(!writable)return false;
    try{storage.setItem(PROGRESS_KEY,JSON.stringify(data));return true;}
    catch{writable=false;warning='Chưa lưu được kỷ lục; tiến trình hiện chỉ giữ trong phiên này.';return false;}
  }};
}
const bestTime=(old,seconds)=>old>0?Math.min(old,seconds):seconds;
export function saveCampaign(store,run,result=null){
  const key=progressKey(run.player,run.difficulty),old=store.data.campaigns[key]??{clears:0,bestScore:0,bestSeconds:0,stars:[0,0,0],active:null};
  if(result?.won)old.stars[run.index]=Math.max(old.stars[run.index],result.stars);
  if(result?.finished&&result.won){old.clears++;old.bestScore=Math.max(old.bestScore,run.score);old.bestSeconds=bestTime(old.bestSeconds,run.seconds);old.active=null;}
  else old.active={next:run.index+(result?.won?1:0),score:run.score,seconds:run.seconds};
  store.data.campaigns[key]=old;store.save();
}
export function saveRecord(store,run,result){
  const key=`${run.mode}:${progressKey(run.player,run.difficulty)}`,old=store.data.records[key]??{bestScore:0,bestWins:0,clears:0,bestSeconds:0};
  old.bestScore=Math.max(old.bestScore,run.score);old.bestWins=Math.max(old.bestWins,run.wins);
  if(result.finished&&result.won&&run.mode==='arcade'){old.clears++;old.bestSeconds=bestTime(old.bestSeconds,run.seconds);}
  store.data.records[key]=old;store.save();
}
export function saveChallenge(store,run,result){
  if(!result.won)return;
  const key=`${progressKey(run.player,run.difficulty)}:${run.challenge.id}`,old=store.data.challenges[key];
  store.data.challenges[key]={completed:true,bestSeconds:bestTime(old?.bestSeconds,result.seconds)};store.save();
}
