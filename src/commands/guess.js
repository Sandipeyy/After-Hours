const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits:P,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('../services/modLog');
const {requireManage,outranks}=require('../utils/permissions');
const say=(i,content)=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
const text=o=>o.addChannelTypes(ChannelType.GuildText);
const {step}=require('../utils/guesser');
const data=new SlashCommandBuilder().setName('guess').setDescription('Think of an animal and I will guess it');
function view(userId,answers){
 const s=step(answers);
 if(s.guesses)return {content:'I guess: **'+s.guesses.join(' or ')+'**!',components:[]};
 const b=(a,label)=>new ButtonBuilder().setCustomId('guess:'+userId+':'+answers+a).setLabel(label).setStyle(ButtonStyle.Primary);
 return {content:s.question,components:[new ActionRowBuilder().addComponents(b('y','Yes'),b('n','No'))]};
}
const execute=i=>i.reply(view(i.user.id,''));
async function button(i){const [,userId,answers]=i.customId.split(':');if(userId!==i.user.id)return say(i,'Start your own with /guess.');return i.update(view(userId,answers));}
module.exports={data,execute,button};
