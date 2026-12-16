import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {defaultDataDir} from '../lib/launch-engine.mjs';
import {nativeInventory,nativeEnginePath} from '../lib/native-inventory.mjs';
import {scanGames} from '../lib/games.mjs';
import {buildPortablePackage} from '../lib/portable-package.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const fixture=t=>{const d=fs.mkdtempSync(path.join(os.tmpdir(),'ceptyka-test-'));t.after(()=>fs.rmSync(d,{recursive:true,force:true}));return d;};
const put=(d,p)=>{const f=path.join(d,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,'fixture');};

test('Ceptyka keeps other launcher data untouched and honors its own override',t=>{
 const d=fixture(t),saved={local:process.env.LOCALAPPDATA,data:process.env.CEPTYKA_DATA};
 t.after(()=>{for(const [key,v] of [['LOCALAPPDATA',saved.local],['CEPTYKA_DATA',saved.data]]){if(v===undefined)delete process.env[key];else process.env[key]=v;}});
 process.env.LOCALAPPDATA=d;delete process.env.CEPTYKA_DATA;
 put(d,'Taiga Launcher/games.json');put(d,'TaigaSteamPSP/games.json');
 assert.equal(defaultDataDir(),path.join(d,'Ceptyka'));
 assert.ok(fs.existsSync(path.join(d,'Taiga Launcher/games.json')));
 assert.ok(fs.existsSync(path.join(d,'TaigaSteamPSP/games.json')));
 process.env.CEPTYKA_DATA=path.join(d,'custom');assert.equal(defaultDataDir(),path.join(d,'custom'));
});

test('Ceptyka enables keyless artwork while keeping shared profiles and upstream updates disabled',()=>{
 const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
 const project=JSON.parse(fs.readFileSync(path.join(root,'../../package.json'),'utf8'));
 assert.equal(pkg.name,'ceptyka');assert.equal(pkg.version,project.version);assert.equal(pkg.taigaUpdates,'');assert.equal(pkg.taigaServer,'');assert.deepEqual(pkg.taigaUpdatesFallback,[]);assert.equal(pkg.ceptyka.artworkServer,'https://taiga-launcher.taigadominio.workers.dev');
 const en=JSON.parse(fs.readFileSync(path.join(root,'locales/en.json'),'utf8'));
 assert.match(en['about.detail'],/NOTICE/);
 assert.match(fs.readFileSync(path.join(root,'../../NOTICE'),'utf8'),/Copyright 2026 Taiga \(GabrielTaiga\)/);
});

test('Missing or disabled native engine falls back without an error',()=>{
 assert.equal(nativeInventory(root,/^cache$/,{enabled:true,engine:path.join(root,'missing-engine.exe')}),null);
 assert.equal(nativeInventory(root,/^cache$/,{enabled:false}),null);
});

test('Portable export excludes personal API keys even if a caller supplies them',async t=>{
 const d=fixture(t),install=path.join(d,'install');put(install,'resources/app/server.mjs');put(install,'resources/app/chaves.json');put(install,'Ceptyka.exe');
 const zip=path.join(d,'portable.zip'),r=await buildPortablePackage({installDir:install,out:zip,keys:{sgdbKey:'test-secret',igdbId:'test-id',igdbSecret:'test-client-secret'}});
 assert.deepEqual(r.keys,[]);assert.equal(fs.readFileSync(zip).includes(Buffer.from('chaves.json')),false);
});

test('Rust and JS scan paths share filtering, disc grouping and console entrypoints',{skip:!fs.existsSync(nativeEnginePath())},t=>{
 const d=fixture(t);for(const name of ['PC/My Game/game.exe','PC/My Game/unins000.exe','PC/My Game/cache/cache.exe','SNES/日本語.sfc','PS3/Example/PS3_GAME/USRDIR/EBOOT.BIN','Vita/Example/sce_sys/param.sfo','Vita/Example/eboot.bin','PS1/Adventure (Disc 1).chd','PS1/Adventure (Disc 2).chd','notes.txt','loose.bin','console.pkg'])put(d,name);
 const old=process.env.CEPTYKA_NATIVE_SCAN;t.after(()=>{if(old===undefined)delete process.env.CEPTYKA_NATIVE_SCAN;else process.env.CEPTYKA_NATIVE_SCAN=old;});
 process.env.CEPTYKA_NATIVE_SCAN='0';const oldErrors=[],legacy=scanGames(d,oldErrors).sort();
 process.env.CEPTYKA_NATIVE_SCAN='1';const newErrors=[],native=scanGames(d,newErrors).sort();
 assert.deepEqual(native,legacy);assert.equal(newErrors.length,oldErrors.length);
 const out=nativeInventory(d,/^cache$/,{enabled:true});assert.equal(out.protocol,1);assert.ok(out.candidates.some(c=>c.path.includes('日本語')));
});
