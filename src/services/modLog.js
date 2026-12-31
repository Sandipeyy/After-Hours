const {EmbedBuilder}=require('discord.js');
const {getGuildConfig}=require('../storage/config');
// Never throws: a broken log channel must not break the moderation command.
async function logAction(guild,title,details){
 try{
  const id=getGuildConfig(guild.id).modlog.channelId;if(!id)return false;
  const channel=await guild.channels.fetch(id);
  await channel.send({embeds:[new EmbedBuilder().setColor('#1B1230').setTitle(title).setDescription(details.slice(0,4096)).setTimestamp()],allowedMentions:{parse:[]}});
  return true;
 }catch(e){console.error('Mod log failed:',e.message);return false;}
}
module.exports={logAction};
