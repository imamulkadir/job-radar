import {readFileSync} from 'node:fs';import {cleanFeed} from '../js/model.mjs';
const feed=cleanFeed(JSON.parse(readFileSync(new URL('../data/jobs.json',import.meta.url),'utf8')));
console.log('Valid feed:',feed.jobs.length,'jobs');
