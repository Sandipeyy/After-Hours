require('dotenv').config();
const {Client,GatewayIntentBits,Partials,Events,Collection,ActivityType}=require('discord.js');
const {getGuildConfig}=require('./storage/config');
const {sendMemberMessage}=require('./services/memberMessages');
const scheduler=require('./services/memeScheduler');
const commands=require('./commands');
if(!process.env.DISCORD_TOKEN)throw Error('DISCORD_TOKEN is missing. Copy .env.example to .env and add your bot token.');
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages,GatewayIntentBits.MessageContent,GatewayIntentBits.GuildMessageReactions,GatewayIntentBits.GuildVoiceStates],partials:[Partials.GuildMember,Partials.User,Partials.Message,Partials.Channel,Partials.Reaction]});
const cooldowns=new Map();
client.commands=new Collection(commands.map(c=>[c.data.name,c]));
function setBotPresence(readyClient){
  const activities=[{
    name:'After-Hours',
    type:ActivityType.Custom,
    state:process.env.BOT_ACTIVITY_TEXT||'discord.gg/2E4xRvGEzQ'
  }];
  const streamUrl=process.env.BOT_TWITCH_URL||'https://www.twitch.tv/discord';
  if(streamUrl){
    try{
      const parsed=new URL(streamUrl);
      if(!['twitch.tv','www.twitch.tv','youtube.com','www.youtube.com','youtu.be'].includes(parsed.hostname))throw Error('Use a Twitch or YouTube channel URL.');
      activities.unshift({
        name:process.env.BOT_STREAMING_TEXT||'discord.gg/2E4xRvGEzQ',
        type:ActivityType.Streaming,
        url:streamUrl
      });
    }catch(error){
      console.error('[Presence] Invalid BOT_TWITCH_URL:',error.message);
    }
  }
  readyClient.user.setPresence({status:'online',activities});
}
client.once(Events.ClientReady,ready=>{
  console.log('After-Hours is online as '+ready.user.tag);
  setBotPresence(ready);
  scheduler.restore(client);
  require('./services/lofiService').restore(client);
  require('./services/birthdayScheduler').start(client);
  require('./services/reminderScheduler').start(client);
});
client.on(Events.GuildMemberAdd,async member=>{try{const c=getGuildConfig(member.guild.id);if(c.autorole.enabled&&c.autorole.roleId){const role=await member.guild.roles.fetch(c.autorole.roleId).catch(()=>null);if(role)await member.roles.add(role).catch(e=>console.error('Autorole failed:',e.message));}await sendMemberMessage(member,c.welcome,true).catch(e=>console.error('Welcome failed:',e));}catch(e){console.error('Member join failed:',e.message);}});
client.on(Events.GuildMemberRemove,async member=>{try{await sendMemberMessage(member,getGuildConfig(member.guild.id).goodbye,false);}catch(e){console.error('Goodbye failed:',e.message);}});
async function handleReaction(reaction,user,add){if(user.bot)return;if(reaction.partial){await reaction.fetch().catch(()=>null);if(reaction.partial)return;}const guild=reaction.message.guild;if(!guild)return;const c=getGuildConfig(guild.id),mapping=c.reactionRoles.find(x=>x.messageId===reaction.message.id&&x.emoji===reaction.emoji.toString());if(!mapping)return;const member=await guild.members.fetch(user.id).catch(()=>null),role=await guild.roles.fetch(mapping.roleId).catch(()=>null);if(!member||!role)return;const me=await guild.members.fetchMe();if(role.position>=me.roles.highest.position)return;await (add?member.roles.add(role):member.roles.remove(role)).catch(e=>console.error('Reaction role failed:',e.message));}
client.on(Events.MessageReactionAdd,(r,u)=>handleReaction(r,u,true).catch(e=>console.error('Reaction add failed:',e)));
client.on(Events.MessageReactionRemove,(r,u)=>handleReaction(r,u,false).catch(e=>console.error('Reaction remove failed:',e)));
const messageLog=require('./services/messageLog');
client.on(Events.MessageDelete,messageLog.deleted);
client.on(Events.MessageUpdate,messageLog.edited);
client.on(Events.InteractionCreate,async i=>{if(i.isButton()){const owner=client.commands.get(i.customId.split(':')[0]);if(owner?.button)await owner.button(i).catch(async e=>{console.error('Button failed:',e);const p={content:'Something went wrong. Check my permissions and logs.',ephemeral:true};await (i.deferred||i.replied?i.followUp(p):i.reply(p)).catch(()=>{});});return;}if(!i.isChatInputCommand())return;const command=client.commands.get(i.commandName);if(!command)return;if(command.cooldown){const key=i.commandName+':'+i.user.id,left=(cooldowns.get(key)||0)-Date.now();if(left>0){await i.reply({content:'Wait '+Math.ceil(left/1000)+'s before using this again.',ephemeral:true}).catch(()=>{});return;}cooldowns.set(key,Date.now()+command.cooldown*1000);}try{await command.execute(i);}catch(e){console.error('/'+i.commandName+' failed:',e);const p={content:'Something went wrong. Check the bot logs for details.',ephemeral:true};if(i.deferred||i.replied)await i.followUp(p).catch(()=>{});else await i.reply(p).catch(()=>{});}});
client.login(process.env.DISCORD_TOKEN);
