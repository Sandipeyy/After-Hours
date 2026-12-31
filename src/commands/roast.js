const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const roasts = [
  'has the confidence of a tutorial that skips the important part.',
  'could lose a staring contest with a loading spinner.',
  'is the human version of a typo in a password.',
  'has 47 tabs open and still cannot find the answer.',
  'would ask a GPS for directions in a straight hallway.',
  'treats common sense like a limited-time feature.',
  'has the timing of a notification during a presentation.',
  'could make a simple yes-or-no question into a trilogy.',
  'is proof that autocorrect cannot fix everything.',
  'has a plan, but the plan is still buffering.',
  'would bring a spoon to a keyboard fight.',
  'has the strategic thinking of a random button mash.',
  'could get lost in a room with one door.',
  'is running on trial-version logic.',
  'has the energy of a Monday morning update.',
  'could turn a shortcut into a side quest.',
  'is the reason instructions come with pictures.',
  'has a better connection with the loading screen than the internet.',
  'would forget why they opened the fridge while standing in front of it.',
  'has the reaction time of a sleepy houseplant.',
  'could overthink a coin toss.',
  'is somehow surprised by the consequences of their own plan.',
  'has a browser history that needs a table of contents.',
  'would press cancel just to see what happens.',
  'has the confidence of someone who did not read the question.',
  'could make a group project feel like a solo survival game.',
  'is a walking reminder to save your progress.',
  'has the problem-solving skills of a screen with no touch support.',
  'would need a map to find the map.',
  'has the attention span of a pop-up notification.',
  'could turn a two-minute task into a weekend project.',
  'is still waiting for the punchline to load.',
  'has the decision-making speed of a spinning wheel.',
  'would lose an argument with a terms-and-conditions page.',
  'is the plot twist nobody asked the tutorial to explain.',
  'has the organisation of a downloads folder.',
  'could make a calendar forget what day it is.',
  'is powered by low battery warnings.',
  'would click skip tutorial and then ask what to do.',
  'has the precision of autocorrect on a bad day.',
  'could make a quiet room ask for peace and quiet.',
  'is the reason the mute button was invented.',
  'has a talent for choosing the one option that was not recommended.',
  'would need a loading bar to finish a thought.',
  'is a software update disguised as a person.',
  'could make a straight line take a detour.',
  'has the memory of a browser in private mode.',
  'would ask a calculator to double-check two plus two.',
  'is somehow both the bug and the feature request.',
  'has the confidence of a typo in a headline.',
  'could turn a quick reply into a documentary.',
  'is the human equivalent of a low-storage warning.',
  'would get outsmarted by a self-checkout machine.',
  'has the focus of a notification panel during a movie.',
  'could make a simple recipe require technical support.',
  'is running on vibes and an outdated manual.',
  'would forget their own point halfway through making it.',
  'has the planning skills of a surprise maintenance window.',
  'could make a coin flip ask for a second opinion.',
  'is the reason the undo button has job security.',
  'would open settings and somehow change the wallpaper.',
  'has the accuracy of a weather app guessing indoors.',
  'could make a shortcut longer than the original route.',
  'is a walking example of why previews exist.',
  'would lose a race against a progress bar.',
  'has the coordination of two apps fighting for audio.',
  'could turn a small update into a season finale.',
  'is the human version of an unanswered FAQ.',
  'would ask the search bar where the search bar is.',
  'has the patience of someone waiting for a page to load on one bar.',
  'could make a password reset forget the password.',
  'is a reminder that confidence and accuracy are different things.',
  'would somehow miss a giant button labelled START.',
  'has the energy of a printer refusing to connect.',
  'could make a simple plan need patch notes.',
  'is still negotiating with the first step.',
  'would use a compass to find the exit sign.',
  'has the logic of a pop quiz written by a toaster.',
  'could make a group chat need meeting minutes.',
  'is the reason the instructions have a summary.',
  'would put a reminder on the reminder app.',
  'has a stronger relationship with the snooze button than the alarm.',
  'could make a one-click action ask for confirmation twice.',
  'is the human version of a file named final-final-v8.',
  'would take the scenic route through a loading screen.',
  'has the confidence of a guess wearing a suit.',
  'could turn a small typo into a new language.',
  'is still waiting for their common sense to reconnect.',
  'would need a tutorial for the tutorial.',
  'has the same energy as a meeting that could have been a message.',
  'could make a checklist forget its own boxes.',
  'is the reason we keep backup plans for backup plans.',
  'would ask a mirror for a second opinion.',
  'has the timing of a software restart during a deadline.',
  'could make a simple choice need a voting system.',
  'is a walking example of unexpected behaviour.',
  'would somehow take a wrong turn in a roundabout.',
  'has the efficiency of copying a file one letter at a time.',
  'could make a notification feel ignored.',
  'is still trying to find the point in the settings menu.',
  'would bring a map to a familiar room and still improvise.',
  'has the processing speed of a calculator with stage fright.',
  'could make a quick question need a season recap.',
  'is the reason the phrase read the room exists.',
  'would click refresh on a page that is already open.',
  'has the organisation of a desk after exam week.',
  'could make a simple explanation need subtitles.',
  'is the human version of a connection timed out.',
  'would somehow turn a shortcut key into a long press.',
  'has the confidence of a draft saved as final.',
  'could make a reminder forget to remind them.',
  'is the reason the help button stays visible.',
  'would need a compass to navigate a menu with three options.',
  'has the energy of a phone at one percent with no charger.',
  'could make a straight answer take the scenic route.',
  'is still buffering, but at least the confidence is full signal.',
  'would ask the FAQ a question already in the title.',
  'has the problem-solving style of closing the app and hoping.',
  'could make a simple task request a project manager.',
  'is the final boss of unnecessary complications.'
];


