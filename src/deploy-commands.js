require('dotenv').config();
const { REST, Routes } = require('discord.js');
const commands = [
  require('./commands/greetings'),
  require('./commands/meme'),
  require('./commands/ship'),
  require('./commands/roast')
].map(command => command.data.toJSON());

async function main() {
  const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID } = process.env;
  if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID) {
    throw Error('Set DISCORD_TOKEN and DISCORD_CLIENT_ID in .env');
  }
  const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
  const route = DISCORD_GUILD_ID
    ? Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID)
    : Routes.applicationCommands(DISCORD_CLIENT_ID);
  await rest.put(route, { body: commands });
  console.log('Registered ' + commands.length + ' slash commands.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
