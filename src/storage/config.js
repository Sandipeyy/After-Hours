const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const LEGACY_DATA_DIR=path.join(process.cwd(),'.data');
const DATA_DIR=path.resolve(process.env.DATA_DIR||process.env.RAILWAY_VOLUME_MOUNT_PATH||LEGACY_DATA_DIR);
const DATA_FILE=path.join(DATA_DIR,'guild-config.json'),LEGACY_DATA_FILE=path.join(LEGACY_DATA_DIR,'guild-config.json'),PURPLE='#1B1230';
const DEFAULTS={
 welcome:{enabled:false,channelId:null,title:'Welcome to {server}!',message:"You've found your place in the after-hours, {user}. Welcome to {server}! You're member #{member_count}. Settle in, meet the community, and make yourself at home.",color:PURPLE,footer:'Good to have you here • After-Hours',image:null},
 goodbye:{enabled:false,channelId:null,title:'Until next time, {username}.',message:"The night won't be quite the same without you, {username}. Thanks for being part of {server}. Wherever you go next, take care — you're always welcome back.",color:PURPLE,footer:'The door is always open • After-Hours',image:null},
 meme:{enabled:false,channelId:null,intervalMinutes:30,source:'both',recentIds:[]},
 lofi:{enabled:false,channelId:null,sourceIndex:0},
 autorole:{roleId:null,enabled:false},modlog:{channelId:null},msglog:{channelId:null},locks:{channels:{}},lantern:{channelId:null,optOut:[],sent:{}},reminders:[],birthdays:{channelId:null,timeZone:'Asia/Kathmandu',members:{},lastAnnounced:null},reactionRoles:[],warnings:[],roastHistory:{}
};
function cloneDefaults(){return JSON.parse(JSON.stringify(DEFAULTS));}
function readAll(){
 try{return JSON.parse(fs.readFileSync(DATA_FILE,'utf8'));}
 catch(e){if(e.code!=='ENOENT'){throw Error('Could not read '+DATA_FILE+'. Fix or restore it; it has not been changed. '+e.message);}}
 if(DATA_FILE!==LEGACY_DATA_FILE){
  try{const legacy=JSON.parse(fs.readFileSync(LEGACY_DATA_FILE,'utf8'));fs.mkdirSync(DATA_DIR,{recursive:true});fs.writeFileSync(DATA_FILE,JSON.stringify(legacy,null,2)+'\n','utf8');console.log('Migrated existing guild settings to persistent storage.');return legacy;}
  catch(e){if(e.code!=='ENOENT')throw Error('Could not migrate previous guild settings: '+e.message);}
 }
 return {};
}
function writeAll(data){fs.mkdirSync(DATA_DIR,{recursive:true});const tmp=DATA_FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(data,null,2)+'\n','utf8');fs.renameSync(tmp,DATA_FILE);}
function getGuildConfig(id){
 const all=readAll();if(!all[id]){all[id]=cloneDefaults();writeAll(all);}const s=all[id];
 return {...cloneDefaults(),...s,welcome:{...DEFAULTS.welcome,...s.welcome,color:PURPLE},goodbye:{...DEFAULTS.goodbye,...s.goodbye,color:PURPLE},meme:{...DEFAULTS.meme,...s.meme},lofi:{...DEFAULTS.lofi,...s.lofi},autorole:{...DEFAULTS.autorole,...s.autorole},modlog:{...DEFAULTS.modlog,...s.modlog},reminders:Array.isArray(s.reminders)?s.reminders:[],birthdays:{...cloneDefaults().birthdays,...s.birthdays},reactionRoles:Array.isArray(s.reactionRoles)?s.reactionRoles:[],warnings:Array.isArray(s.warnings)?s.warnings:[],roastHistory:s.roastHistory&&typeof s.roastHistory==='object'?s.roastHistory:{}};
}
function updateGuildConfig(id,section,values){
 if(!Object.hasOwn(DEFAULTS,section))throw Error('Unknown settings section: '+section);
 const all=readAll(),current=all[id]||cloneDefaults(),safe=(section==='welcome'||section==='goodbye')?{...values,color:PURPLE}:values;
 all[id]={...cloneDefaults(),...current,[section]:Array.isArray(DEFAULTS[section])?values:{...DEFAULTS[section],...current[section],...safe}};
 writeAll(all);return all[id][section];
}
function addWarning(guildId,userId,moderatorId,reason){const c=getGuildConfig(guildId),warning={id:crypto.randomUUID(),userId,moderatorId,reason,createdAt:new Date().toISOString()};updateGuildConfig(guildId,'warnings',[...c.warnings,warning]);return warning;}
module.exports={DEFAULTS,getGuildConfig,updateGuildConfig,addWarning};
