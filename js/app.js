import {stages,labels,safeUrl,filterJobs,payLabel,hoursLabel} from './model.mjs';
import {getProfile,cleanProfileFeed,cleanProfileTracker,trackerBackup,commuteLabel} from './profiles.mjs';
const $=id=>document.getElementById(id);
const profile=getProfile(location.search), local=profile.id==='2', KEY=profile.trackerKey;
$('profile-'+profile.id).setAttribute('aria-current','page');
if(local){
 document.title='Job Radar — Accounting jobs';
 $('profile-eyebrow').textContent='ACCOUNTING & FINANCE · DHAKA';
 $('profile-heading').textContent='Find your next accounting job.';
 $('profile-description').textContent='Local accounting roles, prioritizing your preferred neighborhoods and capped at 10 km by road each way.';
 $('verified-caption').textContent='Open listing & commute confirmed';
 $('pay-title').textContent='Monthly salary (BDT)';
 $('hours-title').textContent='Maximum one-way commute';
 $('area-filter').hidden=false;
 $('pay').replaceChildren(...[['Any salary',''],['৳20,000+','20000'],['৳25,000+','25000'],['৳30,000+','30000'],['৳40,000+','40000']].map(([s,v])=>new Option(s,v)));
 $('hours').replaceChildren(...[['Any verified distance',''],['Up to 3 km','3'],['Up to 5 km','5'],['Up to 8 km','8'],['Up to 10 km','10']].map(([s,v])=>new Option(s,v)));
 $('sort').replaceChildren(...[['Best match','fit'],['Nearest first','distance'],['Deadline soonest','deadline'],['Recently posted','newest'],['Highest minimum salary','pay']].map(([s,v])=>new Option(s,v)));
} else document.title='Job Radar — Remote side jobs';
let feed={schemaVersion:1,updatedAt:'',jobs:[]},tracker=Object.create(null),tab='all',timer, detailId=null;
function notice(message){$('notice').textContent=message;$('notice').hidden=!message}
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3500)}
function readLocal(key){try{return localStorage.getItem(key)}catch{return null}}
function writeLocal(key,val){try{localStorage.setItem(key,val);return true}catch{toast('Browser storage unavailable. Export before closing.');return false}}
try{const raw=readLocal(KEY);if(raw)tracker=cleanProfileTracker(JSON.parse(raw),profile)}catch{notice('Saved tracker could not be read. Import a backup if available.')}
function node(tag,text='',cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function setStage(id,stage){tracker[id]={...tracker[id],stage,updatedAt:new Date().toISOString()};writeLocal(KEY,JSON.stringify(trackerBackup(tracker,profile)));render();toast('Status: '+labels[stage])}
function date(s){const d=new Date(s);return s&&Number.isFinite(+d)?d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Dhaka'}):'Unknown'}
function button(text,action,cls=''){const b=node('button',text,cls);b.type='button';b.addEventListener('click',action);return b}
function link(j){const a=node('a','Open application','apply');a.href=safeUrl(j.url);a.target='_blank';a.rel='noopener noreferrer';return a}
function makeOptions(id,items,label){const el=$(id),old=el.value;el.replaceChildren(new Option(label,''));for(const item of items)el.add(new Option(item,item));if(items.includes(old))el.value=old}
function filters(){return {tab,local,closed:$('closed').checked,...Object.fromEntries(['search','category','source','eligibility','pay','hours','sort','area'].map(k=>[k,$(k).value]))}}
function render(){
 const active=feed.jobs.filter(j=>j.availability!=='closed');
 $('total').textContent=active.length;$('verified').textContent=active.filter(j=>j.eligibility==='verified').length;
 $('saved').textContent=Object.values(tracker).filter(x=>x.stage==='saved').length;
 $('applied').textContent=Object.values(tracker).filter(x=>['applied','interview','offered','rejected'].includes(x.stage)).length;
 const list=filterJobs(feed.jobs,tracker,filters());$('result-count').textContent='('+list.length+')';$('jobs').replaceChildren();
 if(!list.length){$('jobs').append(node('div',feed.jobs.length?'No matching jobs. Try changing your filters.':local?'No qualifying accounting jobs in this feed yet. Refresh to check the latest scan.':'No job data loaded. Refresh or import a valid feed.','empty'));return;}
 for(const j of list){
 const card=node('article','','job');const content=node('div');content.append(node('h3',j.title));const meta=node('div','','meta');meta.append(node('span',j.company),node('span','· '+j.source),node('span','· '+j.category));content.append(meta);if(local)content.append(node('div',j.area+' · '+j.location,'location'));
 const tags=node('div','','tags');tags.append(node('span',j.eligibility==='verified'?'Verified fit':'Needs confirmation','tag '+(j.eligibility==='verified'?'good':'warn')),node('span',j.availability==='open'?'Open':j.availability==='closed'?'Closed':'Availability unknown','tag'),node('span',local?j.employmentType:hoursLabel(j),'tag'));if(local){tags.append(node('span',commuteLabel(j),'tag good'));if(j.deadlineAt)tags.append(node('span','Apply by '+date(j.deadlineAt),'tag'));}content.append(tags,node('p',j.summary||'Open the original listing to read the requirements.'));
 const side=node('div','','job-side');const score=node('div',String(j.score)+'%','score');score.append(node('small','Estimated fit'));side.append(score,node('div',payLabel(j),'pay'));
 const actions=node('div','','job-actions');if(j.availability!=='closed')actions.append(link(j));actions.append(button('Details',()=>showDetail(j.id)),button(tracker[j.id]?.stage==='saved'?'Unsave':'Save',()=>setStage(j.id,tracker[j.id]?.stage==='saved'?'new':'saved')));
 const select=document.createElement('select');select.setAttribute('aria-label','Application status for '+j.title);for(const s of stages)select.add(new Option(labels[s],s));select.value=tracker[j.id]?.stage||'new';select.addEventListener('change',()=>setStage(j.id,select.value));actions.append(select);card.append(content,side,actions);$('jobs').append(card);
 }
}
function section(parent,title,value){const box=node('section','','detail-section');box.append(node('h3',title),node('p',value||'Not provided'));parent.append(box)}
function showDetail(id){const j=feed.jobs.find(x=>x.id===id);if(!j)return;detailId=id;$('detail-title').textContent=j.title;const d=$('detail-content');d.replaceChildren();section(d,'Employer / source',j.company+' · '+j.source);section(d,'Location eligibility',j.eligibilityEvidence);if(local){section(d,'Office location',j.location);section(d,'Commute (road distance band)',commuteLabel(j)+' · Up to '+j.roundTripBandKm+' km round trip\n'+j.commuteEvidence);section(d,'Application deadline',date(j.deadlineAt));}section(d,local?'Employment & schedule':'Hours & timezone',j.scheduleEvidence);section(d,'Match rationale (estimated)',j.matchReason);section(d,'Posting date / evidence check',date(j.postedAt)+' / '+date(j.verifiedAt));section(d,'Application effort',j.effort);section(d,'Suggested pitch — review before sending',j.pitch);
 const n=node('section','','detail-section');const label=node('label','Private notes');label.htmlFor='notes';const area=document.createElement('textarea');area.id='notes';area.value=tracker[id]?.note||'';n.append(label,area,button('Save note',()=>{tracker[id]={stage:tracker[id]?.stage||'new',note:area.value,updatedAt:new Date().toISOString()};writeLocal(KEY,JSON.stringify(trackerBackup(tracker,profile)));toast('Note saved')}));d.append(n);
 const bottom=node('div','','detail-footer');if(j.availability!=='closed')bottom.append(link(j));if(local&&j.location){const map=node('a','Office on map','button');map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(j.location);map.target='_blank';map.rel='noopener noreferrer';bottom.append(map);}if(j.pitch)bottom.append(button('Copy pitch',async()=>{try{await navigator.clipboard.writeText(j.pitch);toast('Pitch copied')}catch{toast('Clipboard unavailable. Select and copy the pitch manually.')}}));d.append(bottom);$('detail').showModal();
}
function acceptFeed(raw,imported=false){feed=cleanProfileFeed(raw,profile);makeOptions('category',[...new Set(feed.jobs.map(j=>j.category))].sort(),'All categories');makeOptions('source',[...new Set(feed.jobs.map(j=>j.source))].sort(),'All sources');if(local)makeOptions('area',[...new Set(feed.jobs.map(j=>j.area))].sort(),'All areas');$('feed-state').textContent=imported?'Imported feed':'Job feed loaded';$('feed-dot').classList.add('ok');$('feed-date').textContent='Data updated: '+date(feed.updatedAt);notice(feed.jobs.some(j=>j.eligibility==='needs_confirmation')?'Some leads need confirmation. Open Details to check the evidence before applying.':'');render()}
async function load(){const b=$('refresh');b.disabled=true;$('feed-state').textContent='Refreshing…';try{const res=await fetch(profile.feedPath,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);acceptFeed(await res.json())}catch(e){$('feed-state').textContent='Feed unavailable';$('feed-dot').classList.remove('ok');notice('Could not load the published feed. '+(location.protocol==='file:'?'Open via a local web server or use Load job feed below.':'Try Refresh jobs or import a feed.')+' Existing tracker is retained.');render()}finally{b.disabled=false}}
$('refresh').addEventListener('click',load);
for(const id of ['search','category','source','eligibility','pay','hours','sort','closed','area'])$(id).addEventListener(id==='search'?'input':'change',render);
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(!b)return;tab=b.dataset.tab;for(const t of $('tabs').querySelectorAll('button'))t.setAttribute('aria-pressed',String(t===b));render()});
$('reset').addEventListener('click',()=>{for(const id of ['search','category','source','eligibility','pay','hours','area'])$(id).value='';$('sort').value='fit';$('closed').checked=false;$('tabs').querySelector('[data-tab=all]').click()});
$('close-detail').addEventListener('click',()=>$('detail').close());
$('detail').addEventListener('close',()=>{detailId=null});
$('export').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(trackerBackup(tracker,profile),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=local?'job-radar-tracker-profile2.json':'job-radar-tracker.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$('import').addEventListener('change',async e=>{try{if(!e.target.files[0])return;const incoming=cleanProfileTracker(JSON.parse(await e.target.files[0].text()),profile);for(const [id,v] of Object.entries(incoming)){if(!tracker[id]||String(v.updatedAt)>=String(tracker[id].updatedAt||''))tracker[id]=v}writeLocal(KEY,JSON.stringify(trackerBackup(tracker,profile)));render();toast('Tracker merged')}catch(e){toast(e.message)}finally{$('import').value=''}});
$('import-feed').addEventListener('change',async e=>{try{if(e.target.files[0])acceptFeed(JSON.parse(await e.target.files[0].text()),true)}catch(e){toast(e.message)}finally{$('import-feed').value=''}});
const theme=readLocal('job-radar-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');document.documentElement.dataset.theme=theme;
$('theme').addEventListener('click',()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;writeLocal('job-radar-theme',t)});
load();
