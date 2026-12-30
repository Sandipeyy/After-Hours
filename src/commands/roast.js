const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const openers = [
  'has the energy of',
  'moves like',
  'is basically',
  'has the planning skills of',
  'is somehow more confusing than',
  'brings the same energy as',
  'is proof that'
];
const subjects = [
  'a loading screen stuck at 99%',
  'Wi-Fi with one bar',
  'a group project where nobody reads the instructions',
  'a phone at 1% battery',
  'a GPS that keeps saying “recalculating”',
  'a printer that only works when nobody is watching',
  'an update that needs 47 restarts',
  'a tutorial skipped by someone who needs it most',
  'a calendar with every date crossed out',
  'a browser with 83 tabs open'
];
const endings = [
  'and still calls it a strategy.',
  'but somehow remains confident.',
  'with absolutely no explanation.',
  'and expects applause for it.',
  'while the rest of us wait patiently.',
  'which is honestly impressive in its own way.',
  'and somehow makes it everyone’s side quest.'
];

const data = new SlashCommandBuilder()
  .setName('roast')
  .setDescription('Give a member a playful, friendly roast')
  .addUserOption(o => o.setName('target').setDescription('Who should get roasted?').setRequired(true));

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function makeRoast(name) {
  return name + ' ' + pick(openers) + ' ' + pick(subjects) + ' ' + pick(endings);
}

function isFriendly(text) {
  if (typeof text !== 'string' || text.length < 3 || text.length > 500) return false;
  const blocked = /\b(?:fuck|fucking|shit|bitch|bastard|asshole|slur|porn|sex|rape|suicide|kill|die|retard)\b/i;
  return !blocked.test(text) && !/@everyone|@here|<@&?\d+>/i.test(text);
}

async function getApiRoast(name) {
  const base = process.env.ROAST_API_URL;
  if (!base) return null;

  const root = base.replace(/\/+$/, '');
  const url = root + '/v1/wit/roast/' + encodeURIComponent(name) + '/?mood=funny&length=short';
  const response = await fetch(url, { signal: AbortSignal.timeout(4500) });
  if (!response.ok) throw new Error('Roast API returned ' + response.status);
  const data = await response.json();
  return isFriendly(data.response) ? data.response : null;
}

async function execute(i) {
  const target = i.options.getUser('target');
  await i.deferReply();

  let line;
  try {
    line = await getApiRoast(target.username);
  } catch (error) {
    console.warn('Roast API unavailable; using built-in generator:', error.message);
  }
  if (!line) line = makeRoast(target.username);

  const embed = new EmbedBuilder()
    .setColor('#1B1230')
    .setTitle('🔥 After-Hours Roast')
    .setDescription(target.toString() + '\n\n' + line)
    .setThumbnail(target.displayAvatarURL({ size: 128 }))
    .setFooter({ text: 'Friendly fire only • Keep it fun' });

  return i.editReply({ embeds: [embed], allowedMentions: { parse: [] } });
}

module.exports = { data, execute };
