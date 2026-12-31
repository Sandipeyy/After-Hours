const {EmbedBuilder}=require('discord.js');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const {renderMessage,validColor}=require('../utils/messages');

const WIDTH=1200,HEIGHT=440;
const C={ink:'#0B0812',deep:'#120C1D',panel:'#1B1230',panel2:'#24183A',violet:'#A78BFA',lavender:'#D8C8FF',white:'#F8F5FF',muted:'#A99DBB',line:'rgba(216,200,255,.16)'};

function roundedRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function fitText(ctx,text,maxWidth,maxSize,minSize=26){let size=maxSize;do{ctx.font='700 '+size+'px sans-serif';if(ctx.measureText(text).width<=maxWidth||size<=minSize)break;size-=2;}while(size>minSize);return size;}
function drawPill(ctx,x,y,label){ctx.font='700 15px sans-serif';const w=ctx.measureText(label).width+34;roundedRect(ctx,x,y,w,34,17);ctx.fillStyle='rgba(167,139,250,.13)';ctx.fill();ctx.strokeStyle='rgba(196,181,253,.28)';ctx.stroke();ctx.fillStyle=C.lavender;ctx.fillText(label,x+17,y+22);}

async function createMemberCard(member,isWelcome){
  const canvas=createCanvas(WIDTH,HEIGHT),ctx=canvas.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,WIDTH,HEIGHT);bg.addColorStop(0,C.ink);bg.addColorStop(.55,C.deep);bg.addColorStop(1,C.panel);ctx.fillStyle=bg;ctx.fillRect(0,0,WIDTH,HEIGHT);
  const glow=ctx.createRadialGradient(930,75,12,930,75,470);glow.addColorStop(0,'rgba(167,139,250,.25)');glow.addColorStop(1,'rgba(167,139,250,0)');ctx.fillStyle=glow;ctx.fillRect(450,0,750,390);
  ctx.strokeStyle='rgba(196,181,253,.055)';ctx.lineWidth=1;for(let x=0;x<WIDTH;x+=48){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,HEIGHT);ctx.stroke();}for(let y=0;y<HEIGHT;y+=48){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(WIDTH,y);ctx.stroke();}
  roundedRect(ctx,34,30,1132,380,26);ctx.fillStyle='rgba(27,18,48,.76)';ctx.fill();ctx.strokeStyle=C.line;ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='rgba(167,139,250,.16)';roundedRect(ctx,58,54,5,332,3);ctx.fill();
  ctx.fillStyle=C.violet;ctx.font='700 16px sans-serif';ctx.textAlign='left';ctx.fillText('AFTER-HOURS  /  COMMUNITY',94,88);
  ctx.strokeStyle='rgba(196,181,253,.18)';ctx.beginPath();ctx.moveTo(94,108);ctx.lineTo(1106,108);ctx.stroke();
  const avatarUrl=member.user.displayAvatarURL({extension:'png',size:256});
  ctx.save();ctx.shadowColor='rgba(167,139,250,.42)';ctx.shadowBlur=30;ctx.beginPath();ctx.arc(242,238,105,0,Math.PI*2);ctx.fillStyle='#2B1C45';ctx.fill();ctx.restore();
  try{const avatar=await loadImage(avatarUrl);ctx.save();ctx.beginPath();ctx.arc(242,238,98,0,Math.PI*2);ctx.clip();ctx.drawImage(avatar,144,140,196,196);ctx.restore();}
  catch{ctx.fillStyle=C.panel2;ctx.beginPath();ctx.arc(242,238,98,0,Math.PI*2);ctx.fill();ctx.fillStyle=C.white;ctx.font='700 78px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText((member.displayName||member.user.username||'?').slice(0,1).toUpperCase(),242,238);}
  ctx.beginPath();ctx.arc(242,238,105,0,Math.PI*2);ctx.strokeStyle=C.violet;ctx.lineWidth=4;ctx.stroke();
  ctx.beginPath();ctx.arc(242,238,113,0,Math.PI*2);ctx.strokeStyle='rgba(196,181,253,.18)';ctx.lineWidth=1;ctx.stroke();
  const name=member.displayName||member.user.globalName||member.user.username;
  ctx.textAlign='left';ctx.textBaseline='alphabetic';drawPill(ctx,408,142,isWelcome?'✦  NEW ARRIVAL':'✦  UNTIL NEXT TIME');
  const size=fitText(ctx,name,650,62,30);ctx.font='700 '+size+'px sans-serif';ctx.fillStyle=C.white;ctx.fillText(name,408,238);
  ctx.font='400 25px sans-serif';ctx.fillStyle=C.lavender;ctx.fillText(isWelcome?'Your next chapter starts here.':'Thank you for being part of our story.',408,282);
  ctx.font='700 15px sans-serif';ctx.fillStyle=C.muted;ctx.fillText(isWelcome?'MEMBER  #'+Number(member.guild.memberCount||0).toLocaleString():'YOU WILL ALWAYS BE WELCOME BACK',408,328);
  ctx.strokeStyle='rgba(196,181,253,.2)';ctx.beginPath();ctx.moveTo(94,365);ctx.lineTo(1106,365);ctx.stroke();
  ctx.font='700 13px sans-serif';ctx.fillStyle='#C4B5FD';ctx.fillText('AFTER-HOURS',94,390);
  ctx.textAlign='right';ctx.font='500 12px sans-serif';ctx.fillStyle='#8E7CA8';ctx.fillText(isWelcome?'MAKE YOURSELF AT HOME':'SEE YOU AROUND',1106,390);
  return canvas.toBuffer('image/png');
}

