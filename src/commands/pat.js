const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits:P,ActionRowBuilder,ButtonBuilder,ButtonStyle}=require('discord.js');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');
const {logAction}=require('../services/modLog');
const {requireManage,outranks}=require('../utils/permissions');
const say=(i,content)=>i.reply({content,ephemeral:true,allowedMentions:{parse:[]}});
const text=o=>o.addChannelTypes(ChannelType.GuildText);
const data=new SlashCommandBuilder().setName('pat').setDescription('Pat someone on the head').addUserOption(o=>o.setName('member').setDescription('Who').setRequired(true));
async function execute(i){const u=i.options.getUser('member');if(u.id===i.user.id)return say(i,'Pick someone else.');return i.reply({content:'🫳 '+i.user+' pats '+u+'!',allowedMentions:{users:[u.id]}});}
module.exports={cooldown:5,data,execute};
