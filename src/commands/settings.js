const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {requireManage}=require('../utils/permissions');
const data=new SlashCommandBuilder().setName('settings').setDescription('View settings and choose the mod log channel').setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
 .addSubcommand(s=>s.setName('view').setDescription('View all settings'))
 .addSubcommand(s=>s.setName('modlog').setDescription('Set the mod log channel (leave empty to turn off)').addChannelOption(o=>o.setName('channel').setDescription('Private staff channel').addChannelTypes(ChannelType.GuildText)));
async function execute(i){
 if(!await requireManage(i))return;
 const reply=content=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
 if(i.options.getSubcommand()==='modlog'){
  const ch=i.options.getChannel('channel');
  updateGuildConfig(i.guildId,'modlog',{channelId:ch?.id||null});
  return reply(ch?'Mod log set to '+ch+'. Make sure I can post there.':'Mod log turned off.');
 }
 const c=getGuildConfig(i.guildId),where=id=>id?'<#'+id+'>':'no channel',on=x=>x.enabled?'on, '+where(x.channelId):'off';
 return reply(['**Welcome:** '+on(c.welcome),'**Goodbye:** '+on(c.goodbye),'**Memes:** '+on(c.meme)+' (every '+c.meme.intervalMinutes+' min)',
  '**Autorole:** '+(c.autorole.enabled?'<@&'+c.autorole.roleId+'>':'off'),'**Reaction roles:** '+c.reactionRoles.length,
  '**Birthdays:** '+where(c.birthdays.channelId)+' ('+c.birthdays.timeZone+')','**Mod log:** '+where(c.modlog.channelId)].join('\n'));
}
module.exports={data,execute};
