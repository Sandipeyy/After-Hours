const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { getGuildConfig, updateGuildConfig } = require('../storage/config');
const { requireManage } = require('../utils/permissions');
const data = new SlashCommandBuilder().setName('greetings').setDescription('Configure welcome and goodbye messages')
.addSubcommand(s=>s.setName('setup').setDescription('Configure greeting channels and content')
.addChannelOption(o=>o.setName('welcome_channel').setDescription('Welcome channel').addChannelTypes(ChannelType.GuildText))
.addChannelOption(o=>o.setName('goodbye_channel').setDescription('Goodbye channel').addChannelTypes(ChannelType.GuildText))
.addStringOption(o=>o.setName('welcome_message').setDescription('Use {user}, {username}, {server}, {member_count}').setMaxLength(1800))
.addStringOption(o=>o.setName('goodbye_message').setDescription('Goodbye message').setMaxLength(1800))
.addStringOption(o=>o.setName('welcome_title').setDescription('Welcome embed title').setMaxLength(256))
.addStringOption(o=>o.setName('goodbye_title').setDescription('Goodbye embed title').setMaxLength(256))
.addStringOption(o=>o.setName('welcome_footer').setDescription('Welcome embed footer').setMaxLength(2048))
.addStringOption(o=>o.setName('goodbye_footer').setDescription('Goodbye embed footer').setMaxLength(2048))
.addStringOption(o=>o.setName('welcome_image').setDescription('Welcome image URL').setMaxLength(1000))
.addStringOption(o=>o.setName('goodbye_image').setDescription('Goodbye image URL').setMaxLength(1000))
.addBooleanOption(o=>o.setName('welcome_enabled').setDescription('Enable or disable welcome messages'))
.addBooleanOption(o=>o.setName('goodbye_enabled').setDescription('Enable or disable goodbye messages')))
.addSubcommand(s=>s.setName('status').setDescription('View current greeting settings'));
async function execute(i){
 if(!await requireManage(i))return;
 if(i.options.getSubcommand()==='status'){const c=getGuildConfig(i.guildId);const line=(n,s)=>'**'+n+':** '+(s.enabled?'Enabled':'Disabled')+' · '+(s.channelId?'<#'+s.channelId+'>':'No channel')+'\n**Message:** '+s.message;return i.reply({content:line('Welcome',c.welcome)+'\n\n'+line('Goodbye',c.goodbye),ephemeral:true});}
 const fields=[['welcome','channelId','welcome_channel','channel'],['goodbye','channelId','goodbye_channel','channel'],['welcome','message','welcome_message'],['goodbye','message','goodbye_message'],['welcome','title','welcome_title'],['goodbye','title','goodbye_title'],['welcome','footer','welcome_footer'],['goodbye','footer','goodbye_footer'],['welcome','image','welcome_image'],['goodbye','image','goodbye_image']];
 let count=0;
 for(const [section,key,name,kind] of fields){const value=kind==='channel'?i.options.getChannel(name):i.options.getString(name);if(value!==null){updateGuildConfig(i.guildId,section,{[key]:kind==='channel'?value.id:value,enabled:true});count++;}}
 for(const [section,name] of [['welcome','welcome_enabled'],['goodbye','goodbye_enabled']]){const enabled=i.options.getBoolean(name);if(enabled!==null){updateGuildConfig(i.guildId,section,{enabled});count++;}}
 const c=getGuildConfig(i.guildId);
 return i.reply({content:count?'Saved '+count+' greeting setting(s).\nWelcome: '+(c.welcome.channelId?'<#'+c.welcome.channelId+'>':'No channel')+'\nGoodbye: '+(c.goodbye.channelId?'<#'+c.goodbye.channelId+'>':'No channel')+'\nUse /greetings status to review.':'Choose setup options to update channels or content. Use /greetings status to view current settings.',ephemeral:true});
}
module.exports={data,execute};
