const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getReactionGif } = require('../services/reactionGif');

const data = new SlashCommandBuilder()
  .setName('highfive')
  .setDescription('Give someone a high five')
  .addUserOption(option =>
    option.setName('member').setDescription('Who gets the high five?').setRequired(true)
  );

async function execute(interaction) {
  const member = interaction.options.getUser('member');
  if (member.id === interaction.user.id) {
    return interaction.reply({ content: 'A high five works better with someone else.', ephemeral: true });
  }

  await interaction.deferReply();
  try {
    const gif = await getReactionGif('highfive');
    const embed = new EmbedBuilder()
      .setColor(0x8B78C6)
      .setDescription(`**${interaction.user}** gives **${member}** a high five!`)
      .setImage(gif.url)
      .setFooter({ text: 'After-Hours • High Five' });
    return interaction.editReply({ embeds: [embed], allowedMentions: { users: [member.id] } });
  } catch (error) {
    console.error('[Reaction GIF] highfive failed:', error.message);
    return interaction.editReply({
      content: `**${interaction.user}** gives **${member}** a high five! (GIF service is temporarily unavailable.)`,
      allowedMentions: { users: [member.id] }
    });
  }
}

module.exports = { cooldown: 5, data, execute };
