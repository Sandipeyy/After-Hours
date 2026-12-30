const {AttachmentBuilder,EmbedBuilder}=require('discord.js');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {renderMessage,validColor}=require('../utils/messages');

const WIDTH=1024;
const HEIGHT=360;
const COLORS={background:'#100B1C',panel:'#1B1230',accent:'#A78BFA',text:'#F5F0FF',muted:'#A99DBB'};

function roundedRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}

function fitText(ctx,text,maxWidth,maxSize,minSize=24){
  let size=maxSize;
  do{ctx.font='700 '+size+'px sans-serif';if(ctx.measureText(text).width<=maxWidth||size<=minSize)break;size-=2;}while(size>minSize);
  return size;
}

async function createMemberCard(member,isWelcome){
  const canvas=createCanvas(WIDTH,HEIGHT);
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createLinearGradient(0,0,WIDTH,HEIGHT);
  gradient.addColorStop(0,COLORS.background);
  gradient.addColorStop(1,COLORS.panel);
  ctx.fillStyle=gradient;ctx.fillRect(0,0,WIDTH,HEIGHT);

  const glow=ctx.createRadialGradient(830,40,10,830,40,390);
  glow.addColorStop(0,'rgba(167,139,250,0.22)');
  glow.addColorStop(1,'rgba(167,139,250,0)');
  ctx.fillStyle=glow;ctx.fillRect(480,0,544,300);

  ctx.strokeStyle='rgba(196,181,253,0.09)';ctx.lineWidth=1;
  for(let x=0;x<WIDTH;x+=44){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,HEIGHT);ctx.stroke();}
  for(let y=0;y<HEIGHT;y+=44){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(WIDTH,y);ctx.stroke();}

  ctx.fillStyle='rgba(167,139,250,0.08)';
  roundedRect(ctx,48,48,928,264,22);ctx.fill();
  ctx.strokeStyle='rgba(196,181,253,0.16)';ctx.lineWidth=1;
  roundedRect(ctx,48,48,928,264,22);ctx.stroke();

  const avatarUrl=member.user.displayAvatarURL({extension:'png',size:256});
  try{
    const avatar=await loadImage(avatarUrl);
    ctx.save();ctx.beginPath();ctx.arc(205,180,91,0,Math.PI*2);ctx.closePath();ctx.clip();
    ctx.drawImage(avatar,114,89,182,182);ctx.restore();
  }catch{
    ctx.fillStyle='#332052';ctx.beginPath();ctx.arc(205,180,91,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=COLORS.text;ctx.font='700 76px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText((member.displayName||member.user.username||'?').slice(0,1).toUpperCase(),205,180);
  }
  ctx.beginPath();ctx.arc(205,180,98,0,Math.PI*2);ctx.strokeStyle=COLORS.accent;ctx.lineWidth=4;ctx.stroke();

  const name=member.displayName||member.user.globalName||member.user.username;
  ctx.textAlign='left';ctx.textBaseline='alphabetic';
  ctx.fillStyle=isWelcome?COLORS.accent:'#B9A4D6';
  ctx.font='700 18px sans-serif';
  ctx.fillText(isWelcome?'YOU MADE IT':'UNTIL NEXT TIME',360,112);
  const size=fitText(ctx,name,540,58,30);
  ctx.font='700 '+size+'px sans-serif';ctx.fillStyle=COLORS.text;
  ctx.fillText(name,360,185);
  ctx.font='400 25px sans-serif';ctx.fillStyle='#C4B5FD';
  ctx.fillText(isWelcome?'Make yourself at home.':'Thanks for being part of the story.',360,228);

  ctx.font='700 15px sans-serif';ctx.fillStyle=COLORS.muted;
  const detail=isWelcome?'MEMBER #'+member.guild.memberCount.toLocaleString():'THE DOOR IS ALWAYS OPEN';
  ctx.fillText(detail,360,267);

  ctx.strokeStyle='rgba(196,181,253,0.22)';ctx.beginPath();ctx.moveTo(78,292);ctx.lineTo(946,292);ctx.stroke();
  ctx.font='700 14px sans-serif';ctx.fillStyle='#C4B5FD';ctx.fillText('AFTER-HOURS',80,318);
  ctx.textAlign='right';ctx.font='400 13px sans-serif';ctx.fillStyle='#8E7CA8';
  ctx.fillText(isWelcome?'GOOD TO HAVE YOU HERE':'SEE YOU AROUND',944,318);
  return canvas.toBuffer('image/png');
}

function buildMemberEmbed(member,s,isWelcome){
  const e=new EmbedBuilder().setColor(validColor(s.color)).setDescription(renderMessage(s.message,member));
  if(s.title)e.setTitle(renderMessage(s.title,member));
  if(s.footer)e.setFooter({text:renderMessage(s.footer,member)});
  if(s.image)e.setImage(s.image);
  return {embeds:[e],allowedMentions:{users:isWelcome?[member.id]:[],parse:[],roles:false,repliedUser:false}};
}

async function sendMemberMessage(member,s,isWelcome){
  if(!s.enabled||!s.channelId)return;
  const channel=await member.guild.channels.fetch(s.channelId).catch(()=>null);
  if(!channel?.isTextBased())return;
  try{
    const buffer=await createMemberCard(member,isWelcome);
    const filename=isWelcome?'welcome-card.png':'goodbye-card.png';
    const card=new AttachmentBuilder(buffer,{name:filename});
    const payload=buildMemberEmbed(member,s,isWelcome);
    payload.files=[card];
    payload.embeds.unshift(new EmbedBuilder().setColor(validColor(s.color)).setImage('attachment://'+filename));
    await channel.send(payload);
  }catch(error){
    console.error('Member card rendering failed; sending text embed instead:',error);
    await channel.send(buildMemberEmbed(member,s,isWelcome));
  }
}

module.exports={buildMemberEmbed,createMemberCard,sendMemberMessage};
