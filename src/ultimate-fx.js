import { CHARACTERS } from './roster.js?v=crossover21';
import { ULTIMATE_PROFILES, spearRackOrigin } from './ultimate-data.js?v=crossover21';
const FLOOR = 606;
const line = (ctx, points) => { ctx.beginPath(); points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y)); ctx.stroke(); };
const ring = (ctx, x,y,rx,ry) => { ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.stroke(); };

export function drawUltimateGround(ctx, game, reduced) {
  for (const f of game.fighters) {
    if(f.id==='nemesis'&&(f.ultIntro||f.ultCast||f.ultimate>0&&f.ultShots>0)){
      const remaining=f.ultIntro?8:Math.max(0,8-f.ultStep);
      ctx.save();ctx.strokeStyle='#ffb7be';ctx.fillStyle='#24324d';ctx.lineWidth=2;
      for(let i=0;i<remaining;i++){
        const a=(-145+i*19)*Math.PI/180,x=f.x-f.face*45+Math.cos(a)*f.face*130,y=FLOOR-f.y-220+Math.sin(a)*125;
        ctx.save();ctx.translate(x,y);ctx.rotate(f.face*a);ctx.beginPath();ctx.moveTo(35,0);ctx.lineTo(-18,-7);ctx.lineTo(-9,0);ctx.lineTo(-18,7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
      }ctx.restore();
    }
    if(f.id==='machao'&&f.ultimate>0&&f.ultSpears>0){
      ctx.save();ctx.strokeStyle='#e4efd1';ctx.fillStyle='#b8d68a';ctx.lineWidth=3;
      for(let slot=6-f.ultSpears;slot<6;slot++){
        const tip=spearRackOrigin(f,slot);
        const baseX=f.x-f.face*95,baseY=FLOOR-f.y-265,angle=Math.atan2(tip.y-baseY,tip.x-baseX);
        line(ctx,[[baseX,baseY],[tip.x,tip.y]]);
        ctx.save();ctx.translate(tip.x,tip.y);ctx.rotate(angle);
        ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-27,-7);ctx.lineTo(-20,0);ctx.lineTo(-27,7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
      }
      ctx.restore();
    }
    const cast = f.ultCast, intro = f.ultIntro;
    if (!cast && !intro) continue;
    const progress = intro ? intro.elapsed / intro.duration : Math.min(1, cast.elapsed/cast.windup);
    const color = CHARACTERS[f.id].color;
    ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;ctx.globalAlpha=.3 + progress*.35;
    if (intro) {
      ring(ctx,f.x,FLOOR,90+progress*65,18+progress*15);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+(reduced?0:progress*.6),x=f.x+Math.cos(a)*130,y=FLOOR+Math.sin(a)*25;
        line(ctx,[[x-8,y],[x,y-8],[x+8,y],[x,y+8],[x-8,y]]);
      }
    } else if (!cast.triggered) {
      const spec=cast.spec;
      if(spec.type==='area'||spec.type==='thunder'){
        const radius=spec.type==='thunder'?90:spec.range;
        const x=spec.type==='thunder'?spec.targetX:f.x;
        ctx.setLineDash([10,7]);ring(ctx,x,FLOOR,radius,32);ctx.setLineDash([]);
        ring(ctx,x,FLOOR,radius*progress,32*progress);
      } else if(spec.type==='rush'||spec.type==='blink'){
        const x=spec.targetX,dir=Math.sign(x-f.x)||f.face;
        ctx.setLineDash([12,10]);line(ctx,[[f.x,FLOOR],[x,FLOOR]]);ctx.setLineDash([]);
        line(ctx,[[x-dir*25,FLOOR-10],[x,FLOOR],[x-dir*25,FLOOR+10]]);
      } else {
        ctx.setLineDash([8,10]);line(ctx,[[f.x+f.face*90,FLOOR-215],[spec.targetX,spec.targetY]]);ctx.setLineDash([]);
        ring(ctx,f.x+f.face*100,FLOOR-215,20+progress*30,20+progress*30);
        const count=Math.min(8,spec.shots);
        for(let i=0;i<count;i++){
          const a=(i/count*Math.PI*2)+(reduced?0:progress),x=f.x+Math.cos(a)*100,y=FLOOR-245+Math.sin(a)*85;
          ctx.save();ctx.translate(x,y);ctx.rotate(a);line(ctx,[[-9,0],[0,-5],[12,0],[0,5],[-9,0]]);ctx.restore();
        }
      }
    }
    ctx.restore();
  }
}

