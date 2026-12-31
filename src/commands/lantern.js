const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits:P,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('../services/modLog');
const {requireManage,outranks}=require('../utils/permissions');
const say=(i,content)=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
const text=o=>o.addChannelTypes(ChannelType.GuildText);
const data=new SlashCommandBuilder().setName('lantern').setDescription('Send an anonymous kind note')
 .addSubcommand(s=>s.setName('send').setDescription('Send a note (staff can see who sent it)').addUserOption(o=>o.setName('member').setDescription('Who').setRequired(true)).addStringOption(o=>o.setName('note').setDescription('Something kind').setRequired(true).setMaxLength(500)))
 .addSubcommand(s=>s.setName('off').setDescription('Stop receiving lanterns'))
 .addSubcommand(s=>s.setName('on').setDescription('Receive lanterns again'))
 .addSubcommand(s=>s.setName('setup').setDescription('Choose the lantern channel (Manage Server)').addChannelOption(o=>text(o.setName('channel').setDescription('Channel').setRequired(true))));
const waiting=new Map();
async function execute(i){
 const sub=i.options.getSubcommand(),c=getGuildConfig(i.guildId).lantern;
 if(sub==='setup'){if(!await requireManage(i))return;updateGuildConfig(i.guildId,'lantern',{channelId:i.options.getChannel('channel').id});return say(i,'Lantern channel saved. Also set /settings modlog.');}
 if(sub!=='send'){const optOut=c.optOut.filter(x=>x!==i.user.id);if(sub==='off')optOut.push(i.user.id);updateGuildConfig(i.guildId,'lantern',{optOut});return say(i,'Lanterns are '+sub+' for you.');}
 const u=i.options.getUser('member'),key=i.guildId+i.user.id;
 if(u.bot||u.id===i.user.id)return say(i,'Pick another member.');
 if(c.optOut.includes(u.id))return say(i,'That member is not receiving lanterns.');
 if(!c.channelId||!getGuildConfig(i.guildId).modlog.channelId)return say(i,'Staff need to run /lantern setup and /settings modlog first.');
 if(Date.now()<(waiting.get(key)||0))return say(i,'Wait a minute between lanterns.');
 waiting.set(key,Date.now()+60000);
 await i.deferReply({ephemeral:true});
 const note=i.options.getString('note'),channel=await i.guild.channels.fetch(c.channelId);
 // No log means no lantern, so every note stays traceable.
 if(!await logAction(i.guild,'Lantern sent',i.user+' → '+u+'\n'+note))return i.editReply('Could not log it, so it was not sent.');
 const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('lantern:report').setLabel('Report').setStyle(ButtonStyle.Secondary));
 const msg=await channel.send({content:'<@'+u.id+'>',embeds:[new EmbedBuilder().setColor('#1B1230').setTitle('🏮 A lantern for you').setDescription(note)],components:[row],allowedMentions:{users:[u.id]}});
 const sent=Object.entries({...getGuildConfig(i.guildId).lantern.sent,[msg.id]:{from:i.user.id,to:u.id}}).slice(-200);
 updateGuildConfig(i.guildId,'lantern',{sent:Object.fromEntries(sent)});
 return i.editReply('Your lantern is on its way. Staff can see that you sent it.');
}
async function button(i){
 const entry=getGuildConfig(i.guildId).lantern.sent[i.message.id];
 if(!entry||entry.to!==i.user.id)return say(i,'Only the person who received this can report it.');
 await i.deferReply({ephemeral:true});
 const ok=await logAction(i.guild,'Lantern reported','Sent by <@'+entry.from+'> to <@'+entry.to+'>\n'+(i.message.embeds[0]?.description||''));
 return i.editReply(ok?'Reported to staff.':'Could not report. Please tell staff directly.');
}
module.exports={data,execute,button};
