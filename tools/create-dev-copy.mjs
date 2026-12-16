// Ceptyka development distribution: runnable EXE and isolated portable test data.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.join(root,'build','Ceptyka');
const out=path.resolve(root,'..','Ceptyka-dev');
assert.ok(fs.existsSync(path.join(source,'Ceptyka.exe')),'Run build:windows first.');
const verifyOnly=process.argv.includes('--verify');
if(fs.existsSync(out)&&!verifyOnly)throw Error('Ceptyka-dev already exists. Move it aside to preserve its test data before creating another copy.');
if(!verifyOnly){
fs.cpSync(source,out,{recursive:true});
const entry=path.join(out,'resources/app/desktop/main.cjs');
let main=fs.readFileSync(entry,'utf8');
assert.ok(main.includes("app.setName('Ceptyka');"),'Unrecognized desktop entry point.');
main=main.replace("app.setName('Ceptyka');",`// Dev copy: keep test settings, logins, cache and desktop state beside this EXE.\nprocess.env.CEPTYKA_DATA ||= path.resolve(__dirname,'../../..','dev-data');\napp.setName('Ceptyka Dev');`);
main=main.replaceAll("title:'Ceptyka'","title:'Ceptyka Dev'").replace("app.setAppUserModelId('Ceptyka.Desktop')","app.setAppUserModelId('Ceptyka.Dev')");
fs.writeFileSync(entry,main);
const pkgFile=path.join(out,'resources/app/package.json'),pkg=JSON.parse(fs.readFileSync(pkgFile,'utf8'));
pkg.name='ceptyka-dev';pkg.productName='Ceptyka Dev';pkg.ceptyka={...pkg.ceptyka,development:true};
fs.writeFileSync(pkgFile,JSON.stringify(pkg,null,2)+'\n');
fs.writeFileSync(path.join(out,'START-HERE.txt'),`Ceptyka Dev\r\n\r\nDouble-click Ceptyka.exe in this folder. Keep the entire folder together.\r\nNo Node.js, Rust or installer is needed to run this copy.\r\nThe current English-only Ceptyka design and Rust inventory engine are included.\r\n\r\nTest data is created in the dev-data folder beside Ceptyka.exe.\r\nThis copy does not adopt settings from the regular Ceptyka data directory.\r\nClose any other Ceptyka copy before testing: both use local port 48768.\r\n\r\nCeptyka is open source. See LICENSE and NOTICE for license and attribution details.\r\n`);
}
for(const rel of ['Ceptyka.exe','ffmpeg.dll','icudtl.dat','resources.pak','v8_context_snapshot.bin','resources/app/server.mjs','resources/app/desktop/main.cjs','resources/app/native/ceptyka-engine.exe','resources/app/web/ceptyka.css'])assert.ok(fs.existsSync(path.join(out,rel)),rel);
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
assert.equal(hash(path.join(out,'Ceptyka.exe')),hash(path.join(source,'Ceptyka.exe')));
assert.equal(fs.readFileSync(path.join(out,'Ceptyka.exe')).toString('ascii',0,2),'MZ');
if(!verifyOnly)assert.equal(fs.existsSync(path.join(out,'dev-data')),false,'No preloaded accounts or test games.');
console.log(JSON.stringify({exe:path.join(out,'Ceptyka.exe'),filesBesideExe:true,testData:path.join(out,'dev-data'),exeSha256:hash(path.join(out,'Ceptyka.exe'))},null,2));
