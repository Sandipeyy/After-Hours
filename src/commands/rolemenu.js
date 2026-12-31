const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits:P,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('../services/modLog');
const {requireManage,outranks}=require('../utils/permissions');
const say=(i,content)=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
const text=o=>o.addChannelTypes(ChannelType.GuildText);
const RISKY=[P.Administrator,P.ManageGuild,P.ManageRoles,P.ManageChannels,P.ManageMessages,P.ModerateMembers,P.KickMembers,P.BanMembers,P.ManageWebhooks,P.MentionEveryone];
const safe=r=>r&&r.editable&&!r.managed&&!RISKY.some(p=>r.permissions.has(p));
const data=new SlashCommandBuilder().setName('rolemenu').setDescription('Post buttons that give or remove roles').setDefaultMemberPermissions(P.ManageRoles)
 .addChannelOption(o=>text(o.setName('channel').setDescription('Where').setRequired(true)))
 .addStringOption(o=>o.setName('text').setDescription('Message above the buttons').setRequired(true).setMaxLength(1800))
 .addRoleOption(o=>o.setName('role1').setDescription('Role').setRequired(true));
for(const n of [2,3,4,5])data.addRoleOption(o=>o.setName('role'+n).setDescription('Role'));
async function execute(i){
 if(!i.memberPermissions.has(P.ManageRoles))return say(i,'You need Manage Roles permission.');
 const roles=[...new Map([1,2,3,4,5].map(n=>i.options.getRole('role'+n)).filter(Boolean).map(r=>[r.id,r])).values()];
 if(!roles.every(r=>r.id!==i.guildId&&safe(r)&&outranks(i,r.position)))return say(i,'Use normal roles below yours and mine, without staff permissions.');
 const row=new ActionRowBuilder().addComponents(roles.map(r=>new ButtonBuilder().setCustomId('rolemenu:'+r.id).setLabel(r.name.slice(0,80)).setStyle(ButtonStyle.Secondary)));
 await i.options.getChannel('channel').send({content:i.options.getString('text'),components:[row],allowedMentions:{parse:[]}});
 return say(i,'Role menu posted.');
}
async function button(i){
 const role=await i.guild.roles.fetch(i.customId.split(':')[1]).catch(()=>null);
 if(!safe(role))return say(i,'That role is not available.');
 const has=i.member.roles.cache.has(role.id);await i.member.roles[has?'remove':'add'](role);
 return say(i,(has?'Removed ':'Added ')+role.name+'.');
}
module.exports={data,execute,button};
