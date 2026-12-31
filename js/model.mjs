export const stages = ['new','saved','applied','interview','offered','rejected','dismissed'];
export const labels = {new:'New',saved:'Saved',applied:'Applied',interview:'Interview',offered:'Offered',rejected:'Rejected',dismissed:'Dismissed'};
export function safeUrl(input){try{const u=new URL(input);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
export function cleanFeed(raw){
 if(!raw || raw.schemaVersion!==1 || !Array.isArray(raw.jobs))throw Error('Invalid job feed (expected schemaVersion 1 and jobs array).');
 const ids=new Set(), urls=new Set();const jobs=[];
 for(const j of raw.jobs){
  if(!j||typeof j!=='object'||!j.id||!j.title||!safeUrl(j.url))throw Error('Invalid job: id, title and HTTPS URL required.');
  if(typeof j.id!=='string'||!/^[a-zA-Z0-9_-]{1,120}$/.test(j.id))throw Error('Invalid job ID.');
  const u=new URL(j.url);u.hash='';for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_'))u.searchParams.delete(k);
  const key=u.href;if(ids.has(j.id)||urls.has(key))throw Error('Duplicate job ID or URL: '+j.id);ids.add(j.id);urls.add(key);
  if(!['verified','needs_confirmation'].includes(j.eligibility)||!['open','unknown','closed'].includes(j.availability))throw Error('Invalid eligibility/availability: '+j.id);
  if(j.eligibility==='verified'&&(!j.eligibilityEvidence||!j.scheduleEvidence||j.availability!=='open'))throw Error('Verified jobs need evidence and confirmed open status.');
  const num=(v)=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
  const text=(v)=>typeof v==='string'?v.slice(0,5000):'';
  jobs.push({...j,id:j.id,title:text(j.title),url:safeUrl(j.url),company:text(j.company)||'Undisclosed employer',source:text(j.source)||'Other',category:text(j.category)||'Other',summary:text(j.summary),eligibilityEvidence:text(j.eligibilityEvidence),scheduleEvidence:text(j.scheduleEvidence),matchReason:text(j.matchReason),pitch:text(j.pitch),effort:text(j.effort),postedAt:text(j.postedAt),verifiedAt:text(j.verifiedAt),payMinUsd:num(j.payMinUsd),payMaxUsd:num(j.payMaxUsd),hoursMax:num(j.hoursMax),hoursMin:num(j.hoursMin),score:Math.min(100,num(j.score)??0)});
 }
 return {schemaVersion:1,updatedAt:typeof raw.updatedAt==='string'?raw.updatedAt:'',jobs};
}
export function payLabel(j){if(typeof j.payDisplay==='string'&&j.payDisplay.trim())return j.payDisplay.slice(0,100);if(j.payMinUsd==null&&j.payMaxUsd==null)return 'Pay not disclosed';if(j.payMinUsd==null)return 'Up to $'+j.payMaxUsd+'/hr';if(j.payMaxUsd==null)return '$'+j.payMinUsd+'+/hr';return '$'+j.payMinUsd+(j.payMaxUsd!==j.payMinUsd?'–'+j.payMaxUsd:'')+'/hr'}
export function hoursLabel(j){if(typeof j.hoursDisplay==='string'&&j.hoursDisplay.trim())return j.hoursDisplay.slice(0,100);if(j.hoursMin==null&&j.hoursMax==null)return 'Hours unconfirmed';if(j.hoursMin==null)return 'Up to '+j.hoursMax+' h/week';if(j.hoursMax==null)return j.hoursMin+'+ h/week';return j.hoursMin+(j.hoursMax!==j.hoursMin?'–'+j.hoursMax:'')+' h/week'}
export function cleanTracker(raw){
 if(!raw||raw.version!==1||!raw.items||typeof raw.items!=='object'||Array.isArray(raw.items))throw Error('Invalid tracker backup.');
 const items=Object.create(null);
 for(const [id,v] of Object.entries(raw.items)){if(!/^[a-zA-Z0-9_-]{1,120}$/.test(id)||!v||!stages.includes(v.stage))continue;items[id]={stage:v.stage,note:typeof v.note==='string'?v.note.slice(0,10000):'',updatedAt:typeof v.updatedAt==='string'?v.updatedAt:''}}
 return items;
}
export function filterJobs(jobs,tracker,f){
 const q=(f.search||'').trim().toLowerCase();
 const result=jobs.filter(j=>{
  const stage=tracker[j.id]?.stage||'new';
  if(f.tab==='all'&&stage==='dismissed')return false;
  if(f.tab!=='all'&&stage!==f.tab)return false;
  if(!f.closed&&j.availability==='closed'&&f.tab==='all')return false;
  if(q&&![j.title,j.company,j.source,j.category,j.summary,j.matchReason,j.eligibilityEvidence,j.location,j.area].join(' ').toLowerCase().includes(q))return false;
  if(f.category&&j.category!==f.category||f.source&&j.source!==f.source||f.eligibility&&j.eligibility!==f.eligibility)return false;
  if(f.area&&j.area!==f.area)return false;
  const minPay=f.local?j.salaryMinBdt:j.payMinUsd;
  const maxCommitment=f.local?j.commuteBandKm:j.hoursMax;
  if(f.pay&&(minPay==null||minPay<Number(f.pay)))return false;
  if(f.hours&&(maxCommitment==null||maxCommitment>Number(f.hours)))return false;
  return true;
 });
 return result.sort((a,b)=>f.sort==='distance'?(a.commuteBandKm??Infinity)-(b.commuteBandKm??Infinity)||b.score-a.score:f.sort==='deadline'?(Date.parse(a.deadlineAt)||Infinity)-(Date.parse(b.deadlineAt)||Infinity)||b.score-a.score:f.sort==='pay'?((f.local?b.salaryMinBdt:b.payMinUsd)??-1)-((f.local?a.salaryMinBdt:a.payMinUsd)??-1)||b.score-a.score:f.sort==='newest'?(Date.parse(b.postedAt)||0)-(Date.parse(a.postedAt)||0)||b.score-a.score:b.score-a.score||a.title.localeCompare(b.title));
}
