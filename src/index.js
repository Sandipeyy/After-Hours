require('dotenv').config();
const {Client,GatewayIntentBits,Partials,Events,Collection}=require('discord.js');
const {getGuildConfig}=require('./storage/config');
const {sendMemberMessage}=require('./services/memberMessages');
const scheduler=require('./services/memeScheduler');
const commands=[require('./commands/greetings'),require('./commands/meme'),require('./commands/ship'),require('./commands/roast'),require('./commands/warn'),require('./commands/warnings'),require('./commands/announcement'),require('./commands/autorole'),require('./commands/reactionrole'),require('./commands/profile')];
if(!process.env.DISCORD_TOKEN)throw Error('DISCORD_TOKEN is missing. Copy .env.example to .env and add your bot token.');
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessageReactions],partials:[Partials.Message,Partials.Channel,Partials.Reaction]});
client.commands=new Collection(commands.map(c=>[c.data.name,c]));
client.once(Events.ClientReady,ready=>{console.log('After-Hours is online as '+ready.user.tag);scheduler.restore(client);});
client.on(Events.GuildMemberAdd,async member=>{const c=getGuildConfig(member.guild.id);if(c.autorole.enabled&&c.autorole.roleId){const role=await member.guild.roles.fetch(c.autorole.roleId).catch(()=>null);if(role)await member.roles.add(role).catch(e=>console.error('Autorole failed:',e.message));}await sendMemberMessage(member,c.welcome,true).catch(e=>console.error('Welcome failed:',e));});
client.on(Events.GuildMemberRemove,member=>sendMemberMessage(member,getGuildConfig(member.guild.id).goodbye,false).catch(e=>console.error('Goodbye failed:',e)));
async function handleReaction(reaction,user,add){if(user.bot)return;if(reaction.partial){await reaction.fetch().catch(()=>null);if(reaction.partial)return;}const guild=reaction.message.guild;if(!guild)return;const c=getGuildConfig(guild.id),mapping=c.reactionRoles.find(x=>x.messageId===reaction.message.id&&x.emoji===reaction.emoji.toString());if(!mapping)return;const member=await guild.members.fetch(user.id).catch(()=>null),role=await guild.roles.fetch(mapping.roleId).catch(()=>null);if(!member||!role)return;const me=await guild.members.fetchMe();if(role.position>=me.roles.highest.position)return;await (add?member.roles.add(role):member.roles.remove(role)).catch(e=>console.error('Reaction role failed:',e.message));}
client.on(Events.MessageReactionAdd,(r,u)=>handleReaction(r,u,true).catch(e=>console.error('Reaction add failed:',e)));
client.on(Events.MessageReactionRemove,(r,u)=>handleReaction(r,u,false).catch(e=>console.error('Reaction remove failed:',e)));
client.on(Events.InteractionCreate,async i=>{if(!i.isChatInputCommand())return;const command=client.commands.get(i.commandName);if(!command)return;try{await command.execute(i);}catch(e){console.error('/'+i.commandName+' failed:',e);const p={content:'Something went wrong. Check the bot logs for details.',ephemeral:true};if(i.deferred||i.replied)await i.followUp(p).catch(()=>{});else await i.reply(p).catch(()=>{});}});
client.login(process.env.DISCORD_TOKEN);
