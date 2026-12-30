const fs=require('node:fs');const path=require('node:path');
const DATA_DIR=path.join(process.cwd(),'.data'),DATA_FILE=path.join(DATA_DIR,'guild-config.json');
const DEFAULTS={welcome:{enabled:false,channelId:null,title:'Welcome to {server}!',message:'Hey {user}, welcome aboard! You are member #{member_count}.',color:'${purple}',footer:null,image:null},goodbye:{enabled:false,channelId:null,title:'Goodbye!',message:'**{username}** has left the server.',color:'#5865F2',footer:null,image:null},meme:{enabled:false,channelId:null,intervalMinutes:30,source:'both',recentIds:[]}};
function cloneDefaults(){return JSON.parse(JSON.stringify(DEFAULTS));}
function readAll(){try{return JSON.parse(fs.readFileSync(DATA_FILE,'utf8'));}catch(e){if(e.code!=='ENOENT')console.error('Could not read guild settings:',e);return {};}}
function writeAll(data){fs.mkdirSync(DATA_DIR,{recursive:true});const tmp=DATA_FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2)+'\n','utf8');fs.renameSync(tmp,DATA_FILE);}
function getGuildConfig(id){const all=readAll();if(!all[id]){all[id]=cloneDefaults();writeAll(all);}return {...cloneDefaults(),...all[id],welcome:{...DEFAULTS.welcome,...all[id].welcome},goodbye:{...DEFAULTS.goodbye,...all[id].goodbye},meme:{...DEFAULTS.meme,...all[id].meme}};}
function updateGuildConfig(id,section,values){const all=readAll(),current=all[id]||cloneDefaults();all[id]={...current,[section]:{...DEFAULTS[section],...current[section],...values}};writeAll(all);return all[id][section];}
module.exports={DEFAULTS,getGuildConfig,updateGuildConfig};
