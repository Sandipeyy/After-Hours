const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const {outranks}=require('../utils/permissions');
const {logAction}=require('../services/modLog');
const data=new SlashCommandBuilder().setName('timeout').setDescription('Time out a member').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
 .addUserOption(o=>o.setName('member').setDescription('Member').setRequired(true))
 .addIntegerOption(o=>o.setName('minutes').setDescription('Length in minutes (0 removes a timeout)').setRequired(true).setMinValue(0).setMaxValue(40320))
 .addStringOption(o=>o.setName('reason').setDescription('Reason').setMaxLength(400));
async function execute(i){
 const reply=content=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
 if(!i.memberPermissions.has(PermissionFlagsBits.ModerateMembers))return reply('You need Moderate Members permission.');
 const target=await i.guild.members.fetch(i.options.getUser('member').id).catch(()=>null);
 if(!target)return reply('That user is not in this server.');
 if(target.id===i.user.id||!target.moderatable||!outranks(i,target.roles.highest.position))return reply('You or the bot cannot time out that member.');
 const minutes=i.options.getInteger('minutes');
 await target.timeout(minutes?minutes*60000:null,(i.options.getString('reason')||'No reason given')+' (by '+i.user.username+')');
 await logAction(i.guild,minutes?'Member timed out':'Timeout removed',i.user+' → '+target+(minutes?'\nMinutes: '+minutes:'')+'\nReason: '+(i.options.getString('reason')||'No reason given'));
 return reply(minutes?'Timed out '+target+' for '+minutes+' minute(s).':'Removed the timeout from '+target+'.');
}
module.exports={data,execute};
