// Pure canvas drawing for the welcome and goodbye cards (1200 x 480).
const WIDTH=1200,HEIGHT=480;
const THEMES={
  welcome:{sky:['#090714','#1B1230','#352060'],accent:'#A78BFA',soft:'#DDD1FF',heading:'WELCOME',badge:n=>'MEMBER  #'+n},
  goodbye:{sky:['#090714','#1B1230','#352060'],accent:'#A78BFA',soft:'#DDD1FF',heading:'GOODBYE',badge:null}
};
const font=(weight,size)=>weight+' '+size+'px Outfit, sans-serif';
function fit(ctx,text,maxWidth,size,min){
  for(;size>min;size-=2){ctx.font=font(700,size);if(ctx.measureText(text).width<=maxWidth)return text;}
  ctx.font=font(700,min);
  const chars=Array.from(text);
  if(ctx.measureText(text).width<=maxWidth)return text;
  while(chars.length&&ctx.measureText(chars.join('')+'…').width>maxWidth)chars.pop();
  return chars.join('')+'…';
}
function circle(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
function hills(ctx,base,color,points){
  ctx.beginPath();ctx.moveTo(0,HEIGHT);ctx.lineTo(0,base);
  for(const [cx,cy,x,y] of points)ctx.quadraticCurveTo(cx,cy,x,y);
  ctx.lineTo(WIDTH,HEIGHT);ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
function drawCard(ctx,{type,name,server,count,avatar}){
  const t=THEMES[type];
  ctx.save();ctx.beginPath();ctx.roundRect(0,0,WIDTH,HEIGHT,32);ctx.clip();
  const sky=ctx.createLinearGradient(0,0,WIDTH,HEIGHT);
  t.sky.forEach((c,i)=>sky.addColorStop(i/2,c));ctx.fillStyle=sky;ctx.fillRect(0,0,WIDTH,HEIGHT);
  // Stars in fixed positions, so every card looks the same.
  let seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<110;i++){ctx.globalAlpha=.15+rand()*.6;circle(ctx,rand()*WIDTH,rand()*340,.6+rand()*1.6);ctx.fillStyle='#FFFFFF';ctx.fill();}
  ctx.globalAlpha=1;
  const glow=ctx.createRadialGradient(1060,100,10,1060,100,240);
  glow.addColorStop(0,t.accent+'66');glow.addColorStop(1,t.accent+'00');ctx.fillStyle=glow;ctx.fillRect(820,0,380,340);
  // Crescent moon
  ctx.beginPath();ctx.arc(1060,100,46,.35*Math.PI,1.65*Math.PI,false);ctx.bezierCurveTo(1040,85,1040,115,1060+46*Math.cos(.35*Math.PI),100+46*Math.sin(.35*Math.PI));ctx.fillStyle=t.soft;ctx.fill();
  hills(ctx,410,'rgba(8,6,16,.45)',[[220,340,480,415],[760,490,1200,370]]);
  hills(ctx,455,'rgba(8,6,16,.7)',[[360,410,680,450],[940,485,1200,435]]);
  // Avatar
  const x=230,y=235,r=128;
  ctx.save();ctx.shadowColor=t.accent;ctx.shadowBlur=45;circle(ctx,x,y,r+8);ctx.fillStyle=t.accent;ctx.fill();ctx.restore();
  circle(ctx,x,y,r+2);ctx.fillStyle='#160F26';ctx.fill();
  if(avatar){ctx.save();circle(ctx,x,y,r-6);ctx.clip();ctx.drawImage(avatar,x-r+6,y-r+6,(r-6)*2,(r-6)*2);ctx.restore();}
  else{ctx.fillStyle=t.soft;ctx.font=font(700,110);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((Array.from(name)[0]||'?').toUpperCase(),x,y);}
  // Text
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
  ctx.fillStyle=t.accent;ctx.font=font(700,34);
  let cx=420;for(const ch of t.heading){ctx.fillText(ch,cx,t.badge?150:178);cx+=ctx.measureText(ch).width+9;}
  ctx.fillStyle='#FFFFFF';const shownName=fit(ctx,name,590,88,44);ctx.fillText(shownName,418,t.badge?250:278);
  ctx.fillStyle=t.soft;const shownServer=fit(ctx,(type==='welcome'?'to ':'from ')+server,700,34,24);ctx.fillText(shownServer,420,t.badge?305:333);
  if(t.badge){
    const label=t.badge(count);ctx.font=font(700,20);const w=ctx.measureText(label).width+48;
    ctx.beginPath();ctx.roundRect(420,338,w,46,23);ctx.fillStyle=t.accent;ctx.fill();
    ctx.fillStyle='#140D22';ctx.fillText(label,444,368);
  }
  ctx.restore();
}
module.exports={drawCard,WIDTH,HEIGHT};
