const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits:P,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('../services/modLog');
const {requireManage,outranks}=require('../utils/permissions');
const say=(i,content)=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
const text=o=>o.addChannelTypes(ChannelType.GuildText);
const data=new SlashCommandBuilder().setName('logs').setDescription('Log edited and deleted messages (leave empty to turn off)').setDefaultMemberPermissions(P.ManageGuild)
 .addChannelOption(o=>text(o.setName('channel').setDescription('Private staff channel')));
async function execute(i){
 if(!await requireManage(i))return;
 const ch=i.options.getChannel('channel');updateGuildConfig(i.guildId,'msglog',{channelId:ch?.id||null});
 return say(i,ch?'Message logs go to '+ch+'.':'Message logs are off.');
}
module.exports={data,execute};
