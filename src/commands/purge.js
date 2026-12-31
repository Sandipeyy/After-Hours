const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const {logAction}=require('../services/modLog');
const data=new SlashCommandBuilder().setName('purge').setDescription('Bulk delete recent messages in this channel').setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
 .addIntegerOption(o=>o.setName('amount').setDescription('1 to 100').setRequired(true).setMinValue(1).setMaxValue(100));
async function execute(i){
 if(!i.channel?.permissionsFor(i.member)?.has(PermissionFlagsBits.ManageMessages))return i.reply({content:'You need Manage Messages permission here.',ephemeral:true});
 await i.deferReply({ephemeral:true});
 try{const gone=await i.channel.bulkDelete(i.options.getInteger('amount'),true);await logAction(i.guild,'Messages purged',i.user+' deleted '+gone.size+' message(s) in '+i.channel);return i.editReply('Deleted '+gone.size+' message(s). Messages older than 14 days are skipped.');}
 catch(e){console.error('Purge failed:',e.message);return i.editReply('Could not delete. Check that I have Manage Messages and Read Message History.');}
}
module.exports={data,execute};
