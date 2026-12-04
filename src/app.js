import { SoloRun } from './solo.js?v=facing23';
import { SOLO_MODES, DIFFICULTIES } from './solo-content.js?v=facing23';
import { createProgressStore, hasAdvanced, progressKey, saveCampaign, saveChallenge, saveRecord } from './solo-progress.js?v=facing23';
import { createSoloMenu } from './solo-menu.js?v=facing23';
import { HD_FIGHTER_KEYS } from './hd-roster.js?v=facing23';
import { ultimateBusy, ultimateSpec } from './ultimate-data.js?v=facing23';
import { drawUltimateGround, drawUltimateIntro, drawUltimateImpacts } from './ultimate-fx.js?v=facing23';
import { Arena, CHARACTERS, WIDTH, HEIGHT, FLOOR, clamp } from './combat.js?v=facing23';
import { animationFor, spriteGeometry } from './animation.js?v=facing23';
import { ASSET_FILES, isMounted } from './roster.js?v=facing23';
import { fighterGuide } from './fighter-info.js?v=facing23';
import { STAGES } from './stages.js?v=facing23';
import { createCharacterSelect, paintPortrait } from './selection.js?v=facing23';

import { FX_LIMITS, feedbackTier, addTrauma, decayTrauma, cameraOffset, drawCombatMark, drawStageAtmosphere, drawProjectileWake } from './combat-fx.js?v=facing23';
import { PRESENTATION_KEY, loadPresentation } from './presentation.js?v=facing23';
const $ = id => document.getElementById(id);
let presentationStorage;try{presentationStorage=window.localStorage;}catch{}
const presentation=loadPresentation(presentationStorage,matchMedia('(prefers-reduced-motion: reduce)').matches);
let reduceMotion=presentation.reduceMotion;
const backgroundCache=document.createElement('canvas');let backgroundSignature='';

const canvas = $('game'), ctx = canvas.getContext('2d');
function resizeCanvas() {
  const displayWidth=canvas.getBoundingClientRect().width;
  const scale=Math.min(presentation.quality==='low'?1:1.75,Math.max(1,displayWidth*(window.devicePixelRatio||1)/WIDTH));
  const width=Math.round(WIDTH*scale),height=Math.round(HEIGHT*scale);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
}
new ResizeObserver(resizeCanvas).observe(canvas);
window.addEventListener('resize',resizeCanvas);
resizeCanvas();

const images = {};
let selectedStage = 'tianmen';
let game = new Arena(), selected = 'lubu', opponent = 'zhao', started = false, ready = false;
let particles = [], slashes = [], trails = [], screenShake = 0, flash = 0;
let ultimateImpacts = [], healthEcho = [], lastFlashAt=-1;
let elapsed = 0, lastTime = 0, resultShown = false, soundOn = false, audio = null;
const held = [{}, {}];
let presentationWasPaused=false;
$('visual-settings').onclick=()=>{presentationWasPaused=game.paused;game.paused=true;clearInput();$('presentation').showModal();};
$('close-presentation').onclick=()=>$('presentation').close();
$('presentation').addEventListener('close',()=>{clearInput();if(started&&game.phase!=='matchOver')pause(presentationWasPaused);else game.paused=presentationWasPaused;});
function syncPresentation(){
  $('fx-quality').value=presentation.quality;$('fx-shake').value=Math.round(presentation.shake*100);
  $('fx-shake-value').textContent=`${Math.round(presentation.shake*100)}%`;
  $('fx-motion').checked=presentation.reduceMotion;$('fx-flashes').checked=presentation.reduceFlashes;
}
for(const id of ['fx-quality','fx-shake','fx-motion','fx-flashes'])$(id).addEventListener('input',()=>{
  presentation.quality=$('fx-quality').value;presentation.shake=Number($('fx-shake').value)/100;
  presentation.reduceMotion=$('fx-motion').checked;presentation.reduceFlashes=$('fx-flashes').checked;
  reduceMotion=presentation.reduceMotion;if(reduceMotion)screenShake=0;
  if(presentation.reduceFlashes)flash=0;
  syncPresentation();resizeCanvas();
  try{presentationStorage?.setItem(PRESENTATION_KEY,JSON.stringify(presentation));}catch{$('fx-note').textContent='Thiết lập có hiệu lực trong phiên này; trình duyệt không lưu được.';}
});
syncPresentation();
const fighterLoads = new Map();
let starting = false, soloRun = null, soloHudSignature = '';
let progressStorage;try{progressStorage=window.localStorage;}catch{}
const progress=createProgressStore(progressStorage);
const soloMenu=createSoloMenu({getPlayer:()=>selected,store:progress,onStart:startSolo});
const selection = createCharacterSelect(images, (player, enemy) => {
  selected = player; opponent = enemy;
  if (!started) game = new Arena({ player, opponent: enemy });
}, id => { selectedStage = id; });
const moveGuide = document.querySelector('#moves .moves-grid');
moveGuide.replaceChildren();
for (const [id, character] of Object.entries(CHARACTERS)) {
  const kit = fighterGuide(id);
  const section = document.createElement('section'), heading = document.createElement('h3');
  heading.textContent = `${character.name} · ${character.style}`;
  section.append(heading);
  for (const line of [`J → J → J → J — ${kit.combo.join(" → ")}. Đòn 4 hất văng. J J K kết thúc sớm, J J L nối skill.`,
    `L — ${kit.skill.name}. Hồi ${kit.skill.cooldown} giây. ${kit.skill.detail}`,
    `U — ${kit.ultimate.name}. 100 năng lượng · ${kit.ultimate.duration} giây. ${kit.ultimate.detail}`]) {
    const p = document.createElement('p'); p.textContent = line; section.append(p);
  }
  moveGuide.append(section);
}

