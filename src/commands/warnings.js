const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const {getGuildConfig,updateGuildConfig,addWarning}=require('../storage/config');
const {logAction}=require('../services/modLog');
const member=o=>o.setName('member').setDescription('Member').setRequired(true);
const data=new SlashCommandBuilder().setName('warnings').setDescription('Manage member warnings').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
 .addSubcommand(s=>s.setName('add').setDescription('Warn a member').addUserOption(member).addStringOption(o=>o.setName('reason').setDescription('Reason').setRequired(true).setMaxLength(500)))
 .addSubcommand(s=>s.setName('view').setDescription('View the latest warnings').addUserOption(member))
 .addSubcommand(s=>s.setName('remove').setDescription('Remove one warning').addStringOption(o=>o.setName('id').setDescription('ID shown in /warnings view').setRequired(true).setMinLength(8)))
 .addSubcommand(s=>s.setName('clear').setDescription('Remove all warnings for a member').addUserOption(member));
async function execute(i){
 const reply=(content,extra={})=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]},...extra});
 if(!i.memberPermissions.has(PermissionFlagsBits.ModerateMembers))return reply('You need Moderate Members permission.');
 const sub=i.options.getSubcommand(),all=getGuildConfig(i.guildId).warnings;
 if(sub==='remove'){
  const id=i.options.getString('id').trim(),found=all.filter(w=>w.id.startsWith(id));
  if(found.length!==1)return reply('No single warning matches that ID.');
  updateGuildConfig(i.guildId,'warnings',all.filter(w=>w!==found[0]));
  await logAction(i.guild,'Warning removed',i.user+' removed warning '+id+' for <@'+found[0].userId+'>\nReason was: '+found[0].reason);
  return reply('Removed warning '+id+' for <@'+found[0].userId+'>.');
 }
 const u=i.options.getUser('member'),mine=all.filter(w=>w.userId===u.id);
 if(sub==='clear'){updateGuildConfig(i.guildId,'warnings',all.filter(w=>w.userId!==u.id));await logAction(i.guild,'Warnings cleared',i.user+' cleared '+mine.length+' warning(s) for '+u);return reply('Cleared '+mine.length+' warning(s) for '+u+'.');}
 if(sub==='add'){
  if(u.bot||u.id===i.user.id)return reply('Choose another human member.');
  const reason=i.options.getString('reason');addWarning(i.guildId,u.id,i.user.id,reason);
  await i.deferReply();await logAction(i.guild,'Member warned',i.user+' warned '+u+'\nReason: '+reason);
  const e=new EmbedBuilder().setColor('#1B1230').setTitle('Warning recorded').setDescription(u+' has received a warning.').addFields({name:'Reason',value:reason},{name:'Total warnings',value:String(mine.length+1)}).setTimestamp();
  return i.editReply({embeds:[e],allowedMentions:{parse:[]}});
 }
 const desc=mine.slice(-10).reverse().map(w=>'**'+w.id.slice(0,8)+'** · '+w.reason+'\nBy <@'+w.moderatorId+'> · <t:'+Math.floor(Date.parse(w.createdAt)/1000)+':R>').join('\n\n').slice(0,4096)||'No warnings recorded.';
 return i.reply({embeds:[new EmbedBuilder().setColor('#1B1230').setTitle('Warnings · '+u.username).setDescription(desc)],ephemeral:true,allowedMentions:{parse:[]}});
}
module.exports={data,execute};
