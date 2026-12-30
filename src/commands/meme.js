const {SlashCommandBuilder,ChannelType}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {requireManage}=require('../utils/permissions');
const scheduler=require('../services/memeScheduler');
const {postMeme}=require('../services/memeService');
const intervals=[5,10,15,30,60,120,360,720,1440];
const data=new SlashCommandBuilder().setName('meme').setDescription('Post memes and configure automatic posting')
.addSubcommand(s=>s.setName('setup').setDescription('Configure automatic meme posting')
.addChannelOption(o=>o.setName('channel').setDescription('Where memes should be posted').addChannelTypes(ChannelType.GuildText))
.addIntegerOption(o=>o.setName('interval').setDescription('Minutes between posts').addChoices(...intervals.map(v=>({name:v<60?v+' minutes':v/60+' hours',value:v}))))
.addStringOption(o=>o.setName('source').setDescription('Meme source preference').addChoices({name:'Reddit',value:'reddit'},{name:'Meme API',value:'api'},{name:'Both',value:'both'}))
.addBooleanOption(o=>o.setName('enabled').setDescription('Turn automatic posting on or off')))
.addSubcommand(s=>s.setName('status').setDescription('View automatic meme settings'))
.addSubcommand(s=>s.setName('now').setDescription('Post a meme immediately'));
async function execute(i){const sub=i.options.getSubcommand();if(sub==='now'){if(!await requireManage(i))return;await i.deferReply({ephemeral:true});try{const m=await postMeme(i.guild,{ignoreSchedule:true});return i.editReply('Posted: **'+m.title+'**');}catch(e){return i.editReply('Could not post: '+e.message);}}
if(!await requireManage(i))return;const cfg=getGuildConfig(i.guildId).meme;
if(sub==='status')return i.reply({content:'**Automatic memes:** '+(cfg.enabled?'Enabled':'Disabled')+'\n**Channel:** '+(cfg.channelId?'<#'+cfg.channelId+'>':'Not set')+'\n**Interval:** '+cfg.intervalMinutes+' minutes\n**Source:** '+cfg.source,ephemeral:true});
const patch={},channel=i.options.getChannel('channel'),interval=i.options.getInteger('interval'),source=i.options.getString('source'),enabled=i.options.getBoolean('enabled');
if(channel)patch.channelId=channel.id;if(interval!==null)patch.intervalMinutes=interval;if(source)patch.source=source;if(enabled!==null)patch.enabled=enabled;
if(!Object.keys(patch).length)return i.reply({content:'Choose at least one setup option. Use /meme status to view current settings.',ephemeral:true});
updateGuildConfig(i.guildId,'meme',patch);scheduler.start(i.guild);const next=getGuildConfig(i.guildId).meme;
return i.reply({content:'Meme settings saved.\n**Channel:** '+(next.channelId?'<#'+next.channelId+'>':'Not set')+'\n**Interval:** '+next.intervalMinutes+' minutes\n**Automatic posting:** '+(next.enabled?'Enabled':'Disabled'),ephemeral:true});}
module.exports={data,execute};
