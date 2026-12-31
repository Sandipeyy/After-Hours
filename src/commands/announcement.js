const {SlashCommandBuilder,EmbedBuilder,ChannelType,PermissionFlagsBits}=require('discord.js');

const data=new SlashCommandBuilder().setName('announcement').setDescription('Publish text, an image, or both')
 .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
 .addChannelOption(o=>o.setName('channel').setDescription('Announcement channel').addChannelTypes(ChannelType.GuildText).setRequired(true))
 .addStringOption(o=>o.setName('message').setDescription('Text (type \\n for a new line)').setMaxLength(4000))
 .addAttachmentOption(o=>o.setName('image').setDescription('Image to post'))
 .addStringOption(o=>o.setName('title').setDescription('Optional title').setMaxLength(256));

function buildPayload({title,message,image,author}){
 const payload={allowedMentions:{parse:[]}};
 let file=null;
 if(image){
  file='image.'+image.contentType.split('/')[1].split(/[+;]/)[0];
  payload.files=[{attachment:image.url,name:file}];
 }
 if(!title&&!message)return payload;
 const e=new EmbedBuilder().setColor('#1B1230').setFooter({text:'Posted by '+author}).setTimestamp();
 if(title)e.setTitle(title);
 if(message)e.setDescription(message.replaceAll('\\n','\n'));
 if(file)e.setImage('attachment://'+file);
 payload.embeds=[e];
 return payload;
}

async function execute(i){
 const reply=content=>i.reply({content,ephemeral:true});
 if(!i.memberPermissions.has(PermissionFlagsBits.ManageGuild))return reply('You need Manage Server permission.');
 const ch=i.options.getChannel('channel'),title=i.options.getString('title'),message=i.options.getString('message'),image=i.options.getAttachment('image');
 if(!message&&!image)return reply('Add a message, an image, or both.');
 if(image&&!/^image\/(png|jpe?g|gif|webp)/.test(image.contentType||''))return reply('The image must be PNG, JPG, GIF or WEBP.');
 await i.deferReply({ephemeral:true});
 try{await ch.send(buildPayload({title,message,image,author:i.user.username}));return i.editReply('Announcement published in '+ch+'.');}
 catch(e){console.error('Announcement failed:',e.message);return i.editReply('Could not post. Check View Channel, Send Messages, Embed Links and Attach Files permissions, and the image size.');}
}
module.exports={data,execute,buildPayload};
