const test=require('node:test'),assert=require('node:assert/strict');
const {localDate,isBirthday,isValidDate}=require('../src/utils/birthdays');
test('uses the server timezone',()=>{assert.deepEqual(localDate(new Date('2026-12-31T20:00:00Z'),'Asia/Kathmandu'),{year:2027,month:1,day:1,hour:1});});
test('handles leap day',()=>{const b={month:2,day:29};assert.ok(isBirthday(b,{year:2027,month:2,day:28}));assert.ok(!isBirthday(b,{year:2028,month:2,day:28}));assert.ok(isValidDate(2,29));assert.ok(!isValidDate(4,31));});
