// Ceptyka modification: independent branding, English-only presentation and/or integration configuration; see NOTICE.
// Gera o .zip da Release: a pasta do programa inteira (Electron + resources/app), sem chaves, testes,
// ferramentas, README nem arquivos de desenvolvimento. Uso: node tools/package-release.mjs [pasta-de-saida]
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {buildPortablePackage} from '../resources/app/lib/portable-package.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const version = JSON.parse(fs.readFileSync(path.join(root, 'resources/app/package.json'), 'utf8')).version;
const installDir = path.join(root, 'build', 'Ceptyka');
if (!fs.existsSync(path.join(installDir, 'Ceptyka.exe'))) throw Error('Run npm run build:windows first. See docs/BUILD.md.');
const outDir = path.resolve(process.argv[2] || path.join(root, 'dist'));
fs.mkdirSync(outDir, {recursive: true});
const out = path.join(outDir, `Ceptyka-${version}-windows-x64.zip`);
await buildPortablePackage({installDir, out, keys: {}, version});
const hash=crypto.createHash('sha256').update(fs.readFileSync(out)).digest('hex');
fs.writeFileSync(out+'.sha256',hash+'  '+path.basename(out)+'\n');
console.log(out);
