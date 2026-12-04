// Presentation only: no fighter positions, damage, input or simulation timing changes.
export const FX_LIMITS={high:{particles:280,marks:40,details:14},low:{particles:90,marks:20,details:6}};
export function feedbackTier(e){
  if(e.type==='block')return {trauma:.18,particles:9,power:.55};
  if(e.finisher)return {trauma:.7,particles:30,power:1.45};
  return {trauma:e.projectile?.28:.38,particles:e.projectile?12:18,power:1};
}
export const addTrauma=(current,amount)=>Math.min(1,Math.max(0,current+amount));
export const decayTrauma=(current,dt)=>Math.max(0,current-Math.max(0,dt)*2.8);
export function cameraOffset(trauma,time,strength=1){
  const amount=Math.max(0,Math.min(1,trauma))**2*Math.max(0,Math.min(1,strength));
  if(!amount)return {x:0,y:0};
  return {x:Math.sin(time*73)*10*amount,y:Math.sin(time*91+.8)*6*amount};
}
const line=(ctx,points)=>{ctx.beginPath();for(let i=0;i<points.length;i++)i?ctx.lineTo(...points[i]):ctx.moveTo(...points[i]);ctx.stroke();};
function ribbon(ctx,rx,ry,start,end,width){
  ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,start,end);ctx.ellipse(0,0,Math.max(1,rx-width),Math.max(1,ry-width*.6),0,end,start,true);ctx.closePath();ctx.fill();
}
export function drawCombatMark(ctx,s,quality='high',reduceFlashes=false){
  const t=Math.min(1,Math.max(0,1-s.life/s.max)),fade=1-t,ease=1-(1-t)**3;
  ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.face??1,1);ctx.globalAlpha=fade;ctx.fillStyle=s.color;ctx.strokeStyle=s.color;ctx.lineCap='round';
  if(s.impact||s.guard){
    const count=s.guard?6:FX_LIMITS[quality].details,r=(s.heavy?100:65)*ease;
    if(s.guard){ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,28+ease*24,55+ease*25,-.3,-1.9,1.9);ctx.stroke();}
    else {ctx.globalAlpha=fade*(reduceFlashes?.24:.6);ctx.beginPath();ctx.ellipse(0,0,32+ease*28,20+ease*12,-.6,0,Math.PI*2);ctx.fill();}
    ctx.globalAlpha=fade;
    for(let i=0;i<count;i++){
      const a=i*2.399+(s.guard?.7:.2),outer=r*(.6+(i%3)*.22),inner=outer*.24;
      ctx.beginPath();ctx.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);ctx.lineTo(Math.cos(a+.055)*outer,Math.sin(a+.055)*outer*.75);ctx.lineTo(Math.cos(a+.14)*inner,Math.sin(a+.14)*inner);ctx.closePath();ctx.fill();
    }
    if(!reduceFlashes){ctx.strokeStyle='#fff4d8';ctx.lineWidth=s.heavy?4:2;line(ctx,[[-r*.6,-r*.45],[r*.6,r*.45]]);line(ctx,[[-r*.45,r*.6],[r*.45,-r*.6]]);}
  }else if(s.thunder){
    ctx.lineWidth=10;ctx.globalAlpha=fade*.25;line(ctx,[[0,-520],[-26,-210],[28,-225],[0,110]]);ctx.lineWidth=3;ctx.globalAlpha=fade;ctx.strokeStyle=reduceFlashes?s.color:'#eaffee';line(ctx,[[0,-520],[-26,-210],[28,-225],[0,110]]);
  }else if(s.ring){
    ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,25+ease*(s.range??100),8+ease*28,0,0,Math.PI*2);ctx.stroke();
  }else if(s.variant==='thrust'){
    const tip=110+ease*70;ctx.globalAlpha=fade*.3;ctx.beginPath();ctx.moveTo(-130,-13);ctx.lineTo(tip,0);ctx.lineTo(-130,13);ctx.closePath();ctx.fill();ctx.globalAlpha=fade;ctx.lineWidth=s.heavy?5:3;ctx.strokeStyle=reduceFlashes?s.color:'#fff5dd';line(ctx,[[-95,0],[tip,0]]);
  }else{
    if(s.variant==='rising')ctx.rotate(-.9);else if(s.variant==='overhead')ctx.rotate(.7);else if(s.variant==='spin')ctx.scale(1,.48);
    const rx=s.variant==='spin'?220:s.heavy?185:145,ry=s.heavy?125:82,start=-1.9+ease*.85,end=start+2.15;
    ctx.globalAlpha=fade*.18;ribbon(ctx,rx+14,ry+10,start-.15,end,35);
    ctx.globalAlpha=fade*.85;ribbon(ctx,rx,ry,start,end,s.heavy?18:10);
    ctx.fillStyle=reduceFlashes?s.color:'#fff7df';ctx.globalAlpha=fade*.85;ribbon(ctx,rx-2,ry-1,start+.3,end,3);
    if(quality==='high'){ctx.strokeStyle=s.color;ctx.lineWidth=1;ctx.globalAlpha=fade*.45;ctx.beginPath();ctx.ellipse(0,0,rx+24,ry+14,0,start+.25,end-.2);ctx.stroke();}
  }
  ctx.restore();
}

export function drawStageAtmosphere(ctx,stage,time,reduced,quality='high'){
  if(reduced)return;
  const count=quality==='high'?30:12;ctx.save();ctx.fillStyle=stage.color;ctx.strokeStyle=stage.color;ctx.lineWidth=1;
  for(let i=0;i<count;i++){
    const rain=stage.particle==='rain',snow=stage.particle==='snow',y=125+((i*97+time*(rain?450:snow?28:-15))%470+470)%470;
    const x=(i*137+time*(rain?-95:snow?12:7)+12800)%1280;
    ctx.globalAlpha=rain?.2:.18+Math.sin(time+i)*.1;
    if(rain)line(ctx,[[x,y],[x-6,y+22]]);else{ctx.beginPath();ctx.arc(x+(snow?Math.sin(time+i)*15:0),y,snow?1.8:1.2,0,Math.PI*2);ctx.fill();}
  }ctx.restore();
}

export function drawProjectileWake(ctx,p,color,time,reduced,quality='high'){
  if(reduced||p.delay>0)return;
  ctx.save();ctx.strokeStyle=color;ctx.globalAlpha=.35;ctx.lineWidth=p.ultimate?3:1;
  const length=p.kind==='beam'?190:p.kind==='missile'?90:130;
  line(ctx,[[-length,-9],[-35,-4]]);line(ctx,[[-length+25,9],[-25,4]]);
  if(quality==='high'&&['ice','feather','sword','dragon','ring'].includes(p.kind)){
    for(let i=0;i<3;i++){const x=-35-i*35-(time*70%30),y=Math.sin(time*8+i*2)*11;ctx.globalAlpha=.3-i*.07;line(ctx,[[x-5,y],[x+5,y]]);}
  }ctx.restore();
}