export function drawUltimateIntro(ctx, game, portrait) {
  const intro=game.cinematic;
  if(!intro) return;
  const f=game.fighters[intro.index],c=CHARACTERS[f.id],profile=ULTIMATE_PROFILES[f.id];
  const t=Math.min(1,intro.elapsed/intro.duration),side=f.index===0?1:-1;
  ctx.save();
  ctx.fillStyle='#080c18bb';ctx.fillRect(0,116,1280,162);
  ctx.strokeStyle=c.color;ctx.lineWidth=2;line(ctx,[[0,116],[1280,116]]);line(ctx,[[0,278],[1280,278]]);
  ctx.save();ctx.beginPath();ctx.rect(f.index===0?90:970,118,220,158);ctx.clip();
  portrait(f,f.index===0?90:970,112,220);ctx.restore();
  ctx.textAlign=f.index===0?'left':'right';ctx.fillStyle=c.color;ctx.font='bold 15px ArenaSans';
  const x=f.index===0?340:940;
  ctx.fillText(`${c.name.toUpperCase()} · ULTIMATE`,x,152);
  ctx.fillStyle='#fff3dc';ctx.font='bold 30px ArenaSans';ctx.fillText(c.ultimate.toUpperCase(),x,199,820);
  ctx.font='14px ArenaSans';ctx.fillStyle='#e1e8f5';ctx.fillText(profile.stages[t<.55?0:1],x,234);
  ctx.globalAlpha=.18;ctx.strokeStyle=c.color;
  for(let i=0;i<12;i++){const x=side===1?i*131+t*80:1280-i*131-t*80;line(ctx,[[x,124],[x+side*100,270]]);}
  ctx.restore();
}

export function drawUltimateImpacts(ctx, impacts, fighters, dt, reduced, ghost) {
  for(const impact of impacts){
    impact.life-=dt;
    const f=fighters[impact.index],theme=ULTIMATE_PROFILES[f.id].theme,t=1-impact.life/impact.max;
    ctx.save();ctx.strokeStyle=CHARACTERS[f.id].color;ctx.fillStyle=CHARACTERS[f.id].color;
    ctx.globalAlpha=Math.max(0,(1-t)*.8);ctx.lineWidth=impact.final?8:4;
    const x=theme==='thunder'?impact.targetX:impact.x,y=impact.y;
    if(theme==='thunder'){
      for(let n=0;n<(impact.final?3:1);n++){
        const dx=(n-1)*32;line(ctx,[[x+dx-20,118],[x+dx+40,235],[x+dx-14,315],[x+dx+25,405],[x,535]]);
      }
      ring(ctx,x,FLOOR,75+t*100,15+t*20);
    } else if(['quake','tyrant','fortress','bastion','rage','orbit'].includes(theme)){
      ring(ctx,x,FLOOR,50+t*(impact.final?380:230),15+t*55);
      ring(ctx,x,FLOOR,30+t*200,8+t*30);
      for(let i=0;i<7;i++){
        const dx=(i-3)*55;line(ctx,[[x+dx,FLOOR],[x+dx+15,FLOOR-20-t*90],[x+dx+24,FLOOR-6]]);
      }
      if(theme==='orbit')for(let n=0;n<3;n++)ring(ctx,x,y,90+n*35+t*25,30+n*15);
    } else if(['dragon','cavalry','bike','clones','petal','blades','eclipse'].includes(theme)){
      ctx.beginPath();ctx.ellipse(x+f.face*80,y,120+t*100,80+t*20,-f.face*.4,-2+t,1.8+t);ctx.stroke();
      if(!reduced&&theme==='clones'){
        ghost({...f,x:Math.max(110,Math.min(1170,x-f.face*170))},(1-t)*.22);
        ghost({...f,x:Math.max(110,Math.min(1170,x+f.face*170))},(1-t)*.22);
      }
    } else if(theme==='beam'){
      const dir=f.face;
      const ox=impact.originX??x+dir*100,oy=impact.originY??y-70;
      const travel=Math.min(1,t*6),tx=ox+(impact.targetX-ox)*travel,ty=oy+(impact.targetY-oy)*travel;
      ctx.save();ctx.lineCap='round';ctx.lineWidth=52;ctx.globalAlpha=Math.max(0,(1-t)*.22);line(ctx,[[ox,oy],[tx,ty]]);
      ctx.lineWidth=28;ctx.globalAlpha=Math.max(0,(1-t)*.75);line(ctx,[[ox,oy],[tx,ty]]);
      ctx.strokeStyle='#efffff';ctx.lineWidth=8;line(ctx,[[ox,oy],[tx,ty]]);ctx.restore();
      line(ctx,[[x+dir*80,y-70],[x+dir*210,y-100],[x+dir*310,y-70],[x+dir*210,y-40],[x+dir*80,y-70]]);
      ring(ctx,x+dir*110,y-70,40+t*90,40+t*90);
    } else {
      const count=theme==='feathers'?8:theme==='ice'?6:theme==='missiles'?4:5;
      for(let i=0;i<count;i++){
        const a=i/count*Math.PI*2,r=30+t*90,px=x+f.face*100+Math.cos(a)*r,py=y-40+Math.sin(a)*r;
        line(ctx,[[px-Math.cos(a)*15,py-Math.sin(a)*15],[px+Math.cos(a)*20,py+Math.sin(a)*20]]);
      }
      ring(ctx,x+f.face*100,y-40,20+t*90,20+t*90);
    }
    ctx.restore();
  }
}
