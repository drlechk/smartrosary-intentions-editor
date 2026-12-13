import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

// Keep the standalone page usable from file:// and from branch-based hosting.
const result = await build({
  entryPoints: ['src/main.ts'], bundle: true, write: false, format: 'iife',
  minify: true, target: 'es2022', legalComments: 'inline',
  banner: { js: '// Generated from src/main.ts. Run npm run compile after editing.' }
});
const output = 'design/site.js';
const source = result.outputFiles[0].text;
if (process.argv.includes('--check')) {
  if (await readFile(output,'utf8') !== source) throw new Error('Run npm run compile to refresh ' + output);
} else {
  await writeFile(output,source);
}

// Keep the checked-in, directly served font files and notices in sync with npm.
const assets = new Map([
  ['hyphen/LICENSE','hyphen-LICENSE.txt'],
  ['@fontsource/montserrat/LICENSE','Montserrat-LICENSE.txt'],
]);
for (const part of ['latin','latin-ext']) {
  const name = `montserrat-${part}-400-normal.woff2`;
  assets.set('@fontsource/montserrat/files/'+name,name);
}
for (const [file,name] of assets) {
  const content = await readFile('node_modules/'+file);
  if (process.argv.includes('--check')) {
    if (!content.equals(await readFile('design/'+name))) throw new Error('Refresh '+name+' with npm run compile');
  } else {
    await writeFile('design/'+name,content);
  }
}
