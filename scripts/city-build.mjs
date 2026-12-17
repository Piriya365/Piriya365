// GITHUB_TOKEN=… node scripts/city-build.mjs <folder>   draws the last weeks of contributions as they are today
import fs from 'node:fs';
import { city } from './city.mjs';

const dir = process.argv[2];
const query = '{user(login:"Piriya365"){contributionsCollection{contributionCalendar{weeks{contributionDays{weekday date contributionCount contributionLevel}}}}}}';
const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'user-agent': 'Piriya365' }, body: JSON.stringify({ query }) });
const weeks = (await r.json()).data?.user?.contributionsCollection.contributionCalendar.weeks;
if (!weeks?.length) throw new Error(`GitHub answered ${r.status} without a calendar`);
fs.mkdirSync(dir, { recursive: true });
for (const mode of ['light', 'dark']) for (const narrow of [false, true]) fs.writeFileSync(`${dir}/city-${mode}${narrow ? '-narrow' : ''}.svg`, city(mode, narrow, weeks));
