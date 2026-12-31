const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getReactionGif } = require('../services/reactionGif');

const data = new SlashCommandBuilder()
  .setName('hug')
  .setDescription('Send someone a warm hug')
  .addUserOption(option =>
    option.setName('member').setDescription('Who needs a hug?').setRequired(true)
  );

async function execute(interaction) {
  const member = interaction.options.getUser('member');
  if (member.id === interaction.user.id) {
    return interaction.reply({ content: 'Choose someone else to hug.', ephemeral: true });
  }

  await interaction.deferReply();
  try {
    const gif = await getReactionGif('hug');
    const embed = new EmbedBuilder()
      .setColor(0x8B78C6)
      .setDescription(`**${interaction.user}** sends **${member}** a warm hug.`)
      .setImage(gif.url)
      .setFooter({ text: 'After-Hours • Hug' });
    return interaction.editReply({ embeds: [embed], allowedMentions: { users: [member.id] } });
  } catch (error) {
    console.error('[Reaction GIF] hug failed:', error.message);
    return interaction.editReply({
      content: `**${interaction.user}** sends **${member}** a warm hug. (GIF service is temporarily unavailable.)`,
      allowedMentions: { users: [member.id] }
    });
  }
}

module.exports = { cooldown: 5, data, execute };
