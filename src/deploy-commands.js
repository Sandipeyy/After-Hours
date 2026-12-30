require('dotenv').config();
const {REST,Routes}=require('discord.js');
const commands=[require('./commands/greetings'),require('./commands/meme'),require('./commands/ship'),require('./commands/roast'),require('./commands/warn'),require('./commands/warnings'),require('./commands/announcement'),require('./commands/autorole'),require('./commands/reactionrole'),require('./commands/profile')].map(c=>c.data.toJSON());
async function main(){const {DISCORD_TOKEN,DISCORD_CLIENT_ID,DISCORD_GUILD_ID}=process.env;if(!DISCORD_TOKEN||!DISCORD_CLIENT_ID)throw Error('Set DISCORD_TOKEN and DISCORD_CLIENT_ID in .env');const rest=new REST({version:'10'}).setToken(DISCORD_TOKEN);const route=DISCORD_GUILD_ID?Routes.applicationGuildCommands(DISCORD_CLIENT_ID,DISCORD_GUILD_ID):Routes.applicationCommands(DISCORD_CLIENT_ID);await rest.put(route,{body:commands});console.log('Registered '+commands.length+' slash commands.');}
main().catch(e=>{console.error(e);process.exitCode=1;});
