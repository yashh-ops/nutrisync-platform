// Checks the pictures you added by hand in public/images/.   npm run images:check
// Compares the files with public/images/FILENAMES.csv and tells you what is done, what is missing and which file
// names do not match (with a suggestion). Changes nothing.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../public/images/', import.meta.url));
const csvPath = path.join(dir, 'FILENAMES.csv');
const IMAGE = /\.(jpe?g|png|webp)$/i;
const BIG = 400 * 1024;

if (!existsSync(csvPath)) {
  console.error('public/images/FILENAMES.csv is missing. Copy it from the images kit.');
  process.exit(1);
}

// folder -> Map(slug -> item name)
const expected = new Map();
for (const line of readFileSync(csvPath, 'utf8').split(/\r?\n/).slice(1)) {
  const m = line.match(/^([^,]+),([^,]+),"?(.*?)"?,[^,]*$/);
  if (!m) continue;
  const [, folder, file, item] = m;
  if (!expected.has(folder)) expected.set(folder, new Map());
  expected.get(folder).set(file.replace(IMAGE, '').toLowerCase(), item.replace(/""/g, '"'));
}

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const next = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = next;
    }
  }
  return row[b.length];
}

let present = 0;
let total = 0;
const problems = [];
const heavy = [];
for (const [folder, items] of expected) {
  const folderDir = path.join(dir, folder);
  const files = existsSync(folderDir) ? readdirSync(folderDir) : [];
  const found = new Set();
  for (const file of files) {
    if (file.startsWith('_') || file === '.gitkeep') continue;
    const full = path.join(folderDir, file);
    if (!IMAGE.test(file)) { problems.push(`${folder}/${file}: not a .jpg, .png or .webp file (it will be ignored)`); continue; }
    if (/\.(jpe?g|png|webp)\.(jpe?g|png|webp)$/i.test(file)) { problems.push(`${folder}/${file}: double extension. Turn on "File name extensions" in Windows and rename it to ${file.replace(/\.(jpe?g|png|webp)$/i, '')}`); continue; }
    const slug = file.replace(IMAGE, '').toLowerCase();
    if (statSync(full).size > BIG) heavy.push(`${folder}/${file} (${Math.round(statSync(full).size / 1024)} KB)`);
    if (items.has(slug)) { found.add(slug); continue; }
    const best = [...items.keys()].map((s) => [s, distance(slug, s)]).sort((x, y) => x[1] - y[1])[0];
    problems.push(`${folder}/${file}: not in the list${best && best[1] <= 6 ? `. Did you mean ${best[0]}?` : ' (fine if it is for an item you created yourself)'}`);
  }
  present += found.size;
  total += items.size;
  console.log(`${folder.padEnd(22)} ${String(found.size).padStart(3)} of ${String(items.size).padStart(3)}`);
}
console.log(`\nTotal: ${present} of ${total} pictures added (${total - present} still missing; items without a picture simply show no picture).`);
if (problems.length) console.log(`\nCheck these ${problems.length} file(s):\n- ${problems.join('\n- ')}`);
if (heavy.length) console.log(`\nLarge files (over 400 KB, they slow pages down and bloat your repository). Compress them:\n- ${heavy.slice(0, 20).join('\n- ')}${heavy.length > 20 ? `\n- ...and ${heavy.length - 20} more` : ''}`);
