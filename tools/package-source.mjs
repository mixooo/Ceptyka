// Ceptyka modification: export source without dependencies, build products or personal data.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {writeZip} from '../resources/app/lib/portable-package.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const version=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version;
const result=spawnSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024,windowsHide:true});
if(result.status!==0)throw Error(result.stderr||'Unable to enumerate source files.');
const files=[...new Set(result.stdout.split('\0').filter(Boolean))].filter(rel=>fs.existsSync(path.join(root,rel))&&fs.statSync(path.join(root,rel)).isFile());
if(files.some(rel=>/^(node_modules|build|dist|\.cache)\/|native\/target\/|chaves\.json$/.test(rel)))throw Error('Unexpected generated/personal file in source inventory.');
const zip=path.join(root,'dist',`Ceptyka-${version}-source.zip`);
await writeZip(zip,files.sort().map(rel=>({name:'Ceptyka-source/'+rel,file:path.join(root,rel)})));
const hash=crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex');fs.writeFileSync(zip+'.sha256',hash+'  '+path.basename(zip)+'\n');
console.log(JSON.stringify({source:path.basename(zip),files:files.length,bytes:fs.statSync(zip).size,sha256:hash},null,2));
