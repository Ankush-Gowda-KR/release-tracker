/* data.js: demo data for the Release Tracker, plus the date helpers it needs.
   A plain script (not a module), so the page also works when index.html is
   opened straight from disk. */

// The status pipeline, in order.
const STATUSES = ['Draft', 'In Review', 'Scheduled', 'Released'];

// Each genre has its own neon colour, used on the dial and on badges.
const GENRES = {
  'Rock':        '#ff5a36',
  'Pop':         '#ff4fd8',
  'Lo-Fi':       '#a08cff',
  'Short Film':  '#ffc83d',
  'Music Video': '#8dff5a',
};

// Demo releases for the studio's 4 artists. `day` is days from today
// (negative = past, 0 = today), so the dial always has past and future
// releases on it, whatever day the page is opened.
const DEMO_RELEASES = [
  // Already out
  { id: 'r01', day: -84, title: 'Rainy Cassette Vol. 1',     artist: 'Mellow Moth',     type: 'Music', genre: 'Lo-Fi',       status: 'Released',  notes: '24 slow beats for late-night study.' },
  { id: 'r02', day: -63, title: 'Chrome Horizon',            artist: 'Rex Overdrive',   type: 'Music', genre: 'Rock',        status: 'Released',  notes: 'Lead single. The vinyl run sold out.' },
  { id: 'r03', day: -45, title: 'Glitter Static',            artist: 'Cherry Chorus',   type: 'Music', genre: 'Pop',         status: 'Released',  notes: 'Debut single, with an AI-styled lyric video.' },
  { id: 'r04', day: -27, title: 'Last Drive-In',             artist: 'Vera Widescreen', type: 'Film',  genre: 'Short Film',  status: 'Released',  notes: '11-minute festival cut.' },
  { id: 'r05', day: -12, title: '3AM Study Tape',            artist: 'Mellow Moth',     type: 'Music', genre: 'Lo-Fi',       status: 'Released',  notes: 'Surprise drop, no pre-save.' },
  // Today
  { id: 'r06', day: 0,   title: 'Sugar Satellite',           artist: 'Cherry Chorus',   type: 'Music', genre: 'Pop',         status: 'Released',  notes: 'Out today on all platforms.' },
  // Coming up
  { id: 'r07', day: 3,   title: 'Sugar Satellite (Video)',   artist: 'Cherry Chorus',   type: 'Film',  genre: 'Music Video', status: 'Scheduled', notes: 'Premiere countdown is live.' },
  { id: 'r08', day: 10,  title: 'Burnout Boulevard',         artist: 'Rex Overdrive',   type: 'Music', genre: 'Rock',        status: 'Scheduled', notes: 'Pre-save link sent to fans.' },
  { id: 'r09', day: 18,  title: 'Rainy Cassette Vol. 2',     artist: 'Mellow Moth',     type: 'Music', genre: 'Lo-Fi',       status: 'Scheduled', notes: 'Cover art approved.' },
  { id: 'r10', day: 27,  title: 'Signal Lost',               artist: 'Vera Widescreen', type: 'Film',  genre: 'Short Film',  status: 'Scheduled', notes: 'Premieres on the studio channel.' },
  { id: 'r11', day: 38,  title: 'Burnout Boulevard (Video)', artist: 'Rex Overdrive',   type: 'Film',  genre: 'Music Video', status: 'In Review', notes: 'Directed by Vera Widescreen. Colour grade in review.' },
  { id: 'r12', day: 52,  title: 'Neon Tide',                 artist: 'Vera Widescreen', type: 'Film',  genre: 'Short Film',  status: 'In Review', notes: 'AI-assisted VFX pass waiting for sign-off.' },
  { id: 'r13', day: 70,  title: 'Heartbeat Hologram',        artist: 'Cherry Chorus',   type: 'Music', genre: 'Pop',         status: 'In Review', notes: 'Album masters are with the label.' },
  { id: 'r14', day: 95,  title: 'Afterglow Motel',           artist: 'Vera Widescreen', type: 'Film',  genre: 'Short Film',  status: 'Draft',     notes: 'Script locked; storyboards next.' },
  { id: 'r15', day: 125, title: 'Redline Hearts',            artist: 'Rex Overdrive',   type: 'Music', genre: 'Rock',        status: 'Draft',     notes: 'Demos done, mixing next.' },
  { id: 'r16', day: 160, title: 'Moth to a Streetlight',     artist: 'Mellow Moth',     type: 'Music', genre: 'Lo-Fi',       status: 'Draft',     notes: 'Still sketching loops.' },
];

// Turns the demo list into releases with real dates ('YYYY-MM-DD').
function buildDemoReleases(today) {
  return DEMO_RELEASES.map(({ day, ...release }) => ({
    ...release,
    date: toISODate(addDays(today, day)),
  }));
}

/* Date helpers. Everything stays in the browser's local time zone on purpose:
   new Date('2026-12-14') is read as midnight UTC, which is still the 13th in
   the Americas, so dates are built from year, month and day instead. */

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function toISODate(date) {
  return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
}

function parseISODate(text) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// Whole days from `today` to the date (negative = in the past). Rounding
// absorbs the odd 23- or 25-hour day where clocks change.
function daysFromToday(isoDate, today) {
  return Math.round((parseISODate(isoDate) - today) / 86400000);
}

function pad2(n) {
  return String(n).padStart(2, '0');
}
