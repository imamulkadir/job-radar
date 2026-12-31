import {cleanFeed,cleanTracker} from './model.mjs';
export const profiles = Object.freeze({
  '1': Object.freeze({id:'1',kind:'remote',feedPath:'data/jobs.json',trackerKey:'job-radar-tracker-v1',name:'Profile 1',label:'Remote side jobs'}),
  '2': Object.freeze({id:'2',kind:'local-accounting',feedPath:'data/jobs-profile2.json',trackerKey:'job-radar-tracker-profile2-v1',name:'Profile 2',label:'Accounting jobs'})
});
export function getProfile(search=''){return profiles[new URLSearchParams(search).get('profile')==='2'?'2':'1']}
export function cleanProfileFeed(raw,profile){
 if(profile.id==='1' && raw?.feedKind && raw.feedKind!=='remote')throw Error('This feed belongs to Profile 2. Switch profiles before importing.');
 if(profile.id==='2' && raw?.feedKind!==profile.kind)throw Error('This is not a Profile 2 accounting feed.');
 const result=cleanFeed(raw);
 if(profile.id==='2'){
  for(const j of result.jobs){
   if(!j.location||!j.area||!j.employmentType||!j.commuteEvidence)throw Error('Accounting jobs need location, employment type and commute evidence: '+j.id);
   if(![3,5,8,10].includes(j.commuteBandKm)||![6,10,16,20].includes(j.roundTripBandKm)||j.roundTripBandKm!==2*j.commuteBandKm)throw Error('Invalid commute band: '+j.id);
   if(j.payMinUsd!==null||j.payMaxUsd!==null)throw Error('Accounting pay must use monthly BDT, not USD hourly: '+j.id);
   for(const k of ['salaryMinBdt','salaryMaxBdt'])if(j[k]!==null&&(!Number.isFinite(j[k])||j[k]<=0))throw Error('Invalid monthly salary: '+j.id);
   if(j.salaryMinBdt!==null&&j.salaryMaxBdt!==null&&j.salaryMinBdt>j.salaryMaxBdt)throw Error('Invalid salary range: '+j.id);
   if(j.deadlineAt!==''&&!/^\d{4}-\d{2}-\d{2}$/.test(j.deadlineAt||''))throw Error('Invalid application deadline: '+j.id);
  }
 }
 return result;
}
export function cleanProfileTracker(raw,profile){
 if((raw?.profile||'1')!==profile.id)throw Error('This tracker backup belongs to another profile.');
 return cleanTracker(raw);
}
export function trackerBackup(items,profile){return {version:1,profile:profile.id,items}}
export function commuteLabel(j){return 'Up to '+j.commuteBandKm+' km each way'}