function buildMemberEmbed(member,s,isWelcome){
  const e=new EmbedBuilder().setColor(validColor(s.color)).setDescription(renderMessage(s.message,member));
  if(s.title)e.setTitle(renderMessage(s.title,member));
  if(s.footer)e.setFooter({text:renderMessage(s.footer,member)});
  if(s.image)e.setThumbnail(s.image);
  return {embeds:[e],allowedMentions:{users:isWelcome?[member.id]:[],parse:[],roles:false,repliedUser:false}};
}

function buildCardPayload(member,s,isWelcome,buffer){
  const filename=isWelcome?'welcome-card.png':'goodbye-card.png';
  const payload=buildMemberEmbed(member,s,isWelcome);
  payload.files=[{attachment:buffer,name:filename}];
  payload.embeds.unshift(new EmbedBuilder().setColor(validColor(s.color)).setImage('attachment://'+filename));
  return payload;
}

async function sendMemberMessage(member,s,isWelcome){
  if(!s.enabled)return;
  let buffer=null;
  try{buffer=await createMemberCard(member,isWelcome);}
  catch(error){console.error('Member card rendering failed; using text embed:',error);}
  const channel=s.channelId?await member.guild.channels.fetch(s.channelId).catch(()=>null):null;
  if(channel?.isTextBased()&&channel.send){
    const payload=buffer?buildCardPayload(member,s,isWelcome,buffer):buildMemberEmbed(member,s,isWelcome);
    await channel.send(payload).catch(error=>console.error('Greeting channel delivery failed:',error));
  }
  try{
    const payload=buffer?buildCardPayload(member,s,isWelcome,buffer):buildMemberEmbed(member,s,isWelcome);
    await member.user.send({content:isWelcome?'A little welcome from '+member.guild.name+':':'A note from '+member.guild.name+':',...payload});
  }catch(error){
    if(error.code===50007)console.log('Could not DM '+member.user.tag+'; their DMs are closed or unavailable.');
    else console.error('Greeting DM delivery failed:',error);
  }
}
module.exports={buildMemberEmbed,buildCardPayload,createMemberCard,sendMemberMessage};
