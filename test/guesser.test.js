const test=require('node:test'),assert=require('node:assert/strict');const {step,animals}=require('../src/utils/guesser');
test('every animal can be guessed',()=>{for(const [name,tags] of Object.entries(animals)){let a='',s=step(a);while(s.question){a+=tags.split(' ').includes(s.key)?'y':'n';s=step(a);}assert.ok(s.guesses.includes(name),name);}});
