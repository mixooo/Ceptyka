// Ceptyka modification: inspect a built ZIP and staged runtime without launching Steam.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const version=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version;
const zip=path.join(root,'dist',`Ceptyka-${version}-windows-x64.zip`),bytes=fs.readFileSync(zip);
let eocd=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(bytes.readUInt32LE(i)===0x06054b50){eocd=i;break;}
assert.ok(eocd>=0,'ZIP end record');
let offset=bytes.readUInt32LE(eocd+16);const count=bytes.readUInt16LE(eocd+10),names=[];
for(let i=0;i<count;i++){
 assert.equal(bytes.readUInt32LE(offset),0x02014b50);
 const length=bytes.readUInt16LE(offset+28),extra=bytes.readUInt16LE(offset+30),comment=bytes.readUInt16LE(offset+32);
 names.push(bytes.toString('utf8',offset+46,offset+46+length));offset+=46+length+extra+comment;
}
for(const name of ['Ceptyka.exe','NOTICE','LICENSE','START-HERE.txt','resources/app/server.mjs','resources/app/native/ceptyka-engine.exe'])assert.ok(names.includes('Ceptyka/'+name),name);
for(const name of ['ArchivoBlack-Regular.ttf','SpaceMono-Regular.ttf','archivo-black-OFL.txt','space-mono-OFL.txt'])assert.ok(names.includes('Ceptyka/resources/app/web/fonts/'+name),name);
assert.ok(names.every(n=>n.startsWith('Ceptyka/')&&!n.includes('../')));
assert.ok(!names.some(n=>/\/(tests|node_modules|\.cache)\/|chaves\.json$|locales\/(pt-BR|es|fr|de)\.json$/.test(n)));
assert.ok(names.filter(n=>/\/locales\/.*\.pak$/.test(n)).every(n=>/\/(en-US|en-GB)\.pak$/.test(n)));
assert.ok(names.some(n=>n.includes('/licenses/rust/serde-')));
assert.ok(!names.some(n=>/sample-|design-profile|cafe000000000000000000/.test(n)),'No preview games/artwork in package');
const stage=path.join(root,'build/Ceptyka');
assert.match(fs.readFileSync(path.join(stage,'resources/app/web/ceptyka.css'),'utf8'),/Ceptyka original visual system/);
const pkg=JSON.parse(fs.readFileSync(path.join(stage,'resources/app/package.json'),'utf8'));
assert.equal(pkg.name,'ceptyka');assert.equal(pkg.version,version);assert.equal(pkg.taigaServer,'');assert.equal(pkg.taigaUpdates,'');assert.equal(pkg.ceptyka.artworkServer,'https://taiga-launcher.taigadominio.workers.dev');
const require=createRequire(import.meta.url),locales=require(path.join(stage,'resources/app/locales/runtime.cjs'));
assert.deepEqual(locales.languages.map(l=>l.id),['en']);assert.equal(locales.create('pt-BR').language,'en');
const engine=spawnSync(path.join(stage,'resources/app/native/ceptyka-engine.exe'),['--version'],{encoding:'utf8',windowsHide:true});
assert.equal(engine.status,0);assert.match(engine.stdout,/ceptyka-engine 0\.1\.0 protocol=1/);
const hash=crypto.createHash('sha256').update(bytes).digest('hex');assert.equal(fs.readFileSync(zip+'.sha256','utf8').split(/\s+/)[0],hash);
console.log(JSON.stringify({zip:path.basename(zip),bytes:bytes.length,files:count,sha256:hash,language:'English only',native:engine.stdout.trim()},null,2));
