const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const {getGuildConfig}=require('../storage/config');
const data=new SlashCommandBuilder().setName('backup').setDescription('Get a copy of this server\'s settings (owner only)').setDefaultMemberPermissions(PermissionFlagsBits.Administrator);
async function execute(i){
 if(i.user.id!==i.guild.ownerId)return i.reply({content:'Only the server owner can do this.',ephemeral:true});
 const json=JSON.stringify({[i.guildId]:getGuildConfig(i.guildId)},null,2);
 return i.reply({content:'Keep this private. It includes warnings, birthdays and reminders.',files:[{attachment:Buffer.from(json),name:'guild-config-'+new Date().toISOString().slice(0,10)+'.json'}],ephemeral:true});
}
module.exports={data,execute};
