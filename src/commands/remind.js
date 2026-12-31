const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const crypto=require('node:crypto');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const units={minutes:60000,hours:3600000,days:86400000};
const data=new SlashCommandBuilder().setName('remind').setDescription('Reminders for you or a friend')
 .addSubcommand(s=>s.setName('set').setDescription('Create a reminder')
  .addIntegerOption(o=>o.setName('time').setDescription('How long from now').setRequired(true).setMinValue(1).setMaxValue(1000))
  .addStringOption(o=>o.setName('unit').setDescription('Unit').setRequired(true).addChoices(...Object.keys(units).map(u=>({name:u,value:u}))))
  .addStringOption(o=>o.setName('message').setDescription('What to remind about').setRequired(true).setMaxLength(500))
  .addUserOption(o=>o.setName('member').setDescription('Remind someone else')))
 .addSubcommand(s=>s.setName('list').setDescription('Your pending reminders'))
 .addSubcommand(s=>s.setName('cancel').setDescription('Cancel a reminder').addStringOption(o=>o.setName('id').setDescription('ID from /remind list').setRequired(true)));
async function execute(i){
 const reply=content=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
 const sub=i.options.getSubcommand(),all=getGuildConfig(i.guildId).reminders,mine=all.filter(r=>r.creatorId===i.user.id);
 if(sub==='list')return reply(mine.map(r=>'**'+r.id+'** · <t:'+Math.floor(r.due/1000)+':R> · <@'+r.userId+'> · '+r.message.slice(0,100)).join('\n').slice(0,2000)||'No pending reminders.');
 if(sub==='cancel'){
  const id=i.options.getString('id').trim();
  if(!mine.some(r=>r.id===id))return reply('You have no reminder with that ID.');
  updateGuildConfig(i.guildId,'reminders',all.filter(r=>r.id!==id));return reply('Reminder cancelled.');
 }
 if(mine.length>=10)return reply('You already have 10 pending reminders.');
 const due=Date.now()+i.options.getInteger('time')*units[i.options.getString('unit')],user=i.options.getUser('member')||i.user;
 if(user.bot)return reply('Bots cannot be reminded.');
 updateGuildConfig(i.guildId,'reminders',[...all,{id:crypto.randomUUID().slice(0,8),creatorId:i.user.id,userId:user.id,channelId:i.channelId,message:i.options.getString('message'),due}]);
 return reply('Reminder set for <@'+user.id+'> <t:'+Math.floor(due/1000)+':R>.');
}
module.exports={data,execute};
