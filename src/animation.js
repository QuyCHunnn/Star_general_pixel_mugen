// Six drawn frames per clip. Attack playback follows simulation time, including hit stop.
import { CHARACTERS, isMounted } from './roster.js?v=crossover21';
import { SPRITE_LAYOUT } from './sprite-layout.js?v=crossover21';

export const SPRITE_METRICS = {
  foot: { size: 430, anchorX: .47, anchorY: .94 },
  mounted: { size: 565, anchorX: .47, anchorY: .94 },
};

export function spriteGeometry(clip) {
  const layout = SPRITE_LAYOUT[clip.sheet];
  const base = SPRITE_METRICS[clip.mounted ? 'mounted' : 'foot'];
  const metrics = layout?.size ? { ...base, size: layout.size } : base;
  if (!layout) return { top: clip.row / clip.rows, height: 1 / clip.rows,
    offsetY: -metrics.size * metrics.anchorY, heightPx: metrics.size, ...metrics };
  const [top, end, baseline] = layout.frames[clip.row][clip.frame];
  const scale = metrics.size / (layout.width / clip.columns);
  return { ...metrics, top: top / layout.height, height: (end - top) / layout.height,
    offsetY: (top - baseline) * scale, heightPx: (end - top) * scale };
}

export function muzzleOffset(f) {
  const mode = isMounted(f) ? 'mounted' : 'foot';
  const metrics = SPRITE_METRICS[mode], [u, v] = CHARACTERS[f.id].muzzle[mode];
  if (['fenrir','nemesis'].includes(f.id)) {
    const layout=SPRITE_LAYOUT[`${f.id}Skill`],size=layout?.size??430;
    return {x:(.73-metrics.anchorX)*size*f.face,y:layout?((1+.46)*layout.height/2-layout.frames[1][0][2])/(layout.width/3)*size:-180};
  }
  if (f.id === 'lubu' && mode === 'mounted' && SPRITE_LAYOUT.lubuGodBow) {
    const layout=SPRITE_LAYOUT.lubuGodBow, baseline=layout.frames[1][0][2];
    return { x:(.76-metrics.anchorX)*metrics.size*f.face, y:((1+.35)*layout.height/2-baseline)/(layout.width/3)*metrics.size };
  }
  if(f.id==='guanyu'&&mode==='foot'&&SPRITE_LAYOUT.guanHdSkill){
    const layout=SPRITE_LAYOUT.guanHdSkill,baseline=layout.frames[1][0][2];
    return {x:(.73-metrics.anchorX)*metrics.size*f.face,y:((1+.46)*layout.height/2-baseline)/(layout.width/3)*metrics.size};
  }
  if(f.id==='yuefei'&&SPRITE_LAYOUT.yueHdSkill){
    const layout=SPRITE_LAYOUT[f.ultCast?'yueHdUltimate':'yueHdSkill'],baseline=layout.frames[1][0][2];
    return {x:(.73-metrics.anchorX)*metrics.size*f.face,y:((1+.46)*layout.height/2-baseline)/(layout.width/3)*metrics.size};
  }
  if (f.id === 'zhao') {
    const layout = SPRITE_LAYOUT[mode === 'mounted' ? 'zhaoMountedSkill' : 'zhaoSkill'];
    const baseline = layout.frames[1][0][2]; // release is logical frame 3, row 1 / column 0.
    return { x: (u - metrics.anchorX) * metrics.size * f.face,
      y: ((1 + v) * layout.height / 2 - baseline) / (layout.width / 3) * metrics.size };
  }
  const layout = SPRITE_LAYOUT[`${f.id}Animation`];
  const row = CHARACTERS[f.id].atlas && f.ultimate > 0 && !f.action ? 5 : 3;
  const rows = CHARACTERS[f.id].atlas ? 6 : 5;
  const sourceY = (row + v) * (layout?.height ?? 1) / rows;
  return { x: (u - metrics.anchorX) * metrics.size * f.face,
    y: layout ? (sourceY - layout.frames[row][3][2]) / (layout.width / 6) * metrics.size
      : (v - metrics.anchorY) * metrics.size };
}

