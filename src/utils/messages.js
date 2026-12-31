function renderMessage(template,member){const user=member.user||member,values={'{user}':'<@'+user.id+'>','{username}':user.username||'Someone','{server}':member.guild?.name||'the server','{member_count}':String(member.guild?.memberCount??'—')};return String(template||'').replace(/\{user\}|\{username\}|\{server\}|\{member_count\}/g,t=>values[t]);}
function validColor(){return '#1B1230';}
function isImageUrl(v){try{return ['http:','https:'].includes(new URL(v).protocol);}catch{return false;}}
module.exports={renderMessage,validColor,isImageUrl};