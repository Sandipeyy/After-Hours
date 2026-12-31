const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits:P,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('../services/modLog');
const {requireManage,outranks}=require('../utils/permissions');
const say=(i,content)=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
const text=o=>o.addChannelTypes(ChannelType.GuildText);
const data=new SlashCommandBuilder().setName('slowmode').setDescription('Set slowmode in this channel').setDefaultMemberPermissions(P.ManageChannels)
 .addIntegerOption(o=>o.setName('seconds').setDescription('0 turns it off').setRequired(true).setMinValue(0).setMaxValue(21600));
async function execute(i){
 if(!i.channel.permissionsFor(i.member).has(P.ManageChannels))return say(i,'You need Manage Channels here.');
 const n=i.options.getInteger('seconds');await i.channel.setRateLimitPerUser(n);
 await logAction(i.guild,'Slowmode changed',i.user+' set '+n+'s in '+i.channel);
 return say(i,n?'Slowmode set to '+n+' seconds.':'Slowmode off.');
}
module.exports={data,execute};
