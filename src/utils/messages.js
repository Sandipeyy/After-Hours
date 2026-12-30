function renderMessage(template,member){const user=member.user||member,values={'{user}':'<@'+user.id+'>','{username}':user.username||'Someone','{server}':member.guild?.name||'the server','{member_count}':String(member.guild?.memberCount??'—')};return String(template||'').replace(/\{user\}|\{username\}|\{server\}|\{member_count\}/g,t=>values[t]);}
function validColor(v){return /^#[0-9a-fA-F]{6}$/.test(v||'')?v :'${purple}';}
module.exports={renderMessage,validColor};
