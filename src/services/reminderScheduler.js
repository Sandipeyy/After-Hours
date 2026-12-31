const {getGuildConfig,updateGuildConfig}=require('../storage/config');
let running=false;
async function check(guild){
 for(const r of getGuildConfig(guild.id).reminders.filter(r=>r.due<=Date.now())){
  // Skip anything cancelled while earlier reminders were being sent.
  if(!getGuildConfig(guild.id).reminders.some(x=>x.id===r.id))continue;
  try{
   const channel=await guild.channels.fetch(r.channelId);
   const from=r.creatorId===r.userId?'':' (from <@'+r.creatorId+'>)';
   await channel.send({content:'⏰ <@'+r.userId+'> '+r.message+from,allowedMentions:{users:[r.userId]}});
  }catch(e){
   console.error('Reminder failed:',e.message);
   // Retry for a day, then give up.
   if(Date.now()-r.due<86400000)continue;
  }
  updateGuildConfig(guild.id,'reminders',getGuildConfig(guild.id).reminders.filter(x=>x.id!==r.id));
 }
}
function start(client){
 const run=async()=>{if(running)return;running=true;for(const g of client.guilds.cache.values())await check(g).catch(e=>console.error('Reminder check failed:',e.message));running=false;};
 run();setInterval(run,30000).unref();
}
module.exports={start,check};
