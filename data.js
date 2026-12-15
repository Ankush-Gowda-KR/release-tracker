/* data.js: demo data for Release Radio (the release tracker) and small helpers.
   A plain script (not a module), so the page also works when index.html is
   opened straight from disk. */

// The status pipeline, in order.
const STATUSES = ['Draft', 'In Review', 'Scheduled', 'Released'];
const FORMATS = ['Single', 'EP', 'Album', 'Remix', 'Live'];

// Each station is a music genre, with its own frequency (MHz) and neon colour.
const STATIONS = [
  { id: 'pop',    name: 'Pop',     freq: 88.7,  color: '#ff4fd8', tagline: 'Hooks on repeat.' },
  { id: 'hiphop', name: 'Hip-Hop', freq: 90.9,  color: '#ffd21f', tagline: 'Boom-bap after dark.' },
  { id: 'rap',    name: 'Rap',     freq: 93.3,  color: '#ff7a1a', tagline: 'Bars over 808s.' },
  { id: 'rnb',    name: 'R&B',     freq: 95.7,  color: '#b06bff', tagline: 'Slow jams, neon nights.' },
  { id: 'rock',   name: 'Rock',    freq: 98.1,  color: '#ff3048', tagline: 'Distortion, no brakes.' },
  { id: 'edm',    name: 'EDM',     freq: 100.5, color: '#19e6ff', tagline: 'Drops on drops.' },
  { id: 'latin',  name: 'Latin',   freq: 102.9, color: '#a8ff3e', tagline: 'Dembow in the rain.' },
  { id: 'lofi',   name: 'Lo-Fi',   freq: 105.3, color: '#6b8cff', tagline: 'Beats for 3 AM.' },
];

// Three artists per station. Rex Overdrive, Cherry Chorus, Mellow Moth and
// Volt Vandal become the demo logins in step 4.
const ARTISTS = [
  { id: 'cherry-chorus',      station: 'pop',    name: 'Cherry Chorus',      bio: 'Bubblegum hooks, AI-styled artwork, all-caps choruses.' },
  { id: 'kiki-kilobyte',      station: 'pop',    name: 'Kiki Kilobyte',      bio: 'Writes love songs in 8 kilobytes or less.' },
  { id: 'bubblegum-protocol', station: 'pop',    name: 'Bubblegum Protocol', bio: 'A pop duo that runs on sugar and sidechain.' },
  { id: 'concrete-saint',     station: 'hiphop', name: 'Concrete Saint',     bio: 'Soul samples and sermons from the top floor.' },
  { id: 'lil-firmware',       station: 'hiphop', name: 'Lil Firmware',       bio: 'Patches his verses until they stop crashing.' },
  { id: 'neon-prophet',       station: 'hiphop', name: 'Neon Prophet',       bio: 'Predicts the future, mostly in sixteen bars.' },
  { id: 'volt-vandal',        station: 'rap',    name: 'Volt Vandal',        bio: 'Fast flows, heavy 808s, zero chill.' },
  { id: 'kash-cache',         station: 'rap',    name: 'Kash Cache',         bio: 'Stores every punchline for later.' },
  { id: '808-ronin',          station: 'rap',    name: '808 Ronin',          bio: 'A lone rapper with a drum machine for a sword.' },
  { id: 'velvet-static',      station: 'rnb',    name: 'Velvet Static',      bio: 'Silky vocals with a little crackle.' },
  { id: 'satin-signal',       station: 'rnb',    name: 'Satin Signal',       bio: 'Late-night R&B, best heard on headphones.' },
  { id: 'honey-bitrate',      station: 'rnb',    name: 'Honey Bitrate',      bio: 'Smooth as a lossless file.' },
  { id: 'rex-overdrive',      station: 'rock',   name: 'Rex Overdrive',      bio: 'Garage-rock lifer. Three chords, one amp, no brakes.' },
  { id: 'the-voltage-saints', station: 'rock',   name: 'The Voltage Saints', bio: 'A four-piece choir of fuzz pedals and feedback.' },
  { id: 'gutter-halo',        station: 'rock',   name: 'Gutter Halo',        bio: 'Grunge from the bottom floor of the city.' },
  { id: 'laser-lagoon',       station: 'edm',    name: 'Laser Lagoon',       bio: 'Neon synths for empty highways.' },
  { id: 'bassline-bandit',    station: 'edm',    name: 'Bassline Bandit',    bio: 'Steals the show, one drop at a time.' },
  { id: 'drop-theory',        station: 'edm',    name: 'Drop Theory',        bio: 'Proves every track with a bigger drop.' },
  { id: 'rosa-reverb',        station: 'latin',  name: 'Rosa Reverb',        bio: 'Reggaeton with rain-soaked synths.' },
  { id: 'luna-loop',          station: 'latin',  name: 'Luna Loop',          bio: 'Dembow rhythms and chrome horns.' },
  { id: 'fuego-exe',          station: 'latin',  name: 'Fuego.exe',          bio: 'Summer anthems, compiled at midnight.' },
  { id: 'mellow-moth',        station: 'lofi',   name: 'Mellow Moth',        bio: 'Rain, tape hiss and slow beats for late nights.' },
  { id: 'tape-ghost',         station: 'lofi',   name: 'Tape Ghost',         bio: 'Haunted cassette loops, recorded after midnight.' },
  { id: 'dusk-exe',           station: 'lofi',   name: 'Dusk.exe',           bio: 'Lo-fi that sounds like a laptop falling asleep.' },
];

