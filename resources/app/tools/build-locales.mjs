// Ceptyka modification: compile only English UI strings and an internal source-message lookup.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../locales');
const english=JSON.parse(fs.readFileSync(path.join(root,'en.json'),'utf8'));
const messages=Object.fromEntries(Object.entries(english).map(([key,text])=>[key,{en:text}]));
const sources={};
for(const row of JSON.parse(fs.readFileSync(path.join(root,'source-messages.json'),'utf8'))){
 if(typeof row.source!=='string'||typeof row.text!=='string')throw Error('Invalid source-message mapping.');
 const key=row.key||'srv.'+createHash('sha1').update(row.source).digest('hex').slice(0,12);
 messages[key]??={en:row.text};sources[row.source]=key;
}
fs.writeFileSync(path.join(root,'catalog.cjs'),`/* Ceptyka: English-only UI. Internal source strings are lookup keys, never selectable locales. */\n(function(root){const messages=${JSON.stringify(messages)},sources=${JSON.stringify(sources)};if(typeof document==='undefined'){Object.defineProperty(messages,'__sources',{value:sources});module.exports=messages;}else{root.TaigaMessages=messages;root.TaigaMessageSources=sources;}})(globalThis);\n`);
console.log('English-only catalog: '+Object.keys(english).length+' UI strings.');
