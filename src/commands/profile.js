const {SlashCommandBuilder,EmbedBuilder}=require('discord.js');
const {getGuildConfig}=require('../storage/config');

const data=new SlashCommandBuilder().setName('profile').setDescription('View a member server profile')
 .addUserOption(o=>o.setName('member').setDescription('Member to view'));

function timestamp(value,style='R'){return value?'<t:'+Math.floor(value/1000)+':'+style+'>':'Unknown';}
async function execute(i){
 const user=i.options.getUser('member')||i.user;
 const member=await i.guild.members.fetch(user.id).catch(()=>null);
 if(!member)return i.reply({content:'That user is not a member of this server.',ephemeral:true});
 const config=getGuildConfig(i.guildId);
 const warnings=config.warnings.filter(w=>w.userId===user.id).length;
 const roles=member.roles.cache.filter(role=>role.id!==i.guildId).sort((a,b)=>b.position-a.position);
 const roleText=roles.size?roles.map(role=>role.toString()).slice(0,12).join(' · ').slice(0,1000):'No assigned roles';
 const joined=member.joinedTimestamp,created=user.createdTimestamp;
 const accountAge=Math.max(0,Math.floor((Date.now()-created)/86400000));
 const serverAge=joined?Math.max(0,Math.floor((Date.now()-joined)/86400000)):0;
 const avatar=user.displayAvatarURL({size:512});
 const e=new EmbedBuilder().setColor('#1B1230')
  .setAuthor({name:member.displayName,iconURL:avatar})
  .setDescription(user.bot?'**Bot account**':'Member of **'+i.guild.name+'**')
  .setThumbnail(avatar)
  .addFields(
   {name:'Joined server',value:timestamp(joined),inline:true},
   {name:'Account created',value:timestamp(created),inline:true},
   {name:'Warnings',value:String(warnings),inline:true},
   {name:'Server tenure',value:serverAge+' day'+(serverAge===1?'':'s'),inline:true},
   {name:'Account age',value:accountAge+' day'+(accountAge===1?'':'s'),inline:true},
   {name:'Server boost',value:member.premiumSince?('Since '+timestamp(member.premiumSince,'d')):'Not boosting',inline:true},
   {name:'Nickname',value:member.nickname||'Not set',inline:true},
   {name:'Roles · '+roles.size,value:roleText,inline:false}
  )
  .setFooter({text:'After-Hours · Member profile'})
  .setTimestamp();
 return i.reply({embeds:[e],allowedMentions:{parse:[]}});
}
module.exports={data,execute};