const bindings = {
  KeyA: [0, 'left'], KeyD: [0, 'right'], KeyW: [0, 'jump'], KeyS: [0, 'block'],
  KeyJ: [0, 'light'], KeyK: [0, 'heavy'], KeyL: [0, 'skill'], KeyI: [0, 'dash'], KeyU: [0, 'ultimate'],
  ArrowLeft: [1, 'left'], ArrowRight: [1, 'right'], ArrowUp: [1, 'jump'], ArrowDown: [1, 'block'],
  Digit1: [1, 'light'], Digit2: [1, 'heavy'], Digit3: [1, 'skill'], Digit4: [1, 'dash'], Digit5: [1, 'ultimate'],
  Numpad1: [1, 'light'], Numpad2: [1, 'heavy'], Numpad3: [1, 'skill'], Numpad4: [1, 'dash'], Numpad5: [1, 'ultimate'],
};

function status(message) { $('match-status').textContent = message; }
function sound(kind) {
  if (!soundOn) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const oscillator = audio.createOscillator(), gain = audio.createGain();
    oscillator.connect(gain); gain.connect(audio.destination);
    const settings = { hit: [160, 42, .12, 'sawtooth'], block: [450, 110, .09, 'triangle'],
      attack: [330, 90, .08, 'triangle'], projectile: [700, 150, .21, 'sine'], ultimate: [100, 480, .8, 'sawtooth'],
      charge: [120, 900, .7, 'sine'], fight: [480, 800, .25, 'square'], dash: [220, 80, .1, 'sine'] };
    const [from, to, duration, type] = settings[kind] || [100, 50, .08, 'sine'];
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(to, audio.currentTime + duration);
    gain.gain.setValueAtTime(kind === 'ultimate' ? .055 : .035, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + duration);
    oscillator.start(); oscillator.stop(audio.currentTime + duration);
  } catch { soundOn = false; $('sound').textContent = 'Âm thanh không khả dụng'; }
}

function clearInput() {
  for (const input of held) for (const key of Object.keys(input)) delete input[key];
  game.inputs = [{}, {}];
}
async function loadFighter(id) {
  const c = CHARACTERS[id];
  const keys = [...new Set([...(id === 'yuefei' ? [] : [c.atlas, `${id}Combo`, ...(id === 'lubu' ? [] : [`${id}MountedCombo`])]), ...(HD_FIGHTER_KEYS[id] ?? []), ...(id === 'machao' ? ['machaoGallop','machaoCharge'] : [])])].filter(key => ASSET_FILES[key] && !images[key]);
  if (!keys.length) return;
  if (!fighterLoads.has(id)) fighterLoads.set(id, Promise.all(keys.map(key => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => { images[key] = image; if (key === c.atlas || key === 'yueHdSupport') images[id] = image; resolve(); };
    image.onerror = () => reject(new Error(`Ảnh ${c.name} chưa tải được. Chọn chiến tướng khác hoặc thử lại sau.`));
    image.src = `assets/${ASSET_FILES[key]}.png`;
  }))).finally(() => fighterLoads.delete(id)));
  await fighterLoads.get(id);
}

