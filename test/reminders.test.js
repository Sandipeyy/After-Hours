const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
test('due reminders send once, future ones stay',async()=>{
 process.env.DATA_DIR=fs.mkdtempSync(path.join(os.tmpdir(),'ah-'));
 const {getGuildConfig,updateGuildConfig}=require('../src/storage/config'),{check}=require('../src/services/reminderScheduler');
 updateGuildConfig('1','reminders',[{id:'a',userId:'2',creatorId:'2',channelId:'c',message:'hi',due:0},{id:'b',userId:'2',creatorId:'2',channelId:'c',message:'later',due:Date.now()+60000}]);
 const sent=[],guild={id:'1',channels:{fetch:async()=>({send:async m=>sent.push(m)})}};
 await check(guild);await check(guild);
 assert.equal(sent.length,1);assert.deepEqual(getGuildConfig('1').reminders.map(r=>r.id),['b']);
});