const { getGuildConfig, updateGuildConfig } = require('../storage/config');
const categories = ['random', 'tech', 'chaotic', 'dry'];
const techRoasts = [
  'has commit messages that just say "stuff".',
  'pushes straight to main and calls it confidence.',
  'is running outdated firmware.',
  'has a password that is one birthday away from public knowledge.',
  'treats restarting the router as advanced engineering.',
  'would deploy on a Friday and then go offline.',
  'has more open tabs than working ideas.',
  'reads the error message only as a last resort.',
  'is a memory leak with a username.',
  'still has not installed that update from last year.',
  'would clear the cache to fix a flat tyre.',
  'has lag in real life.',
];
const chaoticRoasts = [
  'would bring fireworks to a candlelit dinner.',
  'plans ahead by at least four whole seconds.',
  'would start a group project at 3 a.m. and name it Trust Me.',
  'treats every warning sign as a personal invitation.',
  'would adopt a goose and ask questions later.',
  'cooks like the smoke alarm is a timer.',
  'has a backup plan that is just the first plan, louder.',
  'would challenge a revolving door and lose.',
  'packs for a weekend like it is an evacuation.',
  'could turn a trip to the shop into local folklore.',
];
const dryRoasts = [
  'is certainly here.',
  'has made choices. Several of them.',
  'brings a level of expertise best described as present.',
  'is at their most helpful when offline.',
  'has never let being wrong slow them down.',
  'is an acquired taste, still being acquired.',
  'tells stories with no rush to reach the end.',
  'has potential, and is keeping it very safe.',
  'is consistent, which is not always a compliment.',
  'contributes to the silence in meaningful ways.',
];

const categoryRoasts = { random: [...roasts, ...techRoasts, ...chaoticRoasts, ...dryRoasts], tech: techRoasts, chaotic: chaoticRoasts, dry: dryRoasts };
const data = new SlashCommandBuilder().setName('roast').setDescription('Give a member a playful, friendly roast')
 .addUserOption(o=>o.setName('target').setDescription('Who should get roasted?').setRequired(true))
 .addStringOption(o=>o.setName('style').setDescription('Choose a roast style').addChoices(
  {name:'Random',value:'random'},{name:'Tech',value:'tech'},{name:'Chaotic',value:'chaotic'},{name:'Dry humour',value:'dry'}));
function isFriendly(value){if(typeof value!=='string'||value.trim().length<3||value.length>500)return false;const blocked=/\b(?:fuck|fucking|shit|bitch|bastard|asshole|porn|sex|rape|suicide|kill|die|retard)\b/i;return !blocked.test(value)&&!/@everyone|@here|<@&?\d+>/i.test(value);}
async function getApiRoast(name,style){const base=process.env.ROAST_API_URL;if(!base)return null;const url=base.replace(/\/+$/,'')+'/v1/wit/roast/'+encodeURIComponent(name)+'/?mood='+encodeURIComponent(style==='random'?'funny':style)+'&length=short';const response=await fetch(url,{signal:AbortSignal.timeout(4500)});if(!response.ok)throw Error('Roast API returned '+response.status);const result=await response.json();return isFriendly(result.response)?result.response.trim():null;}
async function execute(i){
 const target=i.options.getUser('target');
 const requestedStyle=i.options.getString('style')||'random';
 const style=categories.includes(requestedStyle)?requestedStyle:'random';
 const config=getGuildConfig(i.guildId);
 const stored=config.roastHistory?.[target.id];
 const history=Array.isArray(stored)?stored:[];
 const pool=categoryRoasts[style]||roasts;
 const available=pool.filter(line=>!history.includes(line));
 const fallbackPool=available.length?available:pool;
 const fallback=fallbackPool[Math.floor(Math.random()*fallbackPool.length)];
 await i.deferReply();
 let line=null,source='After-Hours collection';
 try{
  const apiLine=await getApiRoast(target.globalName||target.username,style);
  if(apiLine&&!history.includes(apiLine)){line=apiLine;source='Community roast API';}
 }catch(error){
  console.warn('Roast API unavailable; using built-in collection:',error.message);
 }
 if(!line)line=fallback;
 const nextHistory=[...history,line].slice(-8);
 updateGuildConfig(i.guildId,'roastHistory',{...(config.roastHistory||{}),[target.id]:nextHistory});
 const styleLabels={random:'Random',tech:'Tech',chaotic:'Chaotic',dry:'Dry humour'};
 const embed=new EmbedBuilder()
  .setColor('#1B1230')
  .setAuthor({name:'AFTER-HOURS  /  FRIENDLY FIRE',iconURL:i.client.user.displayAvatarURL()})
  .setDescription(target.toString()+'\n\n**'+line+'**')
  .setThumbnail(target.displayAvatarURL({size:256}))
  .addFields({name:'Style',value:styleLabels[style],inline:true},{name:'Roast source',value:source,inline:true})
  .setFooter({text:'All jokes · Keep it friendly'})
  .setTimestamp();
 return i.editReply({embeds:[embed],allowedMentions:{parse:[]}});
}
module.exports={cooldown:10,data,execute,roasts};
