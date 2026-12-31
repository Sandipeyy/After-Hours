
const {SlashCommandBuilder,ChannelType,AttachmentBuilder,EmbedBuilder}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {requireManage}=require('../utils/permissions');
const {createMemberCard}=require('../services/memberMessages');
const {renderMessage,validColor,isImageUrl}=require('../utils/messages');
const data=new SlashCommandBuilder().setName('greetings').setDescription('Configure welcome and goodbye messages').setDefaultMemberPermissions(require('discord.js').PermissionFlagsBits.ManageGuild)
.addSubcommand(s=>s.setName('setup').setDescription('Configure greeting channels and content')
.addChannelOption(o=>o.setName('welcome_channel').setDescription('Welcome channel').addChannelTypes(ChannelType.GuildText))
.addChannelOption(o=>o.setName('goodbye_channel').setDescription('Goodbye channel').addChannelTypes(ChannelType.GuildText))
.addStringOption(o=>o.setName('welcome_message').setDescription('Use {user}, {username}, {server}, {member_count}').setMaxLength(1800))
.addStringOption(o=>o.setName('goodbye_message').setDescription('Goodbye message').setMaxLength(1800))
.addStringOption(o=>o.setName('welcome_title').setDescription('Welcome embed title').setMaxLength(256))
.addStringOption(o=>o.setName('goodbye_title').setDescription('Goodbye embed title').setMaxLength(256))
.addStringOption(o=>o.setName('welcome_footer').setDescription('Welcome embed footer').setMaxLength(2048))
.addStringOption(o=>o.setName('goodbye_footer').setDescription('Goodbye embed footer').setMaxLength(2048))
.addStringOption(o=>o.setName('welcome_image').setDescription('Optional extra image URL').setMaxLength(1000))
.addStringOption(o=>o.setName('goodbye_image').setDescription('Optional extra image URL').setMaxLength(1000))
.addBooleanOption(o=>o.setName('welcome_enabled').setDescription('Enable or disable welcome messages'))
.addBooleanOption(o=>o.setName('goodbye_enabled').setDescription('Enable or disable goodbye messages')))
.addSubcommand(s=>s.setName('status').setDescription('View current greeting settings'))
.addSubcommand(s=>s.setName('preview').setDescription('Preview a welcome or goodbye card').addStringOption(o=>o.setName('type').setDescription('Which card to preview').setRequired(true).addChoices({name:'Welcome',value:'welcome'},{name:'Goodbye',value:'goodbye'})));
async function execute(i){
 if(!await requireManage(i))return;
 const sub=i.options.getSubcommand();
 if(sub==='status'){const c=getGuildConfig(i.guildId),line=(name,s)=>'**'+name+':** '+(s.enabled?'Enabled':'Disabled')+' · '+(s.channelId?'<#'+s.channelId+'>':'No channel')+'\n**Title:** '+(s.title||'None')+'\n**Message:** '+s.message+'\n**Extra image:** '+(s.image?'Set':'Not set');return i.reply({content:line('Welcome',c.welcome)+'\n\n'+line('Goodbye',c.goodbye),ephemeral:true});}
 if(sub==='preview'){
  await i.deferReply({ephemeral:true});const type=i.options.getString('type'),member=await i.guild.members.fetch(i.user.id),settings=getGuildConfig(i.guildId)[type],buffer=await createMemberCard(member,type==='welcome'),filename=type+'-preview.png';
  const embed=new EmbedBuilder().setColor(validColor(settings.color)).setTitle(renderMessage(settings.title,member)).setDescription(renderMessage(settings.message,member)).setFooter({text:renderMessage(settings.footer,member)}).setImage('attachment://'+filename);
  if(isImageUrl(settings.image))embed.setThumbnail(settings.image);
  return i.editReply({embeds:[embed],files:[new AttachmentBuilder(buffer,{name:filename})]});
 }
 const fields=[['welcome','channelId','welcome_channel','channel'],['goodbye','channelId','goodbye_channel','channel'],['welcome','message','welcome_message'],['goodbye','message','goodbye_message'],['welcome','title','welcome_title'],['goodbye','title','goodbye_title'],['welcome','footer','welcome_footer'],['goodbye','footer','goodbye_footer'],['welcome','image','welcome_image'],['goodbye','image','goodbye_image']];
 for(const name of ['welcome_image','goodbye_image']){const v=i.options.getString(name);if(v!==null&&!isImageUrl(v))return i.reply({content:name+' must be a full http(s) link. Nothing was saved.',ephemeral:true});}
 let count=0;for(const [section,key,name,kind] of fields){const value=kind==='channel'?i.options.getChannel(name):i.options.getString(name);if(value!==null){updateGuildConfig(i.guildId,section,{[key]:kind==='channel'?value.id:value,enabled:true});count++;}}
 for(const [section,name] of [['welcome','welcome_enabled'],['goodbye','goodbye_enabled']]){const enabled=i.options.getBoolean(name);if(enabled!==null){updateGuildConfig(i.guildId,section,{enabled});count++;}}
 const c=getGuildConfig(i.guildId);return i.reply({content:count?'Saved '+count+' greeting setting(s).\nWelcome: '+(c.welcome.channelId?'<#'+c.welcome.channelId+'>':'No channel')+'\nGoodbye: '+(c.goodbye.channelId?'<#'+c.goodbye.channelId+'>':'No channel')+'\nUse /greetings preview to check your card and /greetings status to review settings.':'Choose setup options to update channels or content. Use /greetings status to view current settings.',ephemeral:true});
}
module.exports={data,execute};
