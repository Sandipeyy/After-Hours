const questions={mammal:'Is it a mammal?',pet:'Do people keep it as a pet?',water:'Does it spend much of its life in water?',fly:'Can it fly?',big:'Is it bigger than a person?',night:'Is it mostly active at night?',stripes:'Does it have stripes or spots?',farm:'Is it common on farms?'};
const animals={cat:'mammal pet night',dog:'mammal pet',cow:'mammal big farm stripes',horse:'mammal big farm',tiger:'mammal big night stripes',elephant:'mammal big',bat:'mammal fly night',dolphin:'mammal water big',owl:'fly night stripes',eagle:'fly',chicken:'farm',parrot:'pet fly',penguin:'water',shark:'water big',goldfish:'pet water',frog:'water night stripes',snake:'stripes',bee:'fly stripes',duck:'water fly farm',giraffe:'mammal big stripes'};
// answers is a string of y/n. Returns the next question or the final guesses.
function step(answers){
 let left=Object.keys(animals);const unused=Object.keys(questions);
 for(let n=0;;n++){
  const has=(a,q)=>animals[a].split(' ').includes(q);
  const scored=unused.map(q=>[q,Math.abs(left.filter(a=>has(a,q)).length*2-left.length)]).filter(x=>x[1]<left.length).sort((a,b)=>a[1]-b[1]);
  if(left.length<2||!scored.length)return {guesses:left};
  const q=scored[0][0];
  if(n===answers.length)return {question:questions[q],key:q};
  left=left.filter(a=>has(a,q)===(answers[n]==='y'));unused.splice(unused.indexOf(q),1);
 }
}
module.exports={step,animals};
