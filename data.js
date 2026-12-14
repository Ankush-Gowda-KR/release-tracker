/* data.js: demo data for Release Radio (the release tracker) and small helpers.
   A plain script (not a module), so the page also works when index.html is
   opened straight from disk. */

// The status pipeline, in order.
const STATUSES = ['Draft', 'In Review', 'Scheduled', 'Released'];

// Each station is a genre, with its own frequency (MHz) and neon colour.
const STATIONS = [
  { id: 'rock',      name: 'Rust FM',       freq: 88.1,  genre: 'Rock',       color: '#ff4d3d', tagline: 'Distortion after dark.' },
  { id: 'pop',       name: 'Sugar Circuit', freq: 92.1,  genre: 'Pop',        color: '#ff4fd8', tagline: 'Hooks on a loop.' },
  { id: 'lofi',      name: 'Rain.Loop',     freq: 96.3,  genre: 'Lo-Fi',      color: '#a78bfa', tagline: 'Slow beats for 3 AM.' },
  { id: 'synthwave', name: 'Chrome Nights', freq: 100.3, genre: 'Synthwave',  color: '#22d3ee', tagline: 'Drive till sunrise.' },
  { id: 'film',      name: 'Reel Static',   freq: 104.7, genre: 'Short Film', color: '#b4ff39', tagline: 'Short films, long nights.' },
];

// Three artists per station. The first artist on four of the stations
// becomes a demo login in step 4.
const ARTISTS = [
  { id: 'rex-overdrive',      station: 'rock',      name: 'Rex Overdrive',      bio: 'Garage-rock lifer. Three chords, one amp, no brakes.' },
  { id: 'the-voltage-saints', station: 'rock',      name: 'The Voltage Saints', bio: 'A four-piece choir of fuzz pedals and feedback.' },
  { id: 'gutter-halo',        station: 'rock',      name: 'Gutter Halo',        bio: 'Grunge from the bottom floor of the city.' },
  { id: 'cherry-chorus',      station: 'pop',       name: 'Cherry Chorus',      bio: 'Bubblegum hooks, AI-styled visuals, all-caps choruses.' },
  { id: 'kiki-kilobyte',      station: 'pop',       name: 'Kiki Kilobyte',      bio: 'Writes love songs in 8 kilobytes or less.' },
  { id: 'bubblegum-protocol', station: 'pop',       name: 'Bubblegum Protocol', bio: 'A pop duo that runs on sugar and sidechain.' },
  { id: 'mellow-moth',        station: 'lofi',      name: 'Mellow Moth',        bio: 'Rain, tape hiss and slow beats for late nights.' },
  { id: 'tape-ghost',         station: 'lofi',      name: 'Tape Ghost',         bio: 'Haunted cassette loops, recorded after midnight.' },
  { id: 'dusk-exe',           station: 'lofi',      name: 'Dusk.exe',           bio: 'Lo-fi that sounds like a laptop falling asleep.' },
  { id: 'neon-ronin',         station: 'synthwave', name: 'Neon Ronin',         bio: 'Arpeggios sharp enough to cut glass.' },
  { id: 'vhs-venus',          station: 'synthwave', name: 'VHS Venus',          bio: 'Synth-pop rescued from worn-out tapes.' },
  { id: 'laser-lagoon',       station: 'synthwave', name: 'Laser Lagoon',       bio: 'Pastel synthwave for empty highways.' },
  { id: 'vera-widescreen',    station: 'film',      name: 'Vera Widescreen',    bio: 'Moody short films and music videos.' },
  { id: 'otto-framerate',     station: 'film',      name: 'Otto Framerate',     bio: 'Comedy shorts shot on glitchy prototypes.' },
  { id: 'juno-jumpcut',       station: 'film',      name: 'Juno Jumpcut',       bio: 'Thriller shorts with fast cuts and faster heartbeats.' },
];

