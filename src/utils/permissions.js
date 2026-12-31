const {PermissionFlagsBits}=require('discord.js');
function canManage(i){const p=i.memberPermissions;return Boolean(p?.has(PermissionFlagsBits.Administrator)||p?.has(PermissionFlagsBits.ManageGuild));}
async function requireManage(i){if(canManage(i))return true;await i.reply({content:'You need Manage Server permission to use this command.',ephemeral:true});return false;}
// True when the person running the command outranks the given role position.
function outranks(i,position){return i.guild.ownerId===i.user.id||i.member.roles.highest.position>position;}
module.exports={canManage,requireManage,outranks};
