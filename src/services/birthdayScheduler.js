const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {localDate,isBirthday}=require('../utils/birthdays');
let running=false;
async function check(guild){
 const c=getGuildConfig(guild.id).birthdays;
 if(!c.channelId)return;
 const today=localDate(new Date(),c.timeZone),key=today.year+'-'+today.month+'-'+today.day;
 if(today.hour<9||c.lastAnnounced===key)return;
 const ids=[];
 for(const [id,b] of Object.entries(c.members)){if(isBirthday(b,today)&&await guild.members.fetch(id).catch(()=>null))ids.push(id);}
 if(!ids.length)return;
 const channel=await guild.channels.fetch(c.channelId);
 await channel.send({content:'🎂 Happy birthday '+ids.map(id=>'<@'+id+'>').join(', ')+'! Have a great one.',allowedMentions:{users:ids.slice(0,100)}});
 updateGuildConfig(guild.id,'birthdays',{lastAnnounced:key});
}
function start(client){
 const run=async()=>{if(running)return;running=true;for(const g of client.guilds.cache.values())await check(g).catch(e=>console.error('Birthday check failed:',e.message));running=false;};
 run();setInterval(run,15*60000).unref();
}
module.exports={start,check};
