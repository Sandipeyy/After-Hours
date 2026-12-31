const {SlashCommandBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {requireManage}=require('../utils/permissions');
const lofi=require('../services/lofiService');

const data=new SlashCommandBuilder()
  .setName('lofi')
  .setDescription('Run a 24/7 lofi radio in a voice channel')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addSubcommand(s=>s.setName('setup').setDescription('Choose the voice channel for the radio')
    .addChannelOption(o=>o.setName('channel').setDescription('Voice channel for the radio').addChannelTypes(ChannelType.GuildVoice).setRequired(true)))
  .addSubcommand(s=>s.setName('start').setDescription('Start the 24/7 lofi radio'))
  .addSubcommand(s=>s.setName('stop').setDescription('Stop the lofi radio'))
  .addSubcommand(s=>s.setName('status').setDescription('Check radio status and active source'))
  .addSubcommand(s=>s.setName('switch').setDescription('Switch between the primary and backup radio'));

async function execute(i){
  if(!await requireManage(i))return;
  const sub=i.options.getSubcommand();
  const cfg=getGuildConfig(i.guildId).lofi;
  if(sub==='setup'){
    const channel=i.options.getChannel('channel');
    updateGuildConfig(i.guildId,'lofi',{channelId:channel.id,enabled:false,sourceIndex:0});
    return i.reply({content:`Lofi radio channel saved: <#${channel.id}>. Use **/lofi start** when you're ready.`,ephemeral:true});
  }
  if(sub==='status'){
    const live=lofi.getStatus(i.guildId);
    return i.reply({content:[
      `**24/7 Lofi:** ${cfg.enabled?'Enabled':'Stopped'}`,
      `**Voice channel:** ${cfg.channelId?`<#${cfg.channelId}>`:'Not configured — use /lofi setup'}`,
      `**Saved source:** ${lofi.getSources()[cfg.sourceIndex]?.name||'MUGEN Radio'}`,
      `**Live source:** ${live?.sourceName||'Not connected'}`
    ].join('\n'),ephemeral:true});
  }
  if(sub==='stop'){
    updateGuildConfig(i.guildId,'lofi',{...cfg,enabled:false});
    lofi.stopGuild(i.guildId);
    return i.reply({content:'Lofi radio stopped and the voice connection closed.',ephemeral:true});
  }
  if(!cfg.channelId)return i.reply({content:'Set a voice channel first with **/lofi setup**.',ephemeral:true});
  if(sub==='start'){
    await i.deferReply({ephemeral:true});
    try{
      updateGuildConfig(i.guildId,'lofi',{...cfg,enabled:true});
      await lofi.start(i.guild,cfg.channelId,cfg.sourceIndex||0);
      return i.editReply(`Lofi radio is live in <#${cfg.channelId}> using **${lofi.getStatus(i.guildId).sourceName}**.`);
    }catch(error){
      updateGuildConfig(i.guildId,'lofi',{...cfg,enabled:false});
      return i.editReply(`Couldn't start the radio: ${error.message}`);
    }
  }
  if(sub==='switch'){
    const next=((cfg.sourceIndex||0)+1)%lofi.getSources().length;
    updateGuildConfig(i.guildId,'lofi',{...cfg,sourceIndex:next});
    if(cfg.enabled){
      await i.deferReply({ephemeral:true});
      try{
        await lofi.start(i.guild,cfg.channelId,next);
        return i.editReply(`Switched to **${lofi.getStatus(i.guildId).sourceName}**.`);
      }catch(error){return i.editReply(`Source switch failed: ${error.message}`);}
    }
    return i.reply({content:`Saved **${lofi.getSources()[next].name}** as the next source. Start the radio with **/lofi start**.`,ephemeral:true});
  }
}
module.exports={data,execute};
