// Ceptyka modification: include license texts for all resolved Cargo dependencies.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const result=spawnSync('cargo',['metadata','--locked','--format-version','1','--manifest-path','native/Cargo.toml'],{cwd:root,encoding:'utf8',windowsHide:true,maxBuffer:8*1024*1024});
if(result.status!==0)throw Error(result.stderr||'Cargo metadata failed.');
const packages=JSON.parse(result.stdout).packages.filter(p=>p.name!=='ceptyka-engine');
const licenseRoot=path.join(root,'resources/app/licenses/rust');fs.mkdirSync(licenseRoot,{recursive:true});
const rows=[];
for(const pkg of packages){
 const source=path.dirname(pkg.manifest_path),dest=path.join(licenseRoot,pkg.name+'-'+pkg.version);fs.mkdirSync(dest,{recursive:true});
 let count=0;for(const file of fs.readdirSync(source))if(/^(LICENSE|COPYING|COPYRIGHT|NOTICE)/i.test(file)&&fs.statSync(path.join(source,file)).isFile()){fs.copyFileSync(path.join(source,file),path.join(dest,file));count++;}
 if(!count)throw Error('No license text found for '+pkg.name);
 rows.push('| '+pkg.name+' | '+pkg.version+' | '+(pkg.license||'See bundled text')+' |');
}
fs.writeFileSync(path.join(licenseRoot,'README.md'),'# Rust dependency licenses\n\nThese texts accompany the compiled Ceptyka inventory engine.\n\n| Package | Version | Declared license |\n|---|---|---|\n'+rows.join('\n')+'\n');
console.log('Collected license texts for '+packages.length+' Cargo packages.');