async function begin(mode, session = null) {
  if (starting) return false;
  starting = true;
  const encounter=session?.encounter();
  const player = session?.player??selected, enemy = encounter?.opponent??opponent;
  for (const id of ['start', 'training', 'versus', 'solo-launch']) $(id).disabled = true;
  try {
    status('Đang chuẩn bị hai chiến tướng…');
    await Promise.all([loadFighter(player), loadFighter(enemy)]);
    if (selected !== player || (!session && opponent !== enemy) || (session && soloRun !== session)) { status('Lựa chọn đã đổi. Chọn chế độ để bắt đầu.'); return false; }
  } catch (error) { status(error.message); return false; }
  finally {
    starting = false;
    for (const id of ['start', 'training', 'versus', 'solo-launch']) $(id).disabled = false;
  }
  game = new Arena(encounter?.options??{mode,player,opponent:enemy,difficulty:soloMenu.difficulty});
  if(session){session.beginBattle();selection.setStage(encounter.stage);if(session.mode==='challenge'){game.fighters[0].x=500;game.fighters[1].x=675;}if(session.mode==='campaign')saveCampaign(progress,session);}
  soloHudSignature='';$('solo-hud').hidden=!session;
  ultimateImpacts = []; healthEcho = []; particles = []; slashes = []; trails = []; screenShake = 0; flash = 0;
  started = true; resultShown = false;
  clearInput();
  for (const id of ['menu', 'pause-screen', 'result']) $(id).hidden = true;
  document.querySelector('.game-shell').classList.add('playing');
  document.querySelector('.game-shell').classList.remove('selecting');
  $('pause').disabled = false;
  status(mode === 'training' ? 'Luyện tập · đầy năng lượng · U để thử ultimate.' : mode === 'versus' ? 'Hai người · P1: WASD / J K L I U · P2: mũi tên / 1 2 3 4 5.' : 'Bạn đấu với máy · J → J → J → J để nối combo.');
  canvas.focus();updateSoloHud();return true;
}
async function startSolo({mode,player,difficulty,challenge,resume}){
  const checkpoint=mode==='campaign'&&resume?progress.data.campaigns[progressKey(player,difficulty)]?.active:null;
  const session=new SoloRun({mode,player,difficulty,challenge,checkpoint,advanced:hasAdvanced(progress.data)});
  soloRun=session;
  const ok=await begin(session.encounter().options.mode,session);
  if(!ok&&soloRun===session)soloRun=null;
  return {ok,message:$('match-status').textContent};
}
function restartCurrent(){
  if(!soloRun)return begin(game.mode);
  if(soloRun.result?.won&&!soloRun.result.finished)return continueSolo();
  if((soloRun.mode==='survival'&&!soloRun.result)||(soloRun.result?.finished&&(soloRun.result.won||soloRun.mode!=='campaign'))){
    soloRun=new SoloRun({mode:soloRun.mode,player:soloRun.player,difficulty:soloRun.difficulty,challenge:soloRun.challenge?.id,advanced:hasAdvanced(progress.data)});
  }
  return begin(soloRun.encounter().options.mode,soloRun);
}
function continueSolo(){
  if(!soloRun)return begin(game.mode);
  if(soloRun.result?.won&&!soloRun.result.finished)soloRun.advance();
  else if(soloRun.result?.finished)return restartCurrent();
  return begin(soloRun.encounter().options.mode,soloRun);
}
function updateSoloHud(){
  if(!soloRun)return;
  const node=soloRun.encounter(),tracker=soloRun.tracker;
  $('solo-hud-title').textContent=node.title;
  const elapsed=soloRun.seconds+(soloRun.result?0:tracker.seconds(game));
  const meta=`${DIFFICULTIES[game.difficulty].name} · ${soloRun.wins} trận thắng · ${soloRun.score} điểm · ${Math.floor(elapsed)} giây`;
  if($('solo-hud-meta').textContent!==meta)$('solo-hud-meta').textContent=meta;
  $('solo-hud-brief').textContent=soloRun.mode==='challenge'?`${soloRun.challenge.keys} · ${node.brief}`:node.brief;
  const goals=soloRun.mode==='challenge'?[{label:soloRun.challenge.name,current:soloRun.challenge.goal==='guard'?Math.min(3,tracker.blocks):tracker.challengeDone(soloRun.challenge)?1:0,target:soloRun.challenge.goal==='guard'?3:1}]:node.goals.map(g=>({label:g.label,current:Math.min(g.target,tracker.goalValue(g,game)),target:g.target}));
  const html=goals.map(g=>`<li data-complete="${g.current>=g.target}">${g.label}: ${g.current}/${g.target}</li>`).join('');
  if(html!==soloHudSignature){$('solo-hud-goals').innerHTML=html;soloHudSignature=html;}
}
function menu() {
  clearInput(); started = false; resultShown = false;soloRun=null;$('solo-hud').hidden=true;
  game = new Arena({ player: selected, opponent });
  for (const id of ['pause-screen', 'result']) $(id).hidden = true;
  $('menu').hidden = false; $('pause').disabled = true;
  document.querySelector('.game-shell').classList.remove('playing');
  document.querySelector('.game-shell').classList.add('selecting');
  status('Chọn nhân vật và chế độ để vào trận.');
  $('solo-launch').focus({preventScroll:true});
}
function pause(value = !game.paused) {
  if (!started || game.phase === 'matchOver') return;
  game.paused = value;
  clearInput(); $('pause-screen').hidden = !value;
  if (value) $('resume').focus(); else canvas.focus();
}
function press(index, action) {
  if (index === 1 && game.mode !== 'versus') return;
  if (['left', 'right', 'block'].includes(action)) held[index][action] = true;
  else if (started && !game.paused) {
    const success = game.command(index, action);
    if (!success && index === 0 && action === 'ultimate' && game.phase === 'fight' && game.fighters[0].meter < 100)
      status(`Ultimate cần 100 năng lượng · hiện có ${Math.floor(game.fighters[0].meter)}.`);
  }
}

