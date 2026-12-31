const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {requireManage}=require('../utils/permissions');
const {localDate,isValidDate}=require('../utils/birthdays');
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
const data=new SlashCommandBuilder().setName('birthday').setDescription('Birthday shout-outs')
 .addSubcommand(s=>s.setName('set').setDescription('Save your birthday')
  .addIntegerOption(o=>o.setName('month').setDescription('Month').setRequired(true).addChoices(...months.map((name,n)=>({name,value:n+1}))))
  .addIntegerOption(o=>o.setName('day').setDescription('Day').setRequired(true).setMinValue(1).setMaxValue(31)))
 .addSubcommand(s=>s.setName('remove').setDescription('Delete your birthday'))
 .addSubcommand(s=>s.setName('setup').setDescription('Choose the shout-out channel (Manage Server)')
  .addChannelOption(o=>o.setName('channel').setDescription('Channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
  .addStringOption(o=>o.setName('timezone').setDescription('For example Asia/Kathmandu')));
async function execute(i){
 const reply=content=>i.reply({content,ephemeral:true});
 const sub=i.options.getSubcommand(),c=getGuildConfig(i.guildId).birthdays;
 if(sub==='setup'){
  if(!await requireManage(i))return;
  const timeZone=i.options.getString('timezone')||c.timeZone;
  try{localDate(new Date(),timeZone);}catch{return reply('Unknown timezone. Use a name like Asia/Kathmandu.');}
  updateGuildConfig(i.guildId,'birthdays',{channelId:i.options.getChannel('channel').id,timeZone});
  return reply('Birthday shout-outs will post after 9:00 ('+timeZone+').');
 }
 const members={...c.members};
 if(sub==='remove'){delete members[i.user.id];updateGuildConfig(i.guildId,'birthdays',{members});return reply('Your birthday was removed.');}
 const month=i.options.getInteger('month'),day=i.options.getInteger('day');
 if(!isValidDate(month,day))return reply('That date does not exist.');
 members[i.user.id]={month,day};updateGuildConfig(i.guildId,'birthdays',{members});
 return reply('Saved: '+day+' '+months[month-1]+'.'+(c.channelId?'':' An admin still needs to run /birthday setup.'));
}
module.exports={data,execute};
