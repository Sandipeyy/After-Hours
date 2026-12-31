const {EmbedBuilder}=require('discord.js');
const path=require('node:path');
const {createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas');
const {drawCard,WIDTH,HEIGHT}=require('./card');
const {renderMessage,validColor,isImageUrl}=require('../utils/messages');

const FONTS=path.join(__dirname,'../../assets/fonts');
for(const file of ['Outfit-Regular.ttf','Outfit-Bold.ttf'])GlobalFonts.registerFromPath(path.join(FONTS,file),'Outfit');

async function createMemberCard(member,isWelcome){
  const canvas=createCanvas(WIDTH,HEIGHT);
  let avatar=null;
  try{avatar=await loadImage(member.user.displayAvatarURL({extension:'png',size:256}));}catch{}
  drawCard(canvas.getContext('2d'),{type:isWelcome?'welcome':'goodbye',avatar,
    name:member.displayName||member.user.globalName||member.user.username,
    server:member.guild.name,count:Number(member.guild.memberCount||0).toLocaleString('en-US')});
  return canvas.toBuffer('image/png');
}

function buildMemberEmbed(member,s,isWelcome){
  const e=new EmbedBuilder().setColor(validColor(s.color)).setDescription(renderMessage(s.message,member));
  if(s.title)e.setTitle(renderMessage(s.title,member));
  if(s.footer)e.setFooter({text:renderMessage(s.footer,member)});
  if(isImageUrl(s.image))e.setThumbnail(s.image);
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
