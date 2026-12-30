require('dotenv').config();
const { Client, GatewayIntentBits, Events, Collection } = require('discord.js');
const { getGuildConfig } = require('./storage/config');
const { sendMemberMessage } = require('./services/memberMessages');
const scheduler = require('./services/memeScheduler');
const commands = [
  require('./commands/greetings'),
  require('./commands/meme'),
  require('./commands/ship'),
  require('./commands/roast')
];

if (!process.env.DISCORD_TOKEN) {
  throw Error('DISCORD_TOKEN is missing. Copy .env.example to .env and add your bot token.');
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});
client.commands = new Collection(commands.map(command => [command.data.name, command]));

client.once(Events.ClientReady, ready => {
  console.log('After-Hours is online as ' + ready.user.tag);
  scheduler.restore(client);
});

client.on(Events.GuildMemberAdd, member =>
  sendMemberMessage(member, getGuildConfig(member.guild.id).welcome, true)
    .catch(error => console.error('Welcome failed:', error))
);
client.on(Events.GuildMemberRemove, member =>
  sendMemberMessage(member, getGuildConfig(member.guild.id).goodbye, false)
    .catch(error => console.error('Goodbye failed:', error))
);

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error('/' + interaction.commandName + ' failed:', error);
    const payload = { content: 'Something went wrong. Check the bot logs for details.', ephemeral: true };
    if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => {});
    else await interaction.reply(payload).catch(() => {});
  }
});

client.login(process.env.DISCORD_TOKEN);