export function attackFrame(action, character, impact = action.kind === 'skill' && character === 'lubu' ? 4 : 3) {
  if (action.elapsed < action.windup) {
    return Math.min(impact - 1, Math.floor(action.elapsed / action.windup * impact));
  }
  const recovery = (action.elapsed - action.windup) / (action.duration - action.windup);
  return Math.min(5, impact + Math.floor(recovery * (6 - impact)));
}

export function animationFor(f) {
  const hdPose=(sheet,clip,frame,mounted=false)=>({sheet,clip,mounted,columns:3,rows:2,row:Math.floor(frame/3),frame:frame%3});
  if (['fenrir','nemesis'].includes(f.id)) {
    const pose=(name,clip,frame)=>hdPose(f.id+name,clip,frame);
    if(f.hp<=0||f.stun>0)return pose('Support','hurt',2);
    if(f.ultIntro)return pose('Ultimate','ultimate',Math.min(2,Math.floor(f.ultIntro.elapsed/f.ultIntro.duration*3)));
    if(f.ultCast){const cast=f.ultCast;const sheet=f.id==='nemesis'?(cast.final?'Melee3':'Ultimate'):cast.step===1?'Ultimate':cast.final?'Melee4':'Melee3';return pose(sheet,'ultimate',attackFrame(cast,f.id));}
    if(f.block)return pose('Support','guard',1);
    if(f.action){const a=f.action;return pose(a.kind==='skill'?'Skill':`Melee${a.comboStep||(a.kind==='heavy'?2:a.kind==='finisher'?4:1)}`,a.kind,attackFrame(a,f.id));}
    if(f.y>0)return pose('Support','jump',f.vy>0?3:4);
    if(f.moving)return pose('Run','run',Math.floor(f.moveTime*12)%6);
    return pose('Support','idle',0);
  }
  if(f.id==='guanyu'&&!isMounted(f)&&SPRITE_LAYOUT.guanHdSupport){
    if(f.hp<=0||f.stun>0)return hdPose('guanHdSupport','hurt',2);
    if(f.block)return hdPose('guanHdSupport','guard',1);
    if(f.action){
      const key=f.action.kind==='skill'?'guanHdSkill':`guanHdMelee${f.action.comboStep||(f.action.kind==='finisher'?4:2)}`;
      return hdPose(key,f.action.comboStep?`combo${f.action.comboStep}`:f.action.kind,attackFrame(f.action,f.id));
    }
    if(f.y>0)return hdPose('guanHdSupport','jump',f.vy>=0?3:4);
    if(f.dash>0||f.moving){
      const phase=Math.floor((f.dash>0?.2-f.dash:f.moveTime)*(f.dash>0?30:12))%6;
      return hdPose('guanHdRun',f.dash>0?'dash':'run',f.moving*f.face<0?(6-phase)%6:phase);
    }
    return hdPose('guanHdSupport','idle',0);
  }
  if(f.id==='yuefei' && SPRITE_LAYOUT.yueHdSupport){
    if(f.hp<=0||f.stun>0)return hdPose('yueHdSupport','hurt',2);
    if(f.ultIntro)return hdPose('yueHdUltimate','ultimate',Math.min(2,Math.floor(f.ultIntro.elapsed/f.ultIntro.duration*3)));
    if(f.ultCast)return hdPose('yueHdUltimate','ultimate',attackFrame({...f.ultCast,kind:'ultimate'},f.id));
    if(f.block)return hdPose('yueHdSupport','guard',1);
    if(f.action){
      const key=f.action.kind==='skill'?'yueHdSkill':f.action.comboStep>=3?`yueHdCombo${f.action.comboStep}`:f.action.comboStep===2||f.action.kind==='heavy'||f.action.kind==='finisher'?'yueHdHeavy':'yueHdLight';
      return hdPose(key,f.action.comboStep?`combo${f.action.comboStep}`:f.action.kind,attackFrame(f.action,f.id));
    }
    if(f.y>0)return hdPose('yueHdSupport','jump',f.vy>=0?3:4);
    if(f.dash>0||f.moving){
      const phase=Math.floor((f.dash>0?.2-f.dash:f.moveTime)*(f.dash>0?30:12))%6;
      return hdPose('yueHdRun',f.dash>0?'dash':'run',f.moving*f.face<0?(6-phase)%6:phase);
    }
    return hdPose('yueHdSupport','idle',0);
  }
  if(f.id==='lubu'&&isMounted(f)&&SPRITE_LAYOUT.lubuHdMelee1&&f.action&&!f.ultIntro){
    const key=f.action.kind==='skill'?'lubuGodBow':`lubuHdMelee${f.action.comboStep|| (f.action.kind==='finisher'?4:2)}`;
    return hdPose(key,f.action.kind,attackFrame(f.action,f.id,3),true);
  }
  const performance = f.ultIntro || f.ultCast;
  if (performance && f.hp > 0) {
    const intro = Boolean(f.ultIntro), cast = f.ultCast;
    const frame = intro ? Math.min(2, Math.floor(f.ultIntro.elapsed / f.ultIntro.duration * 3)) : attackFrame({ ...cast, kind:'ultimate' }, f.id);
    if (isMounted(f)) {
      if(f.id === 'machao') {
        const sheet=intro?'machaoGallop':'machaoCharge';
        return {sheet,clip:intro?'summon':'ultimate',mounted:true,columns:3,rows:2,row:Math.floor(frame/3),frame:frame%3};
      }
      if (intro) {
        if (f.id === 'zhao') return { sheet:'zhaoGallop', clip:'summon', mounted:true, columns:3, rows:2, row:0, frame };
        if (f.id === 'lubu') {
          const pose=Math.min(5,Math.floor(f.ultIntro.elapsed/f.ultIntro.duration*6));
          return {sheet:'lubuSummon',clip:'summon',mounted:true,columns:3,rows:2,row:Math.floor(pose/3),frame:pose%3};
        }
        return { sheet:CHARACTERS[f.id].atlas, clip:'summon', mounted:true, columns:6, rows:6, row:5, frame };
      }
      return { sheet:`${f.id}MountedCombo`, clip:'ultimate', mounted:true, columns:6, rows:3,
        row:cast.final ? 2 : (cast.step - 1) % 2, frame };
    }
    if (!intro && ['rush','area','blink'].includes(cast.spec.type)) {
      const comboStep = cast.final ? 4 : cast.step % 2 ? 3 : 2;
      return { ...animationFor({ ...f, ultCast:null, ultIntro:null, action:{ ...cast, kind:'light', comboStep } }), clip:'ultimate' };
    }
    if (['dianwei','machao'].includes(f.id)) return { sheet:'newUltimates', clip:'ultimate', columns:6, rows:2, row:f.id === 'dianwei' ? 0 : 1, frame };
    return { sheet:CHARACTERS[f.id].atlas, clip:'ultimate', columns:6, rows:6, row:5, frame };
  }
  const step = f.action?.comboStep;
  if (step && f.stun <= 0 && f.hp > 0 && !f.block) {
    const mounted = isMounted(f), key = `${f.id}${mounted ? 'Mounted' : ''}Combo`;
    const layout = SPRITE_LAYOUT[key];
    if (layout && step >= (mounted ? 2 : 3)) {
      const attack = step - (mounted ? 2 : 3), phase = attackFrame(f.action, f.id);
      const index = layout.clips?.[attack]?.[phase] ?? attack * 6 + phase;
      return { sheet: key, clip: `combo${step}`, mounted, columns: layout.columns, rows: layout.rows,
        row: Math.floor(index / layout.columns), frame: index % layout.columns };
    }
    if (!mounted && step === 2 && f.id !== 'lubu') {
      return animationFor({ ...f, action: { ...f.action, comboStep: 0, kind: 'heavy' } });
    }
  }
  if (f.id === 'zhao') {
    const pose = (sheet, clip, frame, mounted = false) => ({ sheet, clip, columns: 3, rows: 2,
      row: Math.floor(frame / 3), frame: frame % 3, mounted });
    if (isMounted(f)) {
      if (f.action && f.stun <= 0 && f.hp > 0) return pose(f.action.kind === 'skill' ? 'zhaoMountedSkill' : 'zhaoMountedMelee',
        f.action.kind, attackFrame(f.action, f.id), true);
      return pose('zhaoGallop', 'gallop', Math.floor(f.mountTime * 12) % 6, true);
    }
    if (f.hp <= 0 || f.stun > 0) return pose('zhaoSupport', 'hurt', 2);
    if (f.block) return pose('zhaoSupport', 'guard', 1);
    if (f.action) return pose(f.action.kind === 'skill' ? 'zhaoSkill' : f.action.kind === 'light' ? 'zhaoLight' : 'zhaoHeavy',
      f.action.kind, attackFrame(f.action, f.id));
    if (f.y > 0) return pose('zhaoSupport', 'jump', f.vy >= 0 ? 3 : 4);
    if (f.dash > 0) return pose('zhaoRun', 'dash', Math.floor((.2 - f.dash) * 30) % 6);
    if (f.moving) {
      const frame = Math.floor(f.moveTime * 12) % 6;
      return pose('zhaoRun', 'run', f.moving * f.face >= 0 ? frame : (6 - frame) % 6);
    }
    return pose('zhaoSupport', 'idle', 0);
  }
  if(f.id === 'machao' && isMounted(f)) {
    const frame=f.action?attackFrame(f.action,f.id):Math.floor(f.mountTime*12)%6;
    return {sheet:f.action?'machaoCharge':'machaoGallop',clip:'gallop',mounted:true,columns:3,rows:2,row:Math.floor(frame/3),frame:frame%3};
  }
  if (CHARACTERS[f.id].atlas) {
    const base = { sheet: CHARACTERS[f.id].atlas, columns: 6, rows: 6 };
    if (isMounted(f)) return { ...base, clip: 'ultimate', mounted: true, row: 5, frame: Math.floor(f.mountTime * 10) % 6 };
    if (f.hp <= 0 || f.stun > 0) return { ...base, clip: 'hurt', row: 4, frame: 2 };
    if (f.block) return { ...base, clip: 'guard', row: 4, frame: 1 };
    if (f.action) return { ...base, clip: f.action.kind,
      row: f.action.kind === 'skill' ? 3 : f.action.kind === 'light' ? 1 : 2,
      frame: attackFrame(f.action, f.id) };
    if (f.y > 0) return { ...base, clip: 'jump', row: 4, frame: f.vy >= 0 ? 3 : 4 };
    if (f.moving || f.dash > 0) return { ...base, clip: f.dash > 0 ? 'dash' : 'run', row: 0,
      frame: Math.floor((f.dash > 0 ? .2 - f.dash : f.moveTime) * (f.dash > 0 ? 30 : 12)) % 6 };
    if (f.ultimate > 0) {
      const ultimate = CHARACTERS[f.id].combat.ultimate, delay = ultimate.delay ?? .5;
      const frame = ultimate.shots ? f.mountTime < delay ? Math.min(2, Math.floor(f.mountTime / delay * 3))
        : (3 + Math.floor((f.mountTime - delay) / ultimate.interval * 6)) % 6 : Math.floor(f.mountTime * 10) % 6;
      return { ...base, clip: 'ultimate', row: 5, frame };
    }
    return { ...base, clip: 'idle', row: 4, frame: 0 };
  }
  // A mounted frame always contains the entire rider AND horse. Never splice cropped torsos.
  if (isMounted(f)) {
    const baseRow = f.id === 'lubu' ? 0 : 3;
    const attacking = f.action && f.stun <= 0 && f.hp > 0;
    if (attacking && f.id === 'lubu' && f.action.kind === 'skill' && SPRITE_LAYOUT.lubuGodBow) {
      const phase=attackFrame(f.action,f.id,3);
      return {sheet:'lubuGodBow',clip:'skill',mounted:true,columns:3,rows:2,row:Math.floor(phase/3),frame:phase%3};
    }
    if (attacking) return { sheet: `${f.id}MountedAttacks`, clip: f.action.kind, mounted: true,
      columns: 6, rows: 2, row: f.action.kind === 'skill' ? 1 : 0, frame: attackFrame(f.action, f.id) };
    if (f.id === 'lubu') {
      const phase=f.moving||f.dash>0?Math.floor((f.mountTime??0)*12)%6:0;
      return {sheet:'lubuGallop',clip:f.moving?'gallop':'idle',mounted:true,columns:3,rows:2,row:Math.floor(phase/3),frame:phase%3};
    }
    return { sheet: 'mountedCombat', clip: 'gallop', mounted: true, columns: 6, rows: 6, row: baseRow,
      frame: Math.floor((f.mountTime ?? 0) * 12) % 6 };
  }
  if (['dianwei', 'machao'].includes(f.id)) {
    const base = { sheet: `${f.id}Animation`, columns: 6, rows: 5 };
    if (f.hp <= 0 || f.stun > 0) return { ...base, clip: 'hurt', row: 4, frame: 2 };
    if (f.block) return { ...base, clip: 'guard', row: 4, frame: 1 };
    if (f.action) return { ...base, clip: f.action.kind,
      row: f.action.kind === 'skill' ? 3 : f.action.kind === 'light' ? 1 : 2,
      frame: attackFrame(f.action, f.id) };
    if (f.y > 0) return { ...base, clip: 'jump', row: 4, frame: f.vy >= 0 ? 3 : 4 };
    if (f.moving || f.dash > 0) {
      const frame = Math.floor((f.dash > 0 ? .2 - f.dash : f.moveTime) * (f.dash > 0 ? 30 : 12)) % 6;
      return { ...base, clip: f.dash > 0 ? 'dash' : 'run', row: 0, frame: f.moving * f.face < 0 ? (6 - frame) % 6 : frame };
    }
    if (f.ultimate > 0) return { sheet: 'newUltimates', clip: 'ultimate', columns: 6, rows: 2,
      row: f.id === 'dianwei' ? 0 : 1, frame: f.mountTime < .6 ? Math.min(5, Math.floor(f.mountTime * 10)) : 3 + Math.floor(f.mountTime * 8) % 3 };
    return { ...base, clip: 'idle', row: 4, frame: 0 };
  }
  // Guard and hurt continue to use their original, higher-resolution character poses.
  if (f.hp <= 0 || f.stun > 0) return { sheet: f.id, clip: 'hurt', columns: 3, rows: 2, row: 1, frame: 2 };
  if (f.block) return { sheet: f.id, clip: 'guard', columns: 3, rows: 2, row: 1, frame: 0 };
  if (f.action) {
    if (f.id === 'lubu' && f.action.kind !== 'skill') {
      return { sheet: 'lubuSlash', clip: f.action.kind, columns: 6, rows: 3,
        row: f.action.kind === 'light' ? f.action.variant === 'rising' ? 1 : 0 : 2,
        frame: attackFrame(f.action, f.id) };
    }
    const row = f.action.kind === 'skill' ? 3 : f.action.kind === 'light' ? 1 : 2;
    return { sheet: `${f.id}Animation`, clip: f.action.kind, columns: 6, rows: 4,
      row, frame: attackFrame(f.action, f.id) };
  }
  if (f.y > 0) return { sheet: `${f.id}Animation`, clip: 'jump', columns: 6, rows: 4, row: 0,
    frame: f.vy > 180 ? 2 : f.vy < -180 ? 5 : 0 };
  if (f.dash > 0) return { sheet: `${f.id}Animation`, clip: 'dash', columns: 6, rows: 4,
    row: 0, frame: Math.floor((.2 - f.dash) * 30) % 6 };
  if (f.moving) {
    const forward = Math.floor((f.moveTime ?? 0) * 12) % 6;
    return { sheet: `${f.id}Animation`, clip: 'run', columns: 6, rows: 4, row: 0,
      frame: f.moving * f.face >= 0 ? forward : (6 - forward) % 6 };
  }
  // The drawn recovery/guard pose matches the run and attack atlas, avoiding an art-style jump.
  return f.id === 'lubu'
    ? { sheet: 'lubuSlash', clip: 'idle', columns: 6, rows: 3, row: 0, frame: 0 }
    : { sheet: `${f.id}Animation`, clip: 'idle', columns: 6, rows: 4, row: 1, frame: 0 };
}
