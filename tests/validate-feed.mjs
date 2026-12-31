import {readFileSync} from 'node:fs';import {cleanProfileFeed,profiles} from '../js/profiles.mjs';
for(const p of Object.values(profiles)){const feed=cleanProfileFeed(JSON.parse(readFileSync(new URL('../'+p.feedPath,import.meta.url),'utf8')),p);console.log('Valid '+p.name+':',feed.jobs.length,'jobs')}
