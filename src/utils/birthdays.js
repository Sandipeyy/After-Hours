function localDate(now,timeZone){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'}).formatToParts(now).map(x=>[x.type,Number(x.value)]));
 return {year:p.year,month:p.month,day:p.day,hour:p.hour};
}
// 29 February is celebrated on the 28th in non-leap years.
function isBirthday(b,today){
 if(b.month===today.month&&b.day===today.day)return true;
 const leap=new Date(Date.UTC(today.year,1,29)).getUTCMonth()===1;
 return !leap&&b.month===2&&b.day===29&&today.month===2&&today.day===28;
}
function isValidDate(month,day){return new Date(Date.UTC(2000,month-1,day)).getUTCMonth()===month-1;}
module.exports={localDate,isBirthday,isValidDate};
