const {PermissionFlagsBits}=require('discord.js');
function canManage(i){const p=i.memberPermissions;return Boolean(p?.has(PermissionFlagsBits.Administrator)||p?.has(PermissionFlagsBits.ManageGuild)||p?.has(PermissionFlagsBits.ManageMessages));}
async function requireManage(i){if(canManage(i))return true;await i.reply({content:'You need Administrator, Manage Server, or Manage Messages permission to use this command.',ephemeral:true});return false;}
module.exports={canManage,requireManage};
