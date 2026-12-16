import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const cwd=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../resources/app');
// The inherited historical suites share several fixtures. Bound worker concurrency.
// Historical suites retain upstream multilingual assumptions and are available explicitly.
const files=process.argv.includes('--upstream')?['tests/*.test.mjs']:['ceptyka','english','artwork','core','update-1310','update-1316','update-312','update-318','update-319','update-320'].map(n=>'tests/'+n+'.test.mjs');
const result=spawnSync(process.execPath,['--env-file=tests/test.env','--test','--test-concurrency=4',...files],{cwd,stdio:'inherit'});
process.exit(result.status??1);
