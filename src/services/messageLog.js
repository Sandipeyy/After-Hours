const {EmbedBuilder}=require('discord.js');
const {getGuildConfig}=require('../storage/config');
async function record(title,message,body){
 try{
  if(!message.guild||message.author?.bot)return;
  const id=getGuildConfig(message.guild.id).msglog.channelId;if(!id||message.channelId===id)return;
  const channel=await message.guild.channels.fetch(id);
  const who=message.author?'<@'+message.author.id+'>':'Unknown member';
  await channel.send({embeds:[new EmbedBuilder().setColor('#1B1230').setTitle(title).setDescription((who+' in <#'+message.channelId+'>\n'+body).slice(0,4096)).setTimestamp()],allowedMentions:{parse:[]}});
 }catch(e){console.error('Message log failed:',e.message);}
}
const deleted=m=>record('Message deleted',m,m.content||'(text not available)');
function edited(before,after){
 if(!after.editedTimestamp||before.content===after.content)return;
 return record('Message edited',after,'**Before:** '+String(before.content??'(not available)').slice(0,1800)+'\n**After:** '+String(after.content).slice(0,1800));
}
module.exports={deleted,edited};
