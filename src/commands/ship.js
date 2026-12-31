const {SlashCommandBuilder,EmbedBuilder}=require('discord.js');

const verdicts=[
  {max:19,title:'A plot twist waiting to happen',detail:'The vibes are unpredictable. That is part of the fun.'},
  {max:39,title:'Chaotic but entertaining',detail:'Not an obvious match, but never a boring duo.'},
  {max:59,title:'A promising duo',detail:'There might be a little something there.'},
  {max:79,title:'Main-character energy',detail:'The server might be onto something.'},
  {max:94,title:'Iconic duo territory',detail:'A suspiciously strong combination.'},
  {max:100,title:'Legendary pairing',detail:'The fictional compatibility committee approves.'}
];

const data=new SlashCommandBuilder().setName('ship').setDescription('Generate a just-for-fun compatibility result')
 .addUserOption(o=>o.setName('user1').setDescription('First member').setRequired(true))
 .addUserOption(o=>o.setName('user2').setDescription('Second member').setRequired(true));

function pairScore(a,b){
 const pair=[a.id,b.id].sort().join(':');
 let hash=2166136261;
 for(let i=0;i<pair.length;i++){hash^=pair.charCodeAt(i);hash=Math.imul(hash,16777619);}
 return (hash>>>0)%101;
}
function shipName(a,b){
 const first=a.displayName||a.username,second=b.displayName||b.username;
 const cut=Math.max(2,Math.ceil(first.length*.55));
 const tail=Math.max(2,Math.floor(second.length*.5));
 return (first.slice(0,cut)+second.slice(-tail)).replace(/\s+/g,'').slice(0,24);
}
async function execute(i){
 const first=i.options.getUser('user1'),second=i.options.getUser('user2');
 if(first.id===second.id)return i.reply({content:'Pick two different members for a ship check.',ephemeral:true});
 const score=pairScore(first,second),verdict=verdicts.find(item=>score<=item.max);
 const filled=Math.round(score/10),bar='▰'.repeat(filled)+'▱'.repeat(10-filled);
 const e=new EmbedBuilder().setColor('#1B1230').setAuthor({name:'AFTER-HOURS  /  PAIR CHECK'})
  .setTitle(shipName(first,second)).setDescription(first.toString()+'  ×  '+second.toString())
  .addFields({name:'Compatibility',value:'**'+score+'%**\n'+bar,inline:false},{name:'The verdict',value:'**'+verdict.title+'**\n'+verdict.detail,inline:false})
  .setThumbnail(first.displayAvatarURL({size:256})).setFooter({text:'Just for fun · Same pair, same score'});
 return i.reply({embeds:[e],allowedMentions:{parse:[]}});
}
module.exports={cooldown:10,data,execute};