addEventListener('keydown', e => {
  if (e.code === 'Escape') {
    if ($('moves').open || $('solo-menu').open || $('presentation').open) return;
    e.preventDefault(); if (!e.repeat) pause(); return;
  }
  if ($('solo-menu').open || $('moves').open || $('presentation').open || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === '?' && !e.repeat) { openHelp(); return; }
  if (e.code === 'KeyR' && started && !e.repeat) { restartCurrent(); return; }
  const binding = bindings[e.code];
  if (!binding || !started || game.paused || e.target.tagName === 'BUTTON') return;
  e.preventDefault();
  if (!e.repeat) press(...binding);
});
addEventListener('keyup', e => {
  const binding = bindings[e.code];
  if (binding) delete held[binding[0]][binding[1]];
});
addEventListener('blur', () => { clearInput();if($('presentation').open)presentationWasPaused=true;if(started)pause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearInput();if($('presentation').open)presentationWasPaused=true;pause(true); } });
for (const button of document.querySelectorAll('[data-key]')) {
  button.addEventListener('pointerdown', e => {
    e.preventDefault(); button.setPointerCapture(e.pointerId);
    press(0, button.dataset.key);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(event, () => { delete held[0][button.dataset.key]; });
}
$('solo-launch').onclick=()=>soloMenu.open();
$('start').onclick = () => begin('ai');
$('training').onclick = () => begin('training');
$('versus').onclick = () => begin('versus');
$('pause').onclick = () => pause();
$('resume').onclick = () => pause(false);
$('restart').onclick=restartCurrent;
$('rematch').onclick=continueSolo;
$('back').onclick = $('result-back').onclick = menu;
function openHelp() {
  if (started && !game.paused) pause(true);
  $('moves').showModal();
}
$('help').onclick = openHelp;
$('close-help').onclick = () => $('moves').close();
$('sound').onclick = () => {
  soundOn = !soundOn;
  $('sound').textContent = `Âm thanh: ${soundOn ? 'bật' : 'tắt'}`;
  $('sound').setAttribute('aria-pressed', String(soundOn));
  if (soundOn) sound('fight');
};
$('fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.querySelector('.game-shell').requestFullscreen();
  } catch { status('Trình duyệt không cho phép toàn màn hình. Bạn vẫn có thể chơi bình thường.'); }
};

function burst(x, y, color, count = 24, power = 1) {
  const budget=FX_LIMITS[presentation.quality].particles;
  count=Math.min(Math.ceil(count*(presentation.quality==='low'?.45:1)),Math.max(0,budget-particles.length));
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2, speed = (80 + Math.random() * 360) * power;
    particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: .25 + Math.random() * .45, max: .7, size: 2 + Math.random() * 4, color });
  }
}
function handleEvents() {
  for (const e of game.drainEvents()) {
    const f = game.fighters[e.index];
    soloRun?.observe(e,game);
    if (e.type === 'hit' || e.type === 'block') {
      const tier=feedbackTier(e),color=e.type==='block'?'#aee8ff':CHARACTERS[f.id].color;
      burst(e.x,e.y,color,tier.particles,tier.power);screenShake=addTrauma(screenShake,tier.trauma);
      slashes.push({x:e.x,y:e.y,life:e.finisher?.32:.23,max:e.finisher?.32:.23,color,face:f.face,impact:e.type==='hit',guard:e.type==='block',heavy:e.finisher});
      if (e.combo >= 2 && e.type === 'hit') status(`${CHARACTERS[f.id].name}: ${e.combo} HIT · ${f.comboDamage} sát thương.`);
      sound(e.type);
    } else if (e.type === 'swing') {
      slashes.push({ x: f.x + f.face * 110, y: FLOOR - f.y - 160,
        life: e.kind === 'light' ? .24 : .42, max: e.kind === 'light' ? .24 : .42,
        color: CHARACTERS[f.id].color, face: f.face, ring: false, heavy: e.kind !== 'light', variant: e.variant });
      sound('attack');
    } else if (e.type === 'ultimate') {
      if(!reduceMotion&&!presentation.reduceFlashes&&elapsed-lastFlashAt>.4){flash=.045;lastFlashAt=elapsed;} screenShake = 0;
      burst(f.x, FLOOR - 30, CHARACTERS[f.id].color, 30, .6);
      status(`${CHARACTERS[f.id].name} — ${e.text}!`); sound('ultimate');
    } else if (e.type === 'ultimateWindup') {
      if (f.ultCast?.spec.kind === 'beam') sound('charge');
    } else if (e.type === 'ultimateReady') {
      burst(f.x, FLOOR - 40, CHARACTERS[f.id].color, 50, 1.3);
    } else if (e.type === 'ultimateImpact') {
      ultimateImpacts.push({ ...e, life:e.final ? .65 : .4, max:e.final ? .65 : .4 });
      ultimateImpacts = ultimateImpacts.slice(-20);
      if (e.final) screenShake=addTrauma(screenShake,.12);
    } else if (e.type === 'ultimateInterrupted') {
      status(`${CHARACTERS[f.id].name}: tuyệt kỹ bị ngắt!`);
    } else if (e.type === 'ultimateEnd') {
      burst(f.x, FLOOR - 100, CHARACTERS[f.id].color, 10, .3);
    } else if (e.type === 'immune') {
      burst(e.x, e.y, '#e6c18a', 10, .6);
    } else if (e.type === 'dragonStrike') {
      screenShake=addTrauma(screenShake,.45); burst(f.x, FLOOR - 180, '#79edff', 22);
    } else if (e.type === 'thunder') {
      slashes.push({ x: e.x, y: e.y, life: .4, max: .4, color: CHARACTERS[f.id].color, face: 1, thunder: true });
      screenShake=addTrauma(screenShake,.35);
    } else if (e.type === 'shockwave') {
      slashes.push({ x: f.x, y: FLOOR - f.y - 30, life: .45, max: .45, color: CHARACTERS[f.id].color,
        face: 1, ring: true, range: e.range });
    } else if (e.type === 'lanceVolley' || e.type === 'ultimatePulse') {
      burst(f.x + f.face * 100, FLOOR - 235, CHARACTERS[f.id].color, 12, .6);
    } else if (e.type === 'dash') {
      trails.push({ index: f.index, x: e.x ?? f.x, y: e.y ?? f.y, face: f.face, life: .25 }); sound('dash');
    } else if (e.type === 'land') burst(e.x, FLOOR, '#e3c9a0', 8, .4);
    else if (e.type === 'projectile') sound('projectile');
    else if (e.type === 'fight') { status(game.mode === 'training' ? 'Luyện tập · U để thử ultimate · đối thủ đứng yên.' : 'Giao chiến! J → J → J → J để nối combo.'); sound('fight'); }
    else if (e.type === 'roundOver' || e.type === 'matchOver') {
      status(e.winner < 0 ? 'Hiệp đấu hòa.' : `${CHARACTERS[game.fighters[e.winner].id].name} thắng hiệp ${game.round}.`);
      if (e.type === 'matchOver') showResult();
    }
  }
}
function showResult() {
  if (resultShown) return;
  resultShown = true;
  if(soloRun){
    const unlockedBefore=hasAdvanced(progress.data),result=soloRun.settle(game),mode=soloRun.mode;
    if(mode==='campaign')saveCampaign(progress,soloRun,result);
    else if(mode==='challenge')saveChallenge(progress,soloRun,result);
    else saveRecord(progress,soloRun,result);
    $('winner').textContent=mode==='challenge'?'Hoàn thành thử thách':result.won?(result.finished?`Hoàn thành ${SOLO_MODES[mode]}`:'Vượt qua đối thủ'):mode==='survival'?`Trụ được ${soloRun.wins} lượt`:'Chưa vượt qua đối thủ';
    $('result-detail').textContent=`${soloRun.encounter().title} · ${DIFFICULTIES[soloRun.difficulty].name}. ${mode==='challenge'?`${result.seconds.toFixed(1)} giây.`:`${soloRun.wins} trận thắng · ${soloRun.score} điểm.`}${mode==='campaign'&&result.won?` Mục tiêu: ${result.stars}/3.${result.completed.length?` ${result.completed.join('; ')}.`:''}`:''}${mode==='survival'&&result.won?' Tiếp tục với máu còn lại +15% máu tối đa.':''}${!unlockedBefore&&hasAdvanced(progress.data)?' Đã mở ba thử thách nâng cao.':''}${progress.warning?` ${progress.warning}`:''}`;
    $('rematch').textContent=result.won&&!result.finished?(mode==='survival'?'Lượt tiếp theo':'Trận tiếp theo'):mode==='campaign'&&!result.won?'Thử lại chặng này':'Chơi lại';
    $('result').hidden=false;clearInput();$('rematch').focus();updateSoloHud();return;
  }
  $('rematch').textContent='Tái đấu';
  const winner = game.fighters[game.winner];
  $('winner').textContent = `${CHARACTERS[winner.id].name} chiến thắng`;
  $('result-detail').textContent = `${game.fighters[0].wins} — ${game.fighters[1].wins} · ${game.mode === 'versus' ? 'Đối kháng hai người' : game.winner === 0 ? 'Bạn đã chinh phục đấu trường.' : 'Tái đấu để phục thù.'}`;
  $('result').hidden = false;
  clearInput(); $('rematch').focus();
}

