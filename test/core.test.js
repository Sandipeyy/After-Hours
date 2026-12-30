const test=require('node:test');const assert=require('node:assert/strict');const {renderMessage,validColor}=require('../src/utils/messages');const {DEFAULTS}=require('../src/storage/config');
test('renders supported member placeholders',()=>{const m={id:'42',user:{id:'42',username:'Kai'},guild:{name:'After Hours',memberCount:8}};assert.equal(renderMessage('{user}|{username}|{server}|{member_count}',m),'<@42>|Kai|After Hours|8');});
test('falls back to safe embed color',()=>{assert.equal(validColor('#aabbcc'),'#aabbcc');assert.equal(validColor('purple'),'#5865F2');});
test('default settings are disabled and JSON-compatible',()=>{assert.equal(DEFAULTS.meme.enabled,false);assert.equal(JSON.parse(JSON.stringify(DEFAULTS)).welcome.enabled,false);});
