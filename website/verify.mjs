import {readdir,readFile,stat} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {projects} from './content.mjs';
const root=dirname(fileURLToPath(import.meta.url));
async function walk(dir){const ents=await readdir(dir,{withFileTypes:true});const nested=await Promise.all(ents.map(e=>e.isDirectory()?walk(resolve(dir,e.name)):[resolve(dir,e.name)]));return nested.flat();}
const html=(await walk(root)).filter(p=>p.endsWith('.html'));
let checked=0;
assert.equal(projects.filter(p=>p.type==='Hackathon').length,6);
assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
assert.equal(html.length,projects.length+9);
for(const path of html){const content=await readFile(path,'utf8');assert.equal([...content.matchAll(/<h1[ >]/g)].length,1,path);assert.ok(!/expected graduation|graduation date|expected (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i.test(content),path+' graduation date exposed');assert.ok(!/<(?:iframe|video|audio)\b/i.test(content),path+' embedded media');assert.ok(!content.includes('—'),path+' em dash');assert.ok(!/quant(?:itative)? finance/i.test(content),path+' positioning');assert.ok(content.includes('id="main"')&&content.includes('Skip to content'),path+' skip link');
for(const m of content.matchAll(/(?:href|src)="([^"]+)"/g)){const url=m[1];if(/^(https?:|mailto:)/i.test(url))continue;if(url.startsWith('#')){assert.ok(content.includes('id="'+url.slice(1)+'"'),path+' broken anchor '+url);checked++;continue}const target=resolve(dirname(path),url.split('#')[0]);const info=await stat(target);if(info.isDirectory())await stat(resolve(target,'index.html'));checked++;}
}
const research=await readFile(resolve(root,'research/index.html'),'utf8');assert.ok(research.includes('statistical reliability')&&research.includes('reproducible experiments'));const about=await readFile(resolve(root,'about/index.html'),'utf8');assert.ok(about.includes('Computer Science and Mathematics')&&about.includes('Award nominee'));console.log(`${html.length} pages, ${checked} local links/assets/anchors verified; 6 hackathons, required research and education data, no embeds or prohibited positioning.`);

const oss=await readFile(resolve(root,"open-source/index.html"),"utf8");assert.ok(projects.some(p=>p.url.includes("/pull/2363"))&&projects.some(p=>p.url.includes("/pull/2078")));assert.ok(oss.includes("StockMixer"));console.log("Both Qlib contributions verified in portfolio data.");

const sceneRoutes=['index.html','engineering/index.html','research/index.html','hackathons/index.html','open-source/index.html'];
for(const r of sceneRoutes){const content=await readFile(resolve(root,r),'utf8');assert.ok(content.includes('vendor/three.global.min.js')&&content.includes('cinema.js')&&content.includes('atlas-canvas')&&content.includes('data-pause'),r+' missing interactive scene or motion control');}
for(const path of await walk(root)){assert.ok(!/\.(?:pdf|tex|docx|zip)$/i.test(path),'Unexpected publication asset '+path);}
console.log('Five WebGL scene routes verified; no manuscript or document attachments.');