function polygon(points, fill, stroke, line = 2) {
  ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function text(value, x, y, size = 20, color = '#fff4e4', align = 'left', font = 'ArenaSans') {
  ctx.fillStyle = color; ctx.font = `700 ${size}px ${font}`; ctx.textAlign = align;
  ctx.fillText(value, x, y);
}

function sprite(f, alpha = 1, override = null) {
  const clip = override === null || f.id === 'zhao' || CHARACTERS[f.id].atlas || ['machao', 'dianwei', 'fenrir', 'nemesis'].includes(f.id) ? animationFor(f) : { sheet: f.id, columns: 3, rows: 2, row: Math.floor(override / 3), frame: override % 3 };
  const image = images[clip.sheet];
  if (!image) return;
  const cellW = image.width / clip.columns;
  const { size, anchorX, top, height, offsetY, heightPx } = spriteGeometry(clip);
  // Movement is drawn leg/arm articulation; only the idle stance has a small breathing offset.
  const sway = reduceMotion || f.id === 'zhao' || CHARACTERS[f.id].atlas || ['machao', 'dianwei', 'fenrir', 'nemesis'].includes(f.id) || clip.clip !== 'idle' ? 0 : Math.sin(f.age * 3) * 1.5;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(f.x, FLOOR - f.y + sway);
  ctx.scale(f.face, 1);
  if (f.hp <= 0) { ctx.rotate(-.8); ctx.globalAlpha *= .6; }
  ctx.filter = f.flash > 0&&!presentation.reduceFlashes ? 'brightness(1.35)' : 'none';
  ctx.drawImage(image, clip.frame * cellW, top * image.height, cellW, height * image.height,
    -size * anchorX, offsetY, size, heightPx);
  ctx.restore();
}

function drawAura(f) {
  if (f.ultimate <= 0) return;
  ctx.save(); const color = CHARACTERS[f.id].color;
  ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.globalAlpha = .55;
  ctx.beginPath(); ctx.ellipse(f.x, FLOOR - f.y - 3, 160, 20, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = .17;
  polygon([[f.x - 160, FLOOR], [f.x - 80, FLOOR - 440], [f.x + 20, FLOOR - 500], [f.x + 140, FLOOR]], color);
  ctx.restore();
}

function drawFighter(f) {
  ctx.save(); ctx.fillStyle = '#07080c80';
  ctx.beginPath(); ctx.ellipse(f.x, FLOOR + 2, isMounted(f) ? 150 : 78, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  drawAura(f);
  sprite(f);
  if (f.block) {
    ctx.save(); ctx.strokeStyle = '#d9f3ff'; ctx.globalAlpha = .65; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(f.x + f.face * 65, FLOOR - 165, 35, 110, f.face * -.15, -1.4, 1.4); ctx.stroke(); ctx.restore();
  }
  if (f.ultimate > 0 && !f.ultIntro) {
    text(`${f.ultCast ? `${f.ultCast.step}/${f.ultCast.total} · ${f.ultCast.name}` : f.id === 'lubu' ? 'GOD MODE' : CHARACTERS[f.id].ultimate}  ${f.ultimate.toFixed(1)}s`, f.x, FLOOR - 438 - f.y, 14, CHARACTERS[f.id].color, 'center');
  }
}

function drawProjectile(p) {
  if (p.delay > 0) return;
  const f = game.fighters[p.owner], color = CHARACTERS[f.id].color;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.direction, 1); ctx.rotate(Math.atan2(p.vy, p.speed));
  drawProjectileWake(ctx,p,color,elapsed,reduceMotion,presentation.quality);
  ctx.globalAlpha = .2; polygon([[-180, -12], [0, -20], [64, 0], [0, 20], [-180, 12]], color);
  ctx.globalAlpha = 1;
  if (p.dragon) {
    ctx.strokeStyle = color; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-110, 5);
    ctx.bezierCurveTo(-80, -40, -45, 35, 20, -3); ctx.stroke();
    polygon([[15, -15], [38, -12], [58, 0], [28, 17], [8, 8], [0, -4]], '#d7fbff', color);
    polygon([[7, -8], [-10, -34], [25, -11]], color);
    ctx.fillStyle = '#006a84'; ctx.fillRect(30, -5, 7, 4);
  } else if (['ring', 'orb', 'ice', 'wind', 'crescent'].includes(p.kind)) {
    ctx.strokeStyle = color; ctx.lineWidth = p.kind === 'ring' ? 8 : 4;
    ctx.beginPath(); ctx.ellipse(-22, 0, p.kind === 'wind' ? 18 : 27, p.kind === 'orb' ? 27 : 36, 0, -.9, 4.5); ctx.stroke();
    if (p.kind === 'orb') { ctx.fillStyle = color; ctx.globalAlpha = .5; ctx.fill(); }
    if (p.kind === 'ice') polygon([[-55, -8], [0, 0], [-55, 8], [-35, 0]], '#e6fbff', color);
  } else if (p.kind === 'lightning') {
    ctx.strokeStyle = '#f8ffde'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-65, -14); ctx.lineTo(-48, 9); ctx.lineTo(0, 0); ctx.stroke();
  } else if (p.kind === 'beam') {
    ctx.strokeStyle = color; ctx.lineWidth = p.ultimate ? 28 : 10;
    ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(0, 0); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  } else if (p.kind === 'missile') {
    polygon([[-58, -9], [-10, -9], [0, 0], [-10, 9], [-58, 9]], '#dddcca', '#69775b');
    polygon([[-58, -6], [-85 - Math.sin(elapsed * 50) * 12, 0], [-58, 6]], '#ffbc62');
  } else if (p.kind === 'sword' || p.kind === 'feather') {
    polygon([[-90, -5], [-20, -9], [0, 0], [-20, 9], [-90, 5], [-65, 0]], color, '#fff5d5', 2);
  } else if (p.kind === 'javelin') {
    ctx.strokeStyle = '#eef5df'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-18, 0); ctx.stroke();
    polygon([[-30, -9], [2, 0], [-30, 9], [-21, 0]], '#e5eee6', '#d4b46e', 1);
    polygon([[-22, -3], [-8, 0], [-22, 3]], '#e95e59');
  } else {
    ctx.strokeStyle = '#f7dfff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-14, 0); ctx.stroke();
    polygon([[-25, -11], [0, 0], [-25, 11], [-16, 0]], color, '#fbeaff', 1);
  }
  ctx.restore();
}