// Demo releases. `day` is days from today (negative = past, 0 = today), so
// there are always past and upcoming releases, whatever day the page is opened.
const DEMO_RELEASES = [
  // Pop
  { id: 'r01', artist: 'cherry-chorus',      title: 'Glitter Static',                format: 'Single', status: 'Released',  day: -45, notes: 'Debut single, with AI-styled artwork.' },
  { id: 'r02', artist: 'cherry-chorus',      title: 'Sugar Satellite',               format: 'Single', status: 'Released',  day: 0,   notes: 'Out today on every platform.' },
  { id: 'r03', artist: 'cherry-chorus',      title: 'Sugar Satellite (Night Remix)', format: 'Remix',  status: 'Scheduled', day: 3,   notes: 'Club remix. The premiere countdown is live.' },
  { id: 'r04', artist: 'cherry-chorus',      title: 'Heartbeat Hologram',            format: 'Album',  status: 'In Review', day: 70,  notes: 'Album masters are with the label.' },
  { id: 'r05', artist: 'kiki-kilobyte',      title: 'Ctrl+Heart',                    format: 'Single', status: 'Released',  day: -20, notes: 'Took off on short-video apps.' },
  { id: 'r06', artist: 'kiki-kilobyte',      title: 'Pixel Kiss',                    format: 'Single', status: 'In Review', day: 33,  notes: 'Waiting on the final mix.' },
  { id: 'r07', artist: 'bubblegum-protocol', title: 'Pop.exe',                       format: 'EP',     status: 'Released',  day: -75, notes: 'Five tracks, all under three minutes.' },
  { id: 'r08', artist: 'bubblegum-protocol', title: 'Holo Crush',                    format: 'Single', status: 'Scheduled', day: 14,  notes: 'Cover art locked.' },
  // Hip-Hop
  { id: 'r09', artist: 'concrete-saint',     title: 'Block Sermon',                  format: 'Album',  status: 'Released',  day: -95, notes: 'Twelve tracks built on old soul records.' },
  { id: 'r10', artist: 'concrete-saint',     title: 'Streetlight Psalms',            format: 'EP',     status: 'Scheduled', day: 26,  notes: 'Features locked, mastering next.' },
  { id: 'r11', artist: 'lil-firmware',       title: 'Patch Notes',                   format: 'Single', status: 'Released',  day: -9,  notes: 'Recorded in one take at 4 AM.' },
  { id: 'r12', artist: 'lil-firmware',       title: 'Reboot Season',                 format: 'Album',  status: 'Draft',     day: 120, notes: 'Half the beats picked.' },
  { id: 'r13', artist: 'neon-prophet',       title: 'Halo in the Smog',              format: 'Single', status: 'Released',  day: -33, notes: 'A remix pack is on the way.' },
  { id: 'r14', artist: 'neon-prophet',       title: 'Gospel.wav',                    format: 'Single', status: 'In Review', day: 41,  notes: 'The label wants a cleaner hook.' },
  // Rap
  { id: 'r15', artist: 'volt-vandal',        title: 'Overclocked',                   format: 'Single', status: 'Released',  day: -58, notes: 'Trending in its first week.' },
  { id: 'r16', artist: 'volt-vandal',        title: 'Short Circuit Freestyle',       format: 'Single', status: 'Released',  day: -6,  notes: 'Dropped with no warning.' },
  { id: 'r17', artist: 'volt-vandal',        title: 'Black Ice',                     format: 'Single', status: 'Scheduled', day: 9,   notes: 'The pre-save link is live.' },
  { id: 'r18', artist: 'volt-vandal',        title: 'Kill Switch',                   format: 'Album',  status: 'Draft',     day: 140, notes: 'Writing camp starts next month.' },
  { id: 'r19', artist: 'kash-cache',         title: 'Cache Rules',                   format: 'Single', status: 'Released',  day: -27, notes: 'Bass mixed for car speakers.' },
  { id: 'r20', artist: 'kash-cache',         title: 'Cold Storage',                  format: 'EP',     status: 'In Review', day: 52,  notes: 'Waiting on sample clearance.' },
  { id: 'r21', artist: '808-ronin',          title: 'Katana Bounce',                 format: 'Single', status: 'Released',  day: -66, notes: 'A club favourite across the city.' },
  { id: 'r22', artist: '808-ronin',          title: 'Steel Rain',                    format: 'Single', status: 'Scheduled', day: 19,  notes: 'Artwork approved.' },
  // R&B
  { id: 'r23', artist: 'velvet-static',      title: 'Slow Burn Signal',              format: 'Single', status: 'Released',  day: -14, notes: 'Picked for a late-night playlist.' },
  { id: 'r24', artist: 'velvet-static',      title: 'After Hours Static',            format: 'Album',  status: 'In Review', day: 63,  notes: 'Final vocal takes this week.' },
  { id: 'r25', artist: 'satin-signal',       title: 'Neon Lullaby',                  format: 'Single', status: 'Released',  day: -40, notes: 'Acoustic version included.' },
  { id: 'r26', artist: 'satin-signal',       title: 'Silk Firewall',                 format: 'EP',     status: 'Scheduled', day: 30,  notes: 'Release party booked.' },
  { id: 'r27', artist: 'honey-bitrate',      title: 'Low Latency Love',              format: 'Single', status: 'Released',  day: -88, notes: 'A slow climber, still growing.' },
  { id: 'r28', artist: 'honey-bitrate',      title: 'Golden Ping',                   format: 'Single', status: 'Draft',     day: 98,  notes: 'Demo vocals only.' },
  // Rock
  { id: 'r29', artist: 'rex-overdrive',      title: 'Chrome Horizon',                format: 'Single', status: 'Released',  day: -63, notes: 'Lead single. The vinyl run sold out.' },
  { id: 'r30', artist: 'rex-overdrive',      title: 'Burnout Boulevard',             format: 'Single', status: 'Scheduled', day: 10,  notes: 'Pre-save link sent to fans.' },
  { id: 'r31', artist: 'rex-overdrive',      title: 'Burnout Boulevard (Live)',      format: 'Live',   status: 'In Review', day: 38,  notes: 'Recorded at the rooftop show; the mix is in review.' },
  { id: 'r32', artist: 'rex-overdrive',      title: 'Redline Hearts',                format: 'EP',     status: 'Draft',     day: 125, notes: 'Demos done, mixing next.' },
  { id: 'r33', artist: 'the-voltage-saints', title: 'Static Gospel',                 format: 'Album',  status: 'Released',  day: -110, notes: 'Debut album, recorded live in one night.' },
  { id: 'r34', artist: 'the-voltage-saints', title: 'Amp Cathedral',                 format: 'Single', status: 'Scheduled', day: 21,  notes: 'Radio edit approved.' },
  { id: 'r35', artist: 'gutter-halo',        title: 'Rust Belt Lullaby',             format: 'Single', status: 'Released',  day: -30, notes: 'Acoustic B-side included.' },
  { id: 'r36', artist: 'gutter-halo',        title: 'Neon Wolves',                   format: 'EP',     status: 'Draft',     day: 80,  notes: 'Still choosing the fourth track.' },
  // EDM
  { id: 'r37', artist: 'laser-lagoon',       title: 'Pastel Grid',                   format: 'Single', status: 'Released',  day: -50, notes: 'Opened three festival sets this summer.' },
  { id: 'r38', artist: 'laser-lagoon',       title: 'Afterimage',                    format: 'Single', status: 'Draft',     day: 110, notes: 'Melody done, vocals pending.' },
  { id: 'r39', artist: 'bassline-bandit',    title: 'Heist Mode',                    format: 'Single', status: 'Released',  day: -18, notes: 'The drop went viral.' },
  { id: 'r40', artist: 'bassline-bandit',    title: 'Vault Breaker',                 format: 'EP',     status: 'Scheduled', day: 16,  notes: 'Promo copies sent to DJs.' },
  { id: 'r41', artist: 'drop-theory',        title: 'Proof by Bass',                 format: 'Single', status: 'Released',  day: -72, notes: 'Topped the club charts.' },
  { id: 'r42', artist: 'drop-theory',        title: 'Quantum Drop',                  format: 'Album',  status: 'In Review', day: 47,  notes: 'The label is picking the lead single.' },
  // Latin
  { id: 'r43', artist: 'rosa-reverb',        title: 'Lluvia de Neón',                format: 'Single', status: 'Released',  day: -24, notes: 'Reggaeton built for rainy nights.' },
  { id: 'r44', artist: 'rosa-reverb',        title: 'Corazón Digital',               format: 'Single', status: 'Scheduled', day: 12,  notes: 'A dance challenge is planned.' },
  { id: 'r45', artist: 'luna-loop',          title: 'Ritmo 2099',                    format: 'Single', status: 'Released',  day: -61, notes: 'A dembow beat with synth horns.' },
  { id: 'r46', artist: 'luna-loop',          title: 'Noche Cromada',                 format: 'EP',     status: 'In Review', day: 56,  notes: 'Waiting on the final master.' },
  { id: 'r47', artist: 'fuego-exe',          title: 'Calor.exe',                     format: 'Single', status: 'Released',  day: -3,  notes: 'Climbing the summer playlists.' },
  { id: 'r48', artist: 'fuego-exe',          title: 'Fiebre Nocturna',               format: 'Single', status: 'Draft',     day: 90,  notes: 'Beat finished, lyrics pending.' },
  // Lo-Fi
  { id: 'r49', artist: 'mellow-moth',        title: 'Rainy Cassette Vol. 1',         format: 'Album',  status: 'Released',  day: -84, notes: '24 slow beats for late-night study.' },
  { id: 'r50', artist: 'mellow-moth',        title: '3AM Study Tape',                format: 'EP',     status: 'Released',  day: -12, notes: 'Surprise drop, no pre-save.' },
  { id: 'r51', artist: 'mellow-moth',        title: 'Rainy Cassette Vol. 2',         format: 'Album',  status: 'Scheduled', day: 18,  notes: 'Cover art approved.' },
  { id: 'r52', artist: 'mellow-moth',        title: 'Moth to a Streetlight',         format: 'Single', status: 'Draft',     day: 160, notes: 'Still sketching loops.' },
  { id: 'r53', artist: 'tape-ghost',         title: 'Hiss & Hum',                    format: 'EP',     status: 'Released',  day: -40, notes: 'Recorded on a thrift-store tape deck.' },
  { id: 'r54', artist: 'tape-ghost',         title: 'Ghost Notes',                   format: 'Single', status: 'Scheduled', day: 6,   notes: 'Playlist pitch sent.' },
  { id: 'r55', artist: 'dusk-exe',           title: 'Low Battery',                   format: 'Single', status: 'Released',  day: -5,  notes: 'First-week streams beat the forecast.' },
  { id: 'r56', artist: 'dusk-exe',           title: 'Sleep Mode',                    format: 'EP',     status: 'Draft',     day: 95,  notes: 'Two of five tracks finished.' },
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
   artist's art and the city skyline look the same on every visit. */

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
