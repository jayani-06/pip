// Builds the website version into site/: the stories and "share one device", with no server.
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname, out = `${root}site`;
rmSync(out, { recursive: true, force: true }); cpSync(`${root}public`, out, { recursive: true }); mkdirSync(`${out}/lib`);
for (const f of ['moves', 'engine', 'stories', 'papers', 'core', 'id', 'care', 'cues', 'hindi', 'loop', 'desk', 'nest', 'practice', 'clue', 'example']) cpSync(`${root}lib/${f}.js`, `${out}/lib/${f}.js`);
writeFileSync(`${out}/index.html`, readFileSync(`${out}/index.html`, 'utf8').replace('<link rel="icon"', '<meta name="mode" content="website">\n<link rel="icon"'));
// And live/, what Vercel serves: the same website, allowed to use api/ for two devices.
const live = `${root}live`;
rmSync(live, { recursive: true, force: true }); cpSync(out, live, { recursive: true });
writeFileSync(`${live}/index.html`, readFileSync(`${live}/index.html`, 'utf8').replace('content="website"', 'content="live"'));
