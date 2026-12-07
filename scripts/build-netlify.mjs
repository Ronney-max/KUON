import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

import { createRedirects } from './netlify-routing.mjs';

const redirects = createRedirects(process.env.API_ORIGIN);
const result = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);
writeFileSync('dist/_redirects', redirects);
console.log('Netlify output is ready with the Railway API proxy and page routing.');
