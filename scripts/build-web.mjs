import { mkdir, readFile, writeFile, cp, mkdtemp, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';

const pages = ["index.html"];
const temp = await mkdtemp('.web-build-');
const out = join(temp,'site');
try {
  await mkdir(out);

  const files = ["package.json", "package-lock.json", "LICENSE", "README-LICENSES.md", "design", "favicon.svg", "firmware-update.js", "index.html", "intentions-presets.js", "nvs.js", "ui.js", "vendor"];
  for (const name of files) {
    await cp(name, join(out,name), { recursive:true, filter: path => !path.split('/').some(s => s.startsWith('.')) });
  }
  for (const name of pages) {
    const file = join(out,name);
    const html = (await readFile(file,'utf8'))
      .trimEnd();
    if (!html.includes('design/site.js')) throw new Error('Missing entry in '+file);
    await writeFile(file,html);
  }
  await writeFile(join(out,'.nojekyll'), '');
  // Publish only after every asset has been generated successfully.
  await rm('dist',{recursive:true,force:true});
  await rename(out,'dist');
} finally {
  await rm(temp,{recursive:true,force:true});
}