function drawEffects(dt) {
  for (const mark of slashes) {mark.life-=dt;drawCombatMark(ctx,mark,presentation.quality,presentation.reduceFlashes);}
  slashes=slashes.filter(s=>s.life>0).slice(-FX_LIMITS[presentation.quality].marks);
  for (const p of particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 460 * dt;
    ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.strokeStyle = p.color; ctx.lineWidth = p.size;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  particles = particles.filter(p => p.life > 0).slice(-FX_LIMITS[presentation.quality].particles);
}

function hud(dt) {
  ctx.save();
  ctx.fillStyle = '#100e18b8'; ctx.fillRect(0, 0, WIDTH, 116);
  for (const f of game.fighters) {
    const left = f.index === 0, info = CHARACTERS[f.id];
    const portraitX = left ? 22 : 1174, startX = left ? 120 : 730;
    polygon([[portraitX, 12], [portraitX + 84, 12], [portraitX + 84, 96], [portraitX, 96]], '#211d29', '#d8b57e', 2);
    if (images[`${f.id}Portrait`]) {
      const image = images[`${f.id}Portrait`];
      ctx.save(); ctx.beginPath(); ctx.rect(portraitX + 3, 15, 78, 78); ctx.clip();
      paintPortrait(ctx, image, f.id, portraitX + 2, 14, 80, !left);
      ctx.restore();
    }
    text(info.name.toUpperCase(), left ? startX : startX + 430, 32, 23, '#fff3df', left ? 'left' : 'right', 'ArenaSans');
    text(info.title, left ? startX : startX + 430, 49, 10, '#c6b7bf', left ? 'left' : 'right');
    polygon([[startX, 59], [startX + 430, 59], [startX + 419, 85], [startX - 11, 85]], '#27212d', '#e6c18a');
    ctx.save(); ctx.beginPath(); ctx.rect(startX - 6, 63, 432, 18); ctx.clip();
    let echo=healthEcho[f.index];
    if(!echo||echo.round!==game.round||f.hp>echo.hp)echo=healthEcho[f.index]={hp:f.hp,last:f.hp,hold:0,round:game.round};
    if(f.hp<echo.last){echo.hold=.25;echo.last=f.hp;}
    echo.hold=Math.max(0,echo.hold-dt);if(!echo.hold)echo.hp=Math.max(f.hp,echo.hp-dt*f.maxHp*1.7);
    const echoWidth=425*echo.hp/f.maxHp;ctx.fillStyle='#f4c394';ctx.fillRect(left?startX-4:startX+422-echoWidth,63,echoWidth,18);
    ctx.fillStyle = info.color;
    const healthWidth = 425 * f.hp / f.maxHp;
    ctx.fillRect(left ? startX - 4 : startX + 422 - healthWidth, 63, healthWidth, 18);
    ctx.fillStyle = '#ffffff3b'; ctx.fillRect(startX - 4, 63, 425, 5);
    ctx.restore();
    text(`${Math.ceil(f.hp)} / ${f.maxHp}`, left ? startX : startX + 425, 103, 10, '#f0e2dc', left ? 'left' : 'right');
    for (let n = 0; n < 2; n++) {
      const x = left ? startX + 385 - n * 22 : startX + 20 + n * 22;
      polygon([[x, 92], [x + 7, 99], [x, 106], [x - 7, 99]], n < f.wins ? '#e6c18a' : '#25202b', '#e6c18a', 1.5);
    }
    const mx = left ? 38 : 872, my = 663, mw = 370;
    polygon([[mx, my], [mx + mw, my], [mx + mw - 10, my + 20], [mx - 10, my + 20]], '#241c2d', '#e6c18a', 2);
    ctx.fillStyle = info.color;
    ctx.fillRect(mx + 1, my + 4, (mw - 13) * f.meter / 100, 12);
    ctx.strokeStyle = '#19131c'; ctx.lineWidth = 3;
    for (let n = 1; n < 5; n++) { ctx.beginPath(); ctx.moveTo(mx + n * 72, my + 3); ctx.lineTo(mx + n * 72 - 5, my + 17); ctx.stroke(); }
    text(f.ultIntro ? 'ĐANG TRIỆU HỒI / VẬN SỨC' : ultimateBusy(f) ? `TUYỆT KỸ · ${f.ultStep}/${ultimateSpec(f.id, info).shots}${f.id === 'machao' ? ` · ${f.ultSpears}/6 THƯƠNG` : ''}` : f.ultimate > 0 ? `${f.id === 'lubu' ? 'GOD MODE' : 'CƯỜNG HÓA'} · ${f.ultimate.toFixed(1)}s` : f.meter >= 100 ? `ULTIMATE READY · ${left ? 'U' : '5'}` : `ENERGY  ${Math.floor(f.meter)}%`, mx, my - 10, 12, f.meter >= 100 ? info.color : '#ddd0dc');
    text(`${info.skill}  ${f.cooldown > 0 ? f.cooldown.toFixed(1) + 's' : 'READY'}`, mx, 704, 11, '#e9dce6');
    if (f.action?.comboStep) text(`${f.action.comboStep}/4 · ${f.action.name}`, left ? 145 : 1135, 137, 13, info.color, left ? 'left' : 'right');
    if (f.combo >= 2 && game.time < f.comboUntil) {
      const x = left ? 245 : 1035;
      text(`${f.combo}`, x, 217, 68, '#ffe2ac', 'center', 'ArenaSans');
      text('HIT COMBO', x, 240, 17, '#fff0db', 'center');
      text(`${f.comboDamage} DAMAGE`, x, 260, 11, info.color, 'center');
    }
  }
  polygon([[579, 0], [701, 0], [685, 96], [595, 96]], '#15101de6', '#d8b57e', 2);
  text(game.mode === 'training' ? '∞' : String(Math.ceil(game.timer)).padStart(2, '0'), 640, 61, 57, '#fff4e4', 'center', 'ArenaSans');
  text(`ROUND ${game.round}`, 640, 84, 12, '#e6c18a', 'center');
  text(soloRun ? SOLO_MODES[soloRun.mode].toUpperCase() : game.mode === 'training' ? 'LUYỆN TẬP' : game.mode === 'versus' ? 'PLAYER VS PLAYER' : 'PLAYER VS CPU', 640, 690, 11, '#f3d9b5', 'center');
  text(STAGES[selectedStage].name.toUpperCase(), 640, 707, 9, '#c4b4bc', 'center');
  ctx.restore();
}

function render(dt) {
  elapsed += dt;
  ctx.setTransform(canvas.width/WIDTH,0,0,canvas.height/HEIGHT,0,0);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.save();
  const shake=cameraOffset(screenShake,elapsed,reduceMotion?0:presentation.shake);ctx.translate(shake.x,shake.y);
  const stage = STAGES[selectedStage], background = images[`stage_${selectedStage}`];
  if (background) {
    const signature=`${selectedStage}:${canvas.width}:${canvas.height}`;
    if(backgroundSignature!==signature){backgroundCache.width=canvas.width;backgroundCache.height=canvas.height;const bg=backgroundCache.getContext('2d');bg.imageSmoothingQuality='high';bg.drawImage(background,0,0,backgroundCache.width,backgroundCache.height);backgroundSignature=signature;}
    ctx.drawImage(backgroundCache,0,0,WIDTH,HEIGHT);
  }
  else { ctx.fillStyle = '#1c1821'; ctx.fillRect(0, 0, WIDTH, HEIGHT); }
  drawStageAtmosphere(ctx,stage,elapsed,reduceMotion,presentation.quality);
  ctx.globalAlpha = 1;
  for (const t of trails) {
    t.life -= dt;
    if(!reduceMotion)sprite({ ...game.fighters[t.index], x: t.x, y: t.y, face: t.face }, Math.max(0, t.life * .9), 1);
  }
  trails = trails.filter(t => t.life > 0);
  drawUltimateGround(ctx, game, reduceMotion, presentation.quality);
  for (const f of game.fighters) drawFighter(f);
  for (const p of game.projectiles) drawProjectile(p);
  drawEffects(dt);
  drawUltimateImpacts(ctx, ultimateImpacts, game.fighters, dt, reduceMotion, (f,alpha)=>sprite(f,alpha), presentation.quality, presentation.reduceFlashes);
  ultimateImpacts = ultimateImpacts.filter(effect => effect.life > 0);
  ctx.restore();
  screenShake = decayTrauma(screenShake,dt);
  if (flash > 0) { ctx.fillStyle = `rgba(255,238,255,${Math.max(0, flash)})`; ctx.fillRect(0, 0, WIDTH, HEIGHT); flash -= dt; }
  hud(dt);
  drawUltimateIntro(ctx, game, (f,x,y,size)=>paintPortrait(ctx,images[`${f.id}Portrait`],f.id,x,y,size,Boolean(f.index)));
  if (started && game.phase === 'countdown') {
    const label = game.phaseTime > 1.2 ? `HIỆP ${game.round}` : 'GIAO CHIẾN';
    text(label, 640, 325, 72, '#150d1e', 'center', 'ArenaSans');
    text(label, 637, 321, 72, '#ffebc7', 'center', 'ArenaSans');
  }
  if (started && game.phase === 'roundOver') {
    const winner = game.winner < 0 ? 'HÒA' : `${CHARACTERS[game.fighters[game.winner].id].name.toUpperCase()} THẮNG`;
    ctx.fillStyle = '#140f1bbd'; ctx.fillRect(0, 270, WIDTH, 130);
    text(game.timer <= 0 ? 'HẾT GIỜ' : 'K.O.', 640, 318, 45, '#e6c18a', 'center', 'ArenaSans');
    text(winner, 640, 365, 30, '#fff2dc', 'center', 'ArenaSans');
  }
}

function frame(timestamp) {
  const dt = Math.min((timestamp - (lastTime || timestamp)) / 1000, .05);
  lastTime = timestamp;
  if (started && !game.paused && !$('moves').open) {
    game.setInput(0, { ...held[0] });
    if (game.mode === 'versus') game.setInput(1, { ...held[1] });
    game.step(dt); handleEvents();
    if(soloRun?.mode==='challenge'&&game.phase==='fight'&&soloRun.tracker.challengeDone(soloRun.challenge))game.finishPractice();
    updateSoloHud();
  }
  render(game.paused || $('moves').open ? 0 : dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

async function load() {
  try {
    const optional = new Set([...Object.values(HD_FIGHTER_KEYS).flat(), 'lubuSummon','lubuGallop','lubuGodBow','machaoGallop','machaoCharge', ...Object.entries(CHARACTERS).flatMap(([id, c]) => [c.atlas, `${id}Combo`, `${id}MountedCombo`]).filter(Boolean)]);
    const bootAssets = [
      ...Object.entries(ASSET_FILES).filter(([key]) => !optional.has(key)).map(([key,file]) => [key,`assets/${file}.png`]),
      ...Object.entries(STAGES).map(([id,stage]) => [`stage_${id}`,`assets/${stage.file}.png`]),
      ...Object.entries(CHARACTERS).map(([id,c]) => [`${id}Portrait`,c.boxart]),
    ];
    await Promise.all(bootAssets.map(([key, file]) => new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => { images[key] = image; resolve(); };
      image.onerror = () => reject(new Error(`Không tải được ${file}`));
      image.src = file;
    })));
    for (const [id, character] of Object.entries(CHARACTERS)) if (character.atlas) images[id] = images[character.atlas];
    ready = true; $('loading').hidden = true;
    selection.refresh();
    for (const id of ['start', 'training', 'versus', 'solo-launch']) $(id).disabled = false;
    menu();
  } catch (error) {
    $('load-status').textContent = `${error.message}. Kiểm tra file rồi tải lại trang.`;
    const button = document.createElement('button'); button.textContent = 'Thử lại';
    button.onclick = () => location.reload(); $('loading').querySelector('.panel').append(button);
  }
}
load();

// Read-only browser diagnostics; combat tests use the exported Arena directly.
window.arenaState = () => ({ ready, started, stage: selectedStage, mode: game.mode, phase: game.phase, paused: game.paused,
  presentation:{...presentation,trauma:screenShake,particles:particles.length,marks:slashes.length},
  solo:soloRun?{mode:soloRun.mode,player:soloRun.player,difficulty:soloRun.difficulty,index:soloRun.index,wins:soloRun.wins,score:soloRun.score,challenge:soloRun.challenge?.id??null,goals:soloRun.mode==='challenge'?soloRun.tracker.challengeDone(soloRun.challenge):null}:null, difficulty:game.difficulty, round: game.round, timer: game.timer, cinematic: game.cinematic ? { ...game.cinematic } : null, projectiles: game.projectiles.length,
  shots: game.projectiles.map(p => ({ x: p.x, y: p.y, originX: p.originX, originY: p.originY, delay: p.delay, kind: p.kind })),
  fighters: game.fighters.map(f => ({ id: f.id, x: f.x, y: f.y, hp: f.hp, maxHp: f.maxHp, meter: f.meter,
    action: f.action?.kind ?? null, comboStep: f.action?.comboStep ?? 0, actionName: f.action?.name ?? null, queued: f.buffered.length, combo: f.combo, ultimate: f.ultimate, ultimateShots: f.ultShots, ultimateStep:f.ultStep, ultimateSpears:f.ultSpears, ultimateCast:f.ultCast ? { step:f.ultCast.step, total:f.ultCast.total, name:f.ultCast.name, elapsed:f.ultCast.elapsed, windup:f.ultCast.windup, triggered:f.ultCast.triggered, final:f.ultCast.final, type:f.ultCast.spec.type } : null, wins: f.wins,
    animation: animationFor(f) })) });
