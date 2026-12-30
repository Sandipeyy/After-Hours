const {SlashCommandBuilder,ChannelType}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {requireManage}=require('../utils/permissions');
const {sendMemberMessage}=require('../services/memberMessages');

const types=[
  {name:'Welcome',value:'welcome'},
  {name:'Goodbye',value:'goodbye'}
];
const typeOption=o=>o.setName('type').setDescription('Which greeting to manage').setRequired(true).addChoices(...types);
const data=new SlashCommandBuilder()
  .setName('greetings')
  .setDescription('Set up and manage welcome and goodbye messages')
  .addSubcommand(s=>s.setName('setup').setDescription('Set both channels and enable greetings').addChannelOption(o=>o.setName('welcome_channel').setDescription('Channel for new members').addChannelTypes(ChannelType.GuildText).setRequired(true)).addChannelOption(o=>o.setName('goodbye_channel').setDescription('Channel for departing members').addChannelTypes(ChannelType.GuildText).setRequired(true)))
  .addSubcommand(s=>s.setName('status').setDescription('View welcome and goodbye settings'))
  .addSubcommand(s=>s.setName('test').setDescription('Preview a greeting').addStringOption(typeOption))
  .addSubcommand(s=>s.setName('channel').setDescription('Change a greeting channel').addStringOption(typeOption).addChannelOption(o=>o.setName('channel').setDescription('Text channel').addChannelTypes(ChannelType.GuildText).setRequired(true)))
  .addSubcommand(s=>s.setName('message').setDescription('Change a greeting message').addStringOption(typeOption).addStringOption(o=>o.setName('text').setDescription('Supports {user}, {username}, {server}, {member_count}').setRequired(true).setMaxLength(1800)))
  .addSubcommand(s=>s.setName('title').setDescription('Change a greeting title').addStringOption(typeOption).addStringOption(o=>o.setName('text').setDescription('Embed title').setRequired(true).setMaxLength(256)))
  .addSubcommand(s=>s.setName('footer').setDescription('Change a greeting footer').addStringOption(typeOption).addStringOption(o=>o.setName('text').setDescription('Footer text').setRequired(true).setMaxLength(2048)))
  .addSubcommand(s=>s.setName('image').setDescription('Add an image to a greeting embed').addStringOption(typeOption).addStringOption(o=>o.setName('url').setDescription('Image URL').setRequired(true)))
  .addSubcommand(s=>s.setName('enable').setDescription('Enable a greeting').addStringOption(typeOption))
  .addSubcommand(s=>s.setName('disable').setDescription('Disable a greeting').addStringOption(typeOption));

async function execute(i){
  if(!await requireManage(i))return;
  const sub=i.options.getSubcommand();
  if(sub==='setup'){
    const welcome=i.options.getChannel('welcome_channel');
    const goodbye=i.options.getChannel('goodbye_channel');
    updateGuildConfig(i.guildId,'welcome',{channelId:welcome.id,enabled:true,color:'#1B1230'});
    updateGuildConfig(i.guildId,'goodbye',{channelId:goodbye.id,enabled:true,color:'#1B1230'});
    return i.reply({content:'Greetings are ready. Welcome messages will go to '+welcome+' and goodbye messages will go to '+goodbye+'. Default messages and midnight-purple cards are enabled.',ephemeral:true});
  }
  if(sub==='status'){
    const cfg=getGuildConfig(i.guildId);
    const line=(label,s)=>'**'+label+':** '+(s.enabled?'Enabled':'Disabled')+' · '+(s.channelId?'<#'+s.channelId+'>':'Channel not set')+'\n**Message:** '+s.message;
    return i.reply({content:line('Welcome',cfg.welcome)+'\n\n'+line('Goodbye',cfg.goodbye),ephemeral:true});
  }
  const type=i.options.getString('type');
  const cfg=getGuildConfig(i.guildId)[type];
  if(sub==='test'){
    if(!cfg.channelId)return i.reply({content:'Run /greetings setup first to choose both channels.',ephemeral:true});
    await sendMemberMessage(i.member,{...cfg,enabled:true,color:'#1B1230'},type==='welcome');
    return i.reply({content:type==='welcome'?'Welcome preview sent.':'Goodbye preview sent.',ephemeral:true});
  }
  if(sub==='channel'){
    const channel=i.options.getChannel('channel');
    updateGuildConfig(i.guildId,type,{channelId:channel.id});
    return i.reply({content:(type==='welcome'?'Welcome':'Goodbye')+' channel set to '+channel+'.',ephemeral:true});
  }
  if(sub==='message'||sub==='title'||sub==='footer'||sub==='image'){
    const key={message:'message',title:'title',footer:'footer',image:'image'}[sub];
    const value=i.options.getString(sub==='image'?'url':'text');
    updateGuildConfig(i.guildId,type,{[key]:value,color:'#1B1230'});
    return i.reply({content:(type==='welcome'?'Welcome':'Goodbye')+' '+sub+' updated.',ephemeral:true});
  }
  updateGuildConfig(i.guildId,type,{enabled:sub==='enable',color:'#1B1230'});
  return i.reply({content:(type==='welcome'?'Welcome':'Goodbye')+' messages '+(sub==='enable'?'enabled.':'disabled.'),ephemeral:true});
}
module.exports={data,execute};
