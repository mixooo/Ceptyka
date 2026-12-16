import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const installer=path.join(root,'node_modules/electron/install.js');
if(!fs.existsSync(installer))throw Error('Run npm ci first.');
const p=spawnSync(process.execPath,[installer],{cwd:root,stdio:'inherit',env:{...process.env,electron_config_cache:process.env.electron_config_cache||path.join(root,'.cache/electron')},windowsHide:true});
if(p.error)throw p.error;process.exitCode=p.status??1;
