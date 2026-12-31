const {spawn}=require('node:child_process');
const ffmpegPath=require('ffmpeg-static');
const {
  AudioPlayerStatus,
  NoSubscriberBehavior,
  StreamType,
  createAudioPlayer,
  createAudioResource,
  entersState,
  joinVoiceChannel,
  VoiceConnectionStatus
}=require('@discordjs/voice');
const {getGuildConfig,updateGuildConfig}=require('../storage/config');

const SOURCES=[
  {name:'MUGEN Radio',url:process.env.LOFI_PRIMARY_URL||'https://mugenradio.com/hls/live.m3u8'},
  {name:"Mouv' LoFi",url:process.env.LOFI_BACKUP_URL||'https://stream.radiofrance.fr/mouv/mouv_lofi.m3u8'}
];
const sessions=new Map();
const RETRY_MS=5000;

function sourceName(index){return SOURCES[index]?.name||SOURCES[0].name;}
function stopProcess(session){
  if(session.ffmpeg&&!session.ffmpeg.killed)session.ffmpeg.kill('SIGKILL');
  session.ffmpeg=null;
}
function stopGuild(guildId){
  const session=sessions.get(guildId);
  if(!session)return false;
  session.stopped=true;
  clearTimeout(session.retryTimer);
  stopProcess(session);
  session.player.stop(true);
  session.connection.destroy();
  sessions.delete(guildId);
  return true;
}
function schedule(session,callback,delay=RETRY_MS){
  if(session.stopped||session.retryTimer)return;
  session.retryTimer=setTimeout(()=>{session.retryTimer=null;callback().catch(e=>console.error('Lofi retry failed:',e.message));},delay);
  session.retryTimer.unref?.();
}
async function playSource(session,index){
  if(session.stopped)return;
  stopProcess(session);
  session.sourceIndex=index;
  const source=SOURCES[index];
  console.log(`[Lofi] ${session.guildId}: connecting to ${source.name}`);
  const ffmpeg=spawn(ffmpegPath,[
    '-hide_banner','-loglevel','error',
    '-reconnect','1','-reconnect_streamed','1','-reconnect_delay_max','5',
    '-i',source.url,'-vn','-c:a','libopus','-b:a','96k','-ar','48000','-ac','2',
    '-f','ogg','pipe:1'
  ],{stdio:['ignore','pipe','pipe']});
  session.ffmpeg=ffmpeg;
  let stderr='';
  ffmpeg.stderr.on('data',chunk=>{stderr=(stderr+chunk.toString()).slice(-1500);});
  const resource=createAudioResource(ffmpeg.stdout,{inputType:StreamType.OggOpus,metadata:{source:source.name}});
  session.player.play(resource);
  ffmpeg.once('error',error=>{
    console.error(`[Lofi] ${source.name} process error:`,error.message);
    if(session.ffmpeg===ffmpeg)schedule(session,()=>playSource(session,(index+1)%SOURCES.length));
  });
  ffmpeg.once('close',code=>{
    if(session.stopped||session.ffmpeg!==ffmpeg)return;
    console.warn(`[Lofi] ${source.name} ended (${code}): ${stderr}`);
    schedule(session,()=>playSource(session,(index+1)%SOURCES.length));
  });
}
async function start(guild,channelId,preferredSource){
  stopGuild(guild.id);
  const channel=await guild.channels.fetch(channelId).catch(()=>null);
  if(!channel||!channel.isVoiceBased()||channel.guildId!==guild.id)throw Error('The configured voice channel could not be found.');
  const session={
    guildId:guild.id,guild,channelId,stopped:false,retryTimer:null,
    sourceIndex:Number.isInteger(preferredSource)?preferredSource:0,
    connection:null,player:createAudioPlayer({behaviors:{noSubscriber:NoSubscriberBehavior.Play}})
  };
  sessions.set(guild.id,session);
  session.connection=joinVoiceChannel({
    channelId:channel.id,guildId:guild.id,adapterCreator:guild.voiceAdapterCreator,
    selfDeaf:true
  });
  session.connection.subscribe(session.player);
  session.player.on('error',error=>{
    console.error('[Lofi] Audio player error:',error.message);
    schedule(session,()=>playSource(session,(session.sourceIndex+1)%SOURCES.length));
  });
  session.player.on(AudioPlayerStatus.Idle,()=>{
    if(!session.stopped&&session.ffmpeg&&session.ffmpeg.exitCode===null)
      schedule(session,()=>playSource(session,session.sourceIndex));
  });
  session.connection.on(VoiceConnectionStatus.Disconnected,async()=>{
    try{
      await Promise.race([
        entersState(session.connection,VoiceConnectionStatus.Signalling,7000),
        entersState(session.connection,VoiceConnectionStatus.Connecting,7000)
      ]);
    }catch{
      if(session.stopped)return;
      stopGuild(guild.id);
      scheduleReconnect(guild,channelId,session.sourceIndex);
    }
  });
  try{
    await entersState(session.connection,VoiceConnectionStatus.Ready,20000);
    await playSource(session,session.sourceIndex);
    return session;
  }catch(error){
    stopGuild(guild.id);
    throw error;
  }
}
function scheduleReconnect(guild,channelId,sourceIndex){
  const timer=setTimeout(async()=>{
    const cfg=getGuildConfig(guild.id).lofi;
    if(!cfg.enabled||cfg.channelId!==channelId)return;
    try{await start(guild,channelId,sourceIndex);}catch(e){
      console.error('[Lofi] Voice reconnect failed:',e.message);
      scheduleReconnect(guild,channelId,sourceIndex);
    }
  },RETRY_MS);
  timer.unref?.();
}
function getStatus(guildId){
  const session=sessions.get(guildId);
  if(!session)return null;
  return {channelId:session.channelId,sourceIndex:session.sourceIndex,sourceName:sourceName(session.sourceIndex)};
}
async function restore(client){
  for(const guild of client.guilds.cache.values()){
    const cfg=getGuildConfig(guild.id).lofi;
    if(!cfg.enabled||!cfg.channelId)continue;
    try{await start(guild,cfg.channelId,cfg.sourceIndex);}catch(e){
      console.error(`[Lofi] Could not restore in ${guild.name}:`,e.message);
      scheduleReconnect(guild,cfg.channelId,cfg.sourceIndex||0);
    }
  }
}
function getSources(){return SOURCES.map((source,index)=>({index,name:source.name}));}
module.exports={start,stopGuild,getStatus,restore,getSources};
