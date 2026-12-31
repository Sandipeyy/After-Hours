const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getReactionGif } = require('../services/reactionGif');

const data = new SlashCommandBuilder()
  .setName('pat')
  .setDescription('Pat someone on the head')
  .addUserOption(option =>
    option.setName('member').setDescription('Who deserves a pat?').setRequired(true)
  );

async function execute(interaction) {
  const member = interaction.options.getUser('member');
  if (member.id === interaction.user.id) {
    return interaction.reply({ content: 'Pick someone else to pat.', ephemeral: true });
  }

  await interaction.deferReply();
  try {
    const gif = await getReactionGif('pat');
    const embed = new EmbedBuilder()
      .setColor(0x8B78C6)
      .setDescription(`**${interaction.user}** gives **${member}** a gentle head pat.`)
      .setImage(gif.url)
      .setFooter({ text: 'After-Hours • Pat' });
    return interaction.editReply({ embeds: [embed], allowedMentions: { users: [member.id] } });
  } catch (error) {
    console.error('[Reaction GIF] pat failed:', error.message);
    return interaction.editReply({
      content: `**${interaction.user}** gives **${member}** a head pat. (GIF service is temporarily unavailable.)`,
      allowedMentions: { users: [member.id] }
    });
  }
}

module.exports = { cooldown: 5, data, execute };
