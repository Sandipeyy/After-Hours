const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits:P,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('../services/modLog');
const {requireManage,outranks}=require('../utils/permissions');
const say=(i,content)=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
const text=o=>o.addChannelTypes(ChannelType.GuildText);
const data=new SlashCommandBuilder().setName('report').setDescription('Privately report a member to staff')
 .addUserOption(o=>o.setName('member').setDescription('Who').setRequired(true))
 .addStringOption(o=>o.setName('reason').setDescription('What happened (paste a message link if you can)').setRequired(true).setMaxLength(1000));
async function execute(i){
 await i.deferReply({ephemeral:true});
 const ok=await logAction(i.guild,'Member report',i.user+' reported '+i.options.getUser('member')+' in '+i.channel+'\n'+i.options.getString('reason'));
 return i.editReply(ok?'Sent to staff.':'Not sent. Ask staff to set up /settings modlog.');
}
module.exports={cooldown:60,data,execute};
