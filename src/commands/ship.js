const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const verdicts = [
  { max: 29, text: 'A wonderfully chaotic duo' },
  { max: 64, text: 'Potentially iconic teammates' },
  { max: 89, text: 'The server has found its dream team' },
  { max: 100, text: 'An unstoppable duo' }
];

const data = new SlashCommandBuilder()
  .setName('ship')
  .setDescription('See the compatibility of two members')
  .addUserOption(o => o.setName('user1').setDescription('First member').setRequired(true))
  .addUserOption(o => o.setName('user2').setDescription('Second member').setRequired(true));

async function execute(i) {
  const first = i.options.getUser('user1');
  const second = i.options.getUser('user2');
  const score = Math.floor(Math.random() * 101);
  const verdict = verdicts.find(item => score <= item.max).text;
  const filled = Math.round(score / 10);
  const bar = '▰'.repeat(filled) + '▱'.repeat(10 - filled);

  const embed = new EmbedBuilder()
    .setColor('#1B1230')
    .setTitle('✦ After-Hours Pair Check')
    .setDescription(first.toString() + '  ×  ' + second.toString())
    .addFields(
      { name: 'Compatibility', value: '**' + score + '%**  ' + bar, inline: false },
      { name: 'Verdict', value: verdict, inline: false }
    )
    .setFooter({ text: 'Just for fun • The score is completely random' });

  return i.reply({ embeds: [embed], allowedMentions: { parse: [] } });
}

module.exports = { data, execute };
