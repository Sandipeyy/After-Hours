const {PermissionFlagsBits:P}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('./modLog');
const KEYS=['SendMessages','SendMessagesInThreads'];
async function run(i,lock){
 const reply=content=>i.reply({content,ephemeral:true});
 const ch=i.channel;
 if(!ch.permissionsFor(i.member).has(P.ManageChannels))return reply('You need Manage Channels here.');
 if(ch.type!==0)return reply('Use this in a normal text channel.');
 const channels={...getGuildConfig(i.guildId).locks.channels},saved=channels[ch.id];
 if(lock===Boolean(saved))return reply(lock?'Already locked.':'I have not locked this channel.');
 const o=ch.permissionOverwrites.cache.get(i.guildId);
 // Remember the old values so unlock puts them back exactly.
 const value=k=>o?.allow.has(P[k])?true:o?.deny.has(P[k])?false:null;
 const next=Object.fromEntries(KEYS.map(k=>[k,lock?false:saved[k]]));
 if(lock)channels[ch.id]=Object.fromEntries(KEYS.map(k=>[k,value(k)]));else delete channels[ch.id];
 await ch.permissionOverwrites.edit(i.guildId,next);
 updateGuildConfig(i.guildId,'locks',{channels});
 await logAction(i.guild,lock?'Channel locked':'Channel unlocked',i.user+' in '+ch);
 return i.reply(lock?'🔒 Channel locked.':'🔓 Channel unlocked.');
}
module.exports={run};
