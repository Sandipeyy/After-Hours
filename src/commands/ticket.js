const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits:P,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('../services/modLog');
const {requireManage,outranks}=require('../utils/permissions');
const say=(i,content)=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
const text=o=>o.addChannelTypes(ChannelType.GuildText);
const data=new SlashCommandBuilder().setName('ticket').setDescription('Open a private help channel with staff');
async function execute(i){
 await i.deferReply({ephemeral:true});
 const tag='ticket:'+i.user.id,open=(await i.guild.channels.fetch()).find(c=>c?.topic===tag);
 if(open)return i.editReply('You already have a ticket: '+open);
 const allow=[P.ViewChannel,P.SendMessages,P.ReadMessageHistory];
 const staff=i.guild.roles.cache.filter(r=>r.id!==i.guildId&&!r.managed&&r.permissions.has(P.ModerateMembers));
 const channel=await i.guild.channels.create({name:'ticket-'+i.user.username,type:ChannelType.GuildText,topic:tag,parent:i.channel?.parentId,
  permissionOverwrites:[{id:i.guildId,deny:[P.ViewChannel]},{id:i.client.user.id,allow},{id:i.user.id,allow},...staff.map(r=>({id:r.id,allow}))]});
 const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ticket:close').setLabel('Close and delete ticket').setStyle(ButtonStyle.Danger));
 await channel.send({content:i.user+', tell the staff what you need.',components:[row],allowedMentions:{users:[i.user.id]}});
 return i.editReply('Ticket opened: '+channel);
}
async function button(i){
 if(i.channel.topic!=='ticket:'+i.user.id&&!i.memberPermissions.has(P.ModerateMembers))return say(i,'Only the ticket owner or staff can close this.');
 await say(i,'Closing.');await logAction(i.guild,'Ticket closed',i.user+' closed #'+i.channel.name);await i.channel.delete();
}
module.exports={cooldown:30,data,execute,button};
