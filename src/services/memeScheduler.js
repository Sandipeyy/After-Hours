const {getGuildConfig}=require('../storage/config');const {postMeme}=require('./memeService');const timers=new Map();
function stop(id){const t=timers.get(id);if(t)clearInterval(t);timers.delete(id);}
function start(guild){stop(guild.id);const c=getGuildConfig(guild.id).meme;if(!c.enabled||!c.channelId)return;const t=setInterval(()=>postMeme(guild).catch(e=>console.error('[After-Hours] Meme post failed:',e.message)),Math.max(1,Number(c.intervalMinutes)||30)*60000);t.unref?.();timers.set(guild.id,t);}
function restore(client){for(const g of client.guilds.cache.values()){try{start(g);}catch(e){console.error('Meme schedule failed:',e.message);}}}
module.exports={start,stop,restore};
