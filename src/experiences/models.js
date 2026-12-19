export const bands=[['3-5','3–5'],['6-7','6–7'],['8-9','8–9']];
export const focuses=[['build','Build & investigate'],['communicate','Tell & connect'],['plan','Plan & lead']];
export const timing={25:[5,5,5,10],40:[8,10,10,12],60:[12,15,15,18]};
export function sessionAgenda(duration){return (timing[Number(duration)]||timing[40]).map((minutes,index)=>({label:['Discover','Create','Test together','Reflect'][index],minutes}));}
export function budgetTotal(counts,prices){return prices.reduce((total,price,index)=>total+Math.max(0,Math.min(10,Math.floor(Number(counts[index]))||0))*price,0);}
export function fitObjects(opening){return [{name:'Paper cup',width:7},{name:'Container',width:12}].map(item=>({...item,fits:Number(opening)>=item.width}));}
export function pathContext(params){const raw=params.get('path-grade');const grade=/^[0-2]$/.test(raw||'')?Number(raw):-1;const focus=focuses.find(([key])=>key===params.get('focus'));return Number.isInteger(grade)&&grade>=0&&grade<bands.length&&focus?{grade:bands[grade][0],band:bands[grade][1],focus:focus[1]}:null;}
export function selectedPriorities(value){return [...new Set(String(value||'').split(',').filter(s=>/^\d$/.test(s)).map(Number).filter(n=>n<5))];}
export function validateContact(values){const errors={};for(const [key,label] of [['name','name'],['role','role'],['school','school'],['city','city']])if(!String(values[key]||'').trim())errors[key]='Please add your '+label+'.';if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(values.email||'').trim()))errors.email='Add a valid work email.';if(!['3-5','6-7','8-9','all'].includes(values.grades))errors.grades='Choose a grade band.';return errors;}
export const projectNames=['The story map','The smart planter','The community lending shelf'];
