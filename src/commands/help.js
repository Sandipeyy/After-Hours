const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');
const data=new SlashCommandBuilder().setName('help').setDescription('List what the bot can do');
async function execute(i){
 const lines=[...i.client.commands.values()].map(c=>'**/'+c.data.name+'** · '+c.data.description).join('\n');
 return i.reply({embeds:[new EmbedBuilder().setColor('#1B1230').setTitle('After-Hours commands').setDescription(lines)],ephemeral:true});
}
module.exports={data,execute};
