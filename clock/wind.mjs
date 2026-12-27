import { render } from './forge.mjs';
import { writeFile } from 'node:fs/promises';

// Read only what a signed-out visitor can see. Do not publish repository names,
// private activity, event descriptions, identifiers or the source markup.
const owner = process.env.GITHUB_REPOSITORY_OWNER;
if (!/^[a-z\d-]{1,39}$/i.test(owner)) throw Error('Missing repository owner');
const url = 'https://github.com/users/' + owner + '/contributions';
const res = await fetch(url, {
  headers: {Accept: 'text/html', 'User-Agent': 'Snowbell-Calendar'},
  signal: AbortSignal.timeout(20000), redirect: 'error'
});
if (!res.ok) throw Error('Calendar returned ' + res.status);
const html = await res.text();
const days = [];
for (const [cell] of html.matchAll(/<td\b[^>]*>/gi)) {
  const date = cell.match(/\bdata-date="(\d{4}-\d\d-\d\d)"/)?.[1];
  const value = cell.match(/\bdata-level="([0-4])"/)?.[1];
  if (date && value !== undefined) days.push({date, level: Number(value)});
}
days.sort((a, b) => a.date.localeCompare(b.date));
// Reject a stale response or a changed endpoint instead of clearing the display.
if (!days.length || Math.abs(Date.now() - Date.parse(days.at(-1).date)) > 48*3600000) throw Error('Stale or missing calendar');
await writeFile('steel.svg', render(days), 'utf8');