// Demo releases. `day` is days from today (negative = past, 0 = today), so
// there are always past and upcoming releases, whatever day the page is opened.
const DEMO_RELEASES = [
  // Rust FM (rock)
  { id: 'r01', artist: 'rex-overdrive',      title: 'Chrome Horizon',            format: 'Single',      status: 'Released',  day: -63,  notes: 'Lead single. The vinyl run sold out.' },
  { id: 'r02', artist: 'rex-overdrive',      title: 'Burnout Boulevard',         format: 'Single',      status: 'Scheduled', day: 10,   notes: 'Pre-save link sent to fans.' },
  { id: 'r03', artist: 'rex-overdrive',      title: 'Burnout Boulevard (Video)', format: 'Music Video', status: 'In Review', day: 38,   notes: 'Directed by Vera Widescreen. Colour grade in review.' },
  { id: 'r04', artist: 'rex-overdrive',      title: 'Redline Hearts',            format: 'EP',          status: 'Draft',     day: 125,  notes: 'Demos done, mixing next.' },
  { id: 'r05', artist: 'the-voltage-saints', title: 'Static Gospel',             format: 'Album',       status: 'Released',  day: -110, notes: 'Debut album, recorded live in one night.' },
  { id: 'r06', artist: 'the-voltage-saints', title: 'Amp Cathedral',             format: 'Single',      status: 'Scheduled', day: 21,   notes: 'Radio edit approved.' },
  { id: 'r07', artist: 'gutter-halo',        title: 'Rust Belt Lullaby',         format: 'Single',      status: 'Released',  day: -30,  notes: 'Acoustic B-side included.' },
  { id: 'r08', artist: 'gutter-halo',        title: 'Neon Wolves',               format: 'EP',          status: 'Draft',     day: 80,   notes: 'Still choosing the fourth track.' },
  // Sugar Circuit (pop)
  { id: 'r09', artist: 'cherry-chorus',      title: 'Glitter Static',            format: 'Single',      status: 'Released',  day: -45,  notes: 'Debut single, with an AI-styled lyric video.' },
  { id: 'r10', artist: 'cherry-chorus',      title: 'Sugar Satellite',           format: 'Single',      status: 'Released',  day: 0,    notes: 'Out today on all platforms.' },
  { id: 'r11', artist: 'cherry-chorus',      title: 'Sugar Satellite (Video)',   format: 'Music Video', status: 'Scheduled', day: 3,    notes: 'Premiere countdown is live.' },
  { id: 'r12', artist: 'cherry-chorus',      title: 'Heartbeat Hologram',        format: 'Album',       status: 'In Review', day: 70,   notes: 'Album masters are with the label.' },
  { id: 'r13', artist: 'kiki-kilobyte',      title: 'Ctrl+Heart',                format: 'Single',      status: 'Released',  day: -20,  notes: 'Took off on short-video apps.' },
  { id: 'r14', artist: 'kiki-kilobyte',      title: 'Pixel Kiss',                format: 'Single',      status: 'In Review', day: 33,   notes: 'Waiting on the final mix.' },
  { id: 'r15', artist: 'bubblegum-protocol', title: 'Pop.exe',                   format: 'EP',          status: 'Released',  day: -75,  notes: 'Five tracks, all under three minutes.' },
  { id: 'r16', artist: 'bubblegum-protocol', title: 'Holo Crush',                format: 'Single',      status: 'Scheduled', day: 14,   notes: 'Cover art locked.' },
  // Rain.Loop (lo-fi)
  { id: 'r17', artist: 'mellow-moth',        title: 'Rainy Cassette Vol. 1',     format: 'Album',       status: 'Released',  day: -84,  notes: '24 slow beats for late-night study.' },
  { id: 'r18', artist: 'mellow-moth',        title: '3AM Study Tape',            format: 'EP',          status: 'Released',  day: -12,  notes: 'Surprise drop, no pre-save.' },
  { id: 'r19', artist: 'mellow-moth',        title: 'Rainy Cassette Vol. 2',     format: 'Album',       status: 'Scheduled', day: 18,   notes: 'Cover art approved.' },
  { id: 'r20', artist: 'mellow-moth',        title: 'Moth to a Streetlight',     format: 'Single',      status: 'Draft',     day: 160,  notes: 'Still sketching loops.' },
  { id: 'r21', artist: 'tape-ghost',         title: 'Hiss & Hum',                format: 'EP',          status: 'Released',  day: -40,  notes: 'Recorded on a thrift-store tape deck.' },
  { id: 'r22', artist: 'tape-ghost',         title: 'Ghost Notes',               format: 'Single',      status: 'Scheduled', day: 6,    notes: 'Playlist pitch sent.' },
  { id: 'r23', artist: 'dusk-exe',           title: 'Low Battery',               format: 'Single',      status: 'Released',  day: -5,   notes: 'First-week streams beat the forecast.' },
  { id: 'r24', artist: 'dusk-exe',           title: 'Sleep Mode',                format: 'EP',          status: 'Draft',     day: 95,   notes: 'Two of five tracks finished.' },
  // Chrome Nights (synthwave)
  { id: 'r25', artist: 'neon-ronin',         title: 'Blade Highway',             format: 'Single',      status: 'Released',  day: -55,  notes: 'Picked up for a racing-game trailer.' },
  { id: 'r26', artist: 'neon-ronin',         title: 'Katana Sunset',             format: 'Album',       status: 'In Review', day: 45,   notes: 'The label wants one more single.' },
  { id: 'r27', artist: 'vhs-venus',          title: 'Rewind Me',                 format: 'Single',      status: 'Released',  day: -25,  notes: 'Shot a VHS-style lyric video.' },
  { id: 'r28', artist: 'vhs-venus',          title: 'Tracking Error',            format: 'EP',          status: 'Scheduled', day: 27,   notes: 'Cassette pre-orders are open.' },
  { id: 'r29', artist: 'laser-lagoon',       title: 'Pastel Grid',               format: 'Single',      status: 'Released',  day: -95,  notes: 'A slow burner, still climbing.' },
  { id: 'r30', artist: 'laser-lagoon',       title: 'Afterimage',                format: 'Single',      status: 'Draft',     day: 110,  notes: 'Melody done, lyrics pending.' },
  // Reel Static (short film)
  { id: 'r31', artist: 'vera-widescreen',    title: 'Last Drive-In',             format: 'Short Film',  status: 'Released',  day: -27,  notes: '11-minute festival cut.' },
  { id: 'r32', artist: 'vera-widescreen',    title: 'Signal Lost',               format: 'Short Film',  status: 'Scheduled', day: 24,   notes: 'Premieres on the studio channel.' },
  { id: 'r33', artist: 'vera-widescreen',    title: 'Neon Tide',                 format: 'Short Film',  status: 'In Review', day: 52,   notes: 'AI-assisted VFX pass waiting for sign-off.' },
  { id: 'r34', artist: 'vera-widescreen',    title: 'Afterglow Motel',           format: 'Short Film',  status: 'Draft',     day: 100,  notes: 'Script locked; storyboards next.' },
  { id: 'r35', artist: 'otto-framerate',     title: 'Buffering',                 format: 'Short Film',  status: 'Released',  day: -60,  notes: 'A 6-minute comedy about a frozen video call.' },
  { id: 'r36', artist: 'otto-framerate',     title: 'Frame Drop',                format: 'Short Film',  status: 'In Review', day: 58,   notes: 'Sound mix in review.' },
  { id: 'r37', artist: 'juno-jumpcut',       title: 'Cut to Black',              format: 'Short Film',  status: 'Released',  day: -15,  notes: 'A 9-minute thriller.' },
  { id: 'r38', artist: 'juno-jumpcut',       title: 'Vertical Hold',             format: 'Short Film',  status: 'Scheduled', day: 40,   notes: 'The trailer drops a week before.' },
];

// Turns the demo list into releases with real dates ('YYYY-MM-DD').
function buildDemoReleases(today) {
  return DEMO_RELEASES.map(({ day, ...release }) => ({
    ...release,
    date: toISODate(addDays(today, day)),
  }));
}

function stationById(id) {
  return STATIONS.find((station) => station.id === id);
}

function artistById(id) {
  return ARTISTS.find((artist) => artist.id === id);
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
// absorbs the odd 23- or 25-hour day when clocks change.
function daysFromToday(isoDate, today) {
  return Math.round((parseISODate(isoDate) - today) / 86400000);
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

/* Seeded random numbers: the same seed always gives the same sequence, so an
   artist's pixel avatar and the city skyline look the same on every visit. */

function hashText(text) {
  let hash = 2166136261; // FNV-1a
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let state = seed >>> 0; // mulberry32
  return function () {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
