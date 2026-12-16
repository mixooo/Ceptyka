// Ceptyka modification: optional Rust traversal; identity/filtering remain shared.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function nativeEnginePath(){return path.join(root,'native',process.platform==='win32'?'ceptyka-engine.exe':'ceptyka-engine');}
export function nativeInventory(folder,skip,{enabled=process.env.CEPTYKA_NATIVE_SCAN!=='0',engine=nativeEnginePath()}={}){
 if(!enabled||!fs.existsSync(engine))return null;
 const absolute=path.resolve(folder);
 const result=spawnSync(engine,['scan',absolute,'--skip',skip.source],{encoding:'utf8',windowsHide:true,timeout:60000,maxBuffer:16*1024*1024});
 if(result.error||result.status!==0)return null;
 try{
  const data=JSON.parse(result.stdout);
  if(data.protocol!==1||!Array.isArray(data.candidates)||data.candidates.length>30000||!Array.isArray(data.errors)||data.errors.length>100)return null;
  const inside=f=>{if(typeof f!=='string')return false;const rel=path.relative(absolute,f);return !path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep);};
  if(data.candidates.some(c=>!inside(c.path)||!Number.isInteger(c.depth)||c.depth<0||c.depth>12||typeof c.direct!=='boolean'))return null;
  return data;
 }catch{return null;}
}

