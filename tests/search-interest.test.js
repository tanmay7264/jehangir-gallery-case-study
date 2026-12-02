import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {usablePoints,summarizeSeries,plotSegments,exploreUrl,voices} from '../src/experience-data.js';
const point=(date,value,available=true,extra={})=>({time:date,values:[value],has_data:[available],partial:false,extends_beyond_range:false,...extra});
const fixture={geo:'IN',time:'2025-01-01 2025-01-31',keywords:['Jehangir Art Gallery'],points:[point('2024-12-29',100,true,{extends_beyond_range:true}),point('2025-01-05',0),point('2025-01-12',0,false),point('2025-01-19',30),point('2025-01-26',90,true,{partial:true})]};
assert.equal(usablePoints(fixture).length,3);
const stats=summarizeSeries(fixture);assert.equal(stats.missing,1);assert.equal(stats.available,2);assert.equal(stats.peak.values[0],30);
assert.deepEqual(plotSegments(usablePoints(fixture),0,i=>i,v=>v),[[[0,0]],[[2,30]]]);
const snapshot=JSON.parse(readFileSync(new URL('../public/data/search-interest.json',import.meta.url),'utf8'));
for(const s of snapshot.series){assert.ok(s.points.length>0);assert.equal(new Set(s.points.map(p=>p.time)).size,s.points.length);for(const p of s.points){assert.equal(p.has_data.length,s.keywords.length);assert.equal(p.values.length,s.keywords.length);assert.ok(p.values.every(v=>v>=0&&v<=100));}const url=new URL(exploreUrl(s));assert.equal(url.searchParams.get('date'),s.time);assert.equal(url.searchParams.get('q'),s.keywords.join(','));}
assert.equal(snapshot.series.find(s=>s.id==='maharashtra').warnings[0].code,'partial_search_volume');
assert.ok(voices.reddit.rows.find(r=>r.id==='reddit-street').limit.includes('outside'));
console.log('Passed: missing-volume gaps, measured zeros, excluded partial/boundary weeks, chart snapshots and reproducible query links.');
