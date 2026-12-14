/* app.js: Release Radio. Reads the page from the address and draws it:
   #/ is home, #/station/<id> a station, #/artist/<id> an artist, and
   #/artist/<id>/<release id> the artist with one release highlighted.
   It also runs the live parts (clock, tuner, countdown, ticker) and tells
   Rae what to do on each page. */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canHover = window.matchMedia('(hover: hover)'); // false on phones
  let today = startOfDay(new Date());
  const releases = buildDemoReleases(today); // step 4 swaps this for api.js

  const view = document.getElementById('view');
  const byId = (id) => document.getElementById(id);

  /* ---------- Helpers ---------- */

  // Escape text before putting it into HTML, so a title can never inject markup.
  function esc(text) {
    return String(text).replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  const artistOf = (release) => artistById(release.artist);
  const stationOf = (release) => stationById(artistOf(release).station);
  const isUpcoming = (release) => release.status !== 'Released' && daysFromToday(release.date, today) >= 0;
  const soonestFirst = (a, b) => a.date.localeCompare(b.date);
  const latestFirst = (a, b) => b.date.localeCompare(a.date);
  const releasesOn = (stationId) => releases.filter((r) => artistOf(r).station === stationId);
  const releasesBy = (artistId) => releases.filter((r) => r.artist === artistId);
  const artistsOn = (stationId) => ARTISTS.filter((a) => a.station === stationId);
  const nextDrop = (list) => list.filter(isUpcoming).sort(soonestFirst)[0];
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  const tone = (status) => 'tone--' + status.toLowerCase().replace(' ', '-');

  // "Thu 17 Dec"
  function formatDate(isoDate) {
    return parseISODate(isoDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function whenText(isoDate) {
    const days = daysFromToday(isoDate, today);
    if (days === 0) return 'today';
    if (days === 1) return 'tomorrow';
    if (days === -1) return 'yesterday';
    return days > 0 ? 'in ' + days + ' days' : -days + ' days ago';
  }

  function greeting() {
    const hour = new Date().getHours();
    if (hour < 5) return 'Up late?';
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  // Position on the tuner (0–100 %) for a frequency, and back.
  const LOW = 86.9;
  const HIGH = 109.1;
  const freqToX = (freq) => ((freq - LOW) / (HIGH - LOW)) * 100;
  const xToFreq = (x) => LOW + (x / 100) * (HIGH - LOW);

  function bars(count) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `<i style="--d:${(0.45 + Math.random() * 0.8).toFixed(2)}s; --delay:-${Math.random().toFixed(2)}s"></i>`;
    }
    return html;
  }

  /* ---------- Generated artwork (no image files) ---------- */

  let artCount = 0; // gives each SVG gradient its own id

  // A mirrored pixel pattern made from some text, the same every visit.
  function pixelPattern(seedText, size, density) {
    const random = seededRandom(hashText(seedText));
    const half = Math.ceil(size / 2);
    let cells = '';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < half; x++) {
        if (random() > density) continue;
        cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
        if (x !== size - 1 - x) cells += `<rect x="${size - 1 - x}" y="${y}" width="1" height="1"/>`;
      }
    }
    return cells;
  }

  function coverArt(release, colour) {
    const id = 'art' + ++artCount;
    const turn = hashText(release.id) % 360;
    return `<svg class="art" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true">
      <defs><linearGradient id="${id}" gradientTransform="rotate(${turn} .5 .5)">
        <stop offset="0" stop-color="${colour}"/><stop offset="1" stop-color="#140c26"/>
      </linearGradient></defs>
      <rect width="11" height="11" fill="url(#${id})"/>
      <g transform="translate(1 1)" fill="rgba(255,255,255,.88)">${pixelPattern(release.id, 9, 0.5)}</g>
    </svg>`;
  }

  function stationArt(station) {
    const id = 'art' + ++artCount;
    return `<svg class="art" viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${station.color}"/><stop offset="1" stop-color="#110a1f"/>
      </linearGradient></defs>
      <rect width="100" height="100" fill="url(#${id})"/>
      <text x="50" y="58" text-anchor="middle" font-family="VT323, monospace" font-size="40" fill="#fff">${station.freq}</text>
      <text x="50" y="80" text-anchor="middle" font-family="Chakra Petch, sans-serif" font-size="11" font-weight="700" letter-spacing="4" fill="rgba(255,255,255,.75)">FM</text>
    </svg>`;
  }

  function avatar(artist, colour) {
    return `<svg class="art art--round" viewBox="-2 -2 11 11" shape-rendering="crispEdges" style="--c:${colour}" aria-hidden="true">
      <rect x="-2" y="-2" width="11" height="11" fill="#120c22"/>
      <g fill="${colour}">${pixelPattern(artist.id, 7, 0.5)}</g>
    </svg>`;
  }

  /* ---------- Pieces used on several pages ---------- */

  function releaseCard(release) {
    const station = stationOf(release);
    return `
      <a class="card" href="#/artist/${release.artist}/${release.id}" data-release="${release.id}" data-perch="top" style="--c:${station.color}">
        <span class="card__art">${coverArt(release, station.color)}</span>
        <span class="card__title">${esc(release.title)}</span>
        <span class="card__sub">${esc(artistOf(release).name)} · ${whenText(release.date)}</span>
        <span class="status ${tone(release.status)}">${release.status}</span>
      </a>`;
  }

  function artistCard(artist) {
    const station = stationById(artist.station);
    return `
      <a class="card card--artist" href="#/artist/${artist.id}" data-artist="${artist.id}" data-perch="top" style="--c:${station.color}">
        <span class="card__art">${avatar(artist, station.color)}</span>
        <span class="card__title">${esc(artist.name)}</span>
        <span class="card__sub">Artist · ${esc(station.name)}</span>
      </a>`;
  }

  function shelf(title, cards) {
    return `
      <section class="shelf">
        <h2 class="shelf__title">${title}</h2>
        <div class="shelf__row">${cards.join('')}</div>
      </section>`;
  }

  // A numbered list of releases, like a track list.
  function trackTable(list, caption, showArtist) {
    if (!list.length) return `<p class="empty">Nothing here yet.</p>`;
    const rows = list.map((r, i) => `
      <tr id="release-${r.id}" data-release="${r.id}">
        <td class="tracks__n">${i + 1}</td>
        <td>
          ${showArtist
            ? `<a class="tracks__link" href="#/artist/${r.artist}/${r.id}"><span class="tracks__title">${esc(r.title)}</span><span class="tracks__artist">${esc(artistOf(r).name)}</span></a>`
            : `<span class="tracks__title">${esc(r.title)}</span>`}
          <span class="tracks__when-sm">${formatDate(r.date)} · ${whenText(r.date)}</span>
        </td>
        <td class="tracks__format">${esc(r.format)}</td>
        <td class="tracks__when">${formatDate(r.date)}<small>${whenText(r.date)}</small></td>
        <td class="tracks__status"><span class="status ${tone(r.status)}">${r.status}</span></td>
      </tr>`).join('');
    return `
      <table class="tracks${showArtist ? ' tracks--links' : ''}" data-perch="top">
        <caption class="sr-only">${esc(caption)}</caption>
        <thead><tr>
          <th class="tracks__n" scope="col">#</th><th scope="col">Title</th>
          <th class="tracks__format" scope="col">Format</th><th class="tracks__when" scope="col">Date</th>
          <th class="tracks__status" scope="col">Status</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  }

  function hero(colour, body, extraClass = '') {
    return `<section class="hero ${extraClass}" data-perch="floor" style="--c:${colour}"><div class="hero__body">${body}</div></section>`;
  }

  /* ---------- Pages ---------- */

  let leavePage = null; // stops the current page's animations when you leave
  let aimNeedle = null; // set while the tuner is on screen

  function route() {
    if (leavePage) leavePage();
    leavePage = null;
    aimNeedle = null;

    const [, page, id, releaseId] = (location.hash || '#/').match(/^#\/?([\w-]*)\/?([\w-]*)\/?([\w-]*)/) || [];
    let colour = '#ff2a8a';
    if (!page) {
      leavePage = homePage();
    } else if (page === 'station' && stationById(id)) {
      colour = stationById(id).color;
      stationPage(stationById(id));
    } else if (page === 'artist' && artistById(id)) {
      colour = stationById(artistById(id).station).color;
      artistPage(artistById(id), releaseId);
    } else {
      notFoundPage();
    }

    markSidebar(page === 'station' ? id : page === 'artist' && artistById(id) ? artistById(id).station : '');
    view.classList.remove('view--enter');
    void view.offsetWidth; // restart the entry animation
    view.classList.add('view--enter');
    if (!releaseId) window.scrollTo(0, 0);

    FX.attach(view.querySelector('.hero'), colour);
    Rae.enter(view.querySelectorAll('[data-perch]'));
    if (releaseId) highlight(releaseId);
  }

  function homePage() {
    document.title = 'Release Radio · Release tracker';
    const next = nextDrop(releases);
    const upcoming = releases.filter(isUpcoming).sort(soonestFirst);
    const fresh = releases.filter((r) => r.status === 'Released').sort(latestFirst);

    view.innerHTML = `
      ${hero('#ff2a8a', `
        <p class="hero__kicker">Release Radio · live from the studio</p>
        <h1 class="hero__title glitch" data-text="${greeting()}">${greeting()}</h1>
        <p class="hero__meta">${releases.length} releases · ${upcoming.length} on the way${next ? ' · next drop ' + whenText(next.date) : ''}</p>`)}
      <div class="page">
        <nav class="quick" aria-label="Stations">${STATIONS.map(quickTile).join('')}${shuffleTile()}</nav>
        ${dropPanel(next)}
        ${tunerPanel()}
        ${shelf('Coming up', upcoming.slice(0, 6).map(releaseCard))}
        ${shelf('Fresh drops', fresh.slice(0, 6).map(releaseCard))}
        ${shelf('Artists on air', ARTISTS.filter((a, i) => i % 3 === 0).concat(ARTISTS.filter((a, i) => i % 3 !== 0)).slice(0, 6).map(artistCard))}
      </div>`;

    Rae.setLines(homeLines);
    tickCountdown();
    return startTuner();
  }

  function quickTile(station) {
    return `
      <a class="quick__tile" href="#/station/${station.id}" data-station="${station.id}" data-perch="top" style="--c:${station.color}">
        <span class="quick__art">${stationArt(station)}</span>
        <span class="quick__name">${esc(station.name)}</span>
        <span class="eq" aria-hidden="true">${bars(4)}</span>
      </a>`;
  }

  // Picks a station at random and tunes in.
  function shuffleTile() {
    return `
      <button class="quick__tile quick__tile--shuffle" type="button" data-shuffle data-perch="top">
        <span class="quick__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></span>
        <span class="quick__name">Shuffle</span>
      </button>`;
  }

  function dropPanel(next) {
    if (!next) return `<section class="panel drop"><p class="drop__label">Next drop</p><p class="drop__title">Nothing scheduled</p></section>`;
    const station = stationOf(next);
    return `
      <section class="panel drop" data-perch="top" style="--c:${station.color}" aria-labelledby="drop-title">
        <span class="drop__art">${coverArt(next, station.color)}</span>
        <div class="drop__info">
          <p class="drop__label">Next drop · ${esc(station.name)}</p>
          <h2 class="drop__title" id="drop-title"><a href="#/artist/${next.artist}/${next.id}" data-release="${next.id}">${esc(next.title)}</a></h2>
          <p class="drop__meta">${esc(artistOf(next).name)} · ${esc(next.format)} · ${formatDate(next.date)}</p>
        </div>
        <div class="countdown" role="timer" aria-label="Time until ${esc(next.title)} drops" data-target="${next.date}">
          <span><b data-unit="d">00</b>days</span>
          <span><b data-unit="h">00</b>hrs</span>
          <span><b data-unit="m">00</b>min</span>
          <span><b data-unit="s">00</b>sec</span>
        </div>
      </section>`;
  }

  function tunerPanel() {
    return `
      <section class="panel tuner-panel" id="tuner-panel" data-perch="top" data-perch-x="0.5" aria-labelledby="tuner-title">
        <h2 class="tuner__title" id="tuner-title">Tune in</h2>
        <p class="tuner__readout" id="tuner-readout" aria-hidden="true">Scanning</p>
        <div class="tuner">
          <div class="tuner__track">
            ${[88, 92, 96, 100, 104, 108].map((f) => `<span class="tuner__tick" style="left:${freqToX(f)}%" aria-hidden="true">${f}</span>`).join('')}
            ${STATIONS.map((s) => `
              <a class="tuner__station" href="#/station/${s.id}" data-station="${s.id}" style="left:${freqToX(s.freq)}%; --c:${s.color}"
                 aria-label="Tune to ${s.freq} ${esc(s.name)}, ${esc(s.genre)}">
                <span class="tuner__name">${esc(s.name)}</span><span class="tuner__freq">${s.freq}</span>
              </a>`).join('')}
            <span class="tuner__needle" id="needle" aria-hidden="true"></span>
          </div>
        </div>
      </section>`;
  }

  function stationPage(station) {
    document.title = `${station.name} ${station.freq} · Release Radio`;
    const artists = artistsOn(station.id);
    const list = releasesOn(station.id);
    const upcoming = list.filter(isUpcoming).sort(soonestFirst);
    const past = list.filter((r) => !isUpcoming(r)).sort(latestFirst);
    const index = STATIONS.indexOf(station);
    const prev = STATIONS[(index + STATIONS.length - 1) % STATIONS.length];
    const next = STATIONS[(index + 1) % STATIONS.length];

    view.innerHTML = `
      ${hero(station.color, `
        <span class="hero__art">${stationArt(station)}</span>
        <div class="hero__text">
          <p class="hero__kicker">Station · ${station.freq} FM</p>
          <h1 class="hero__title glitch" data-text="${esc(station.name)}">${esc(station.name)}</h1>
          <p class="hero__meta">${esc(station.genre)} · ${esc(station.tagline)} · ${plural(artists.length, 'artist')} · ${plural(list.length, 'release')}</p>
        </div>`, 'hero--media')}
      <div class="page" style="--c:${station.color}">
        <div class="actions">
          <a class="seek" href="#/station/${prev.id}" style="--c:${prev.color}"><small>◀ Seek · ${prev.freq}</small>${esc(prev.name)}</a>
          <span class="viz" aria-hidden="true">${bars(24)}</span>
          <a class="seek seek--next" href="#/station/${next.id}" style="--c:${next.color}"><small>${next.freq} · Seek ▶</small>${esc(next.name)}</a>
        </div>
        ${shelf('Artists', artists.map(artistCard))}
        <section class="list-section"><h2 class="shelf__title">Coming up</h2>${trackTable(upcoming, `Coming up on ${station.name}`, true)}</section>
        <section class="list-section"><h2 class="shelf__title">Already out</h2>${trackTable(past, `Already out on ${station.name}`, true)}</section>
      </div>`;

    Rae.setLines(() => stationLines(station, artists, upcoming, past));
  }

  function artistPage(artist, releaseId) {
    const station = stationById(artist.station);
    document.title = `${artist.name} · Release Radio`;
    const list = releasesBy(artist.id);
    const upcoming = list.filter(isUpcoming).sort(soonestFirst);
    const past = list.filter((r) => !isUpcoming(r)).sort(latestFirst);
    const others = artistsOn(station.id).filter((a) => a !== artist);

    view.innerHTML = `
      ${hero(station.color, `
        <span class="hero__art hero__art--round">${avatar(artist, station.color)}</span>
        <div class="hero__text">
          <p class="hero__kicker">Artist · <a href="#/station/${station.id}">${esc(station.name)} ${station.freq}</a></p>
          <h1 class="hero__title glitch" data-text="${esc(artist.name)}">${esc(artist.name)}</h1>
          <p class="hero__meta">${esc(artist.bio)} · ${upcoming.length} coming · ${past.length} out</p>
        </div>`, 'hero--media')}
      <div class="page" style="--c:${station.color}">
        <section class="list-section"><h2 class="shelf__title">Coming up</h2>${trackTable(upcoming, `${artist.name}: coming up`, false)}</section>
        <section class="list-section"><h2 class="shelf__title">Already out</h2>${trackTable(past, `${artist.name}: already out`, false)}</section>
        ${shelf('More on ' + esc(station.name), others.map(artistCard))}
      </div>`;

    if (!releaseId) Rae.setLines(() => artistLines(artist, station, upcoming, past));
  }

  // Scrolls to one release on the artist page, flashes it, and sends Rae there.
  function highlight(releaseId) {
    const row = byId('release-' + releaseId);
    const release = releases.find((r) => r.id === releaseId);
    if (!row || !release) return;
    row.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    row.classList.add('is-highlighted');
    setTimeout(() => Rae.visit(row, `Here it is: ${release.title}, ${release.status.toLowerCase()}, ${whenText(release.date)}.`), 450);
    Rae.setLines(() => artistLines(artistOf(release), stationOf(release), [], []));
  }

  function notFoundPage() {
    document.title = 'Dead air · Release Radio';
    view.innerHTML = `
      ${hero('#ff2a8a', `
        <p class="hero__kicker">Error · no signal</p>
        <h1 class="hero__title glitch" data-text="Dead air">Dead air</h1>
        <p class="hero__meta">Nothing broadcasts on this frequency.</p>`)}
      <div class="page"><a class="button" href="#/" data-perch="top">Back to the stations</a></div>`;
    Rae.setLines(() => ["Dead air. That frequency doesn't exist.", 'Head back to the stations, I saved your spot.']);
  }

  // The sidebar's station list, drawn once; the current station is marked.
  function renderSidebar() {
    byId('side-stations').innerHTML = STATIONS.map((s) => `
      <li><a class="side-station" href="#/station/${s.id}" data-station="${s.id}" style="--c:${s.color}">
        <span class="side-station__art">${stationArt(s)}</span>
        <span class="side-station__text"><span class="side-station__name">${esc(s.name)}</span><span class="side-station__sub">${s.freq} · ${esc(s.genre)}</span></span>
        <span class="eq" aria-hidden="true">${bars(3)}</span>
      </a></li>`).join('');
  }

  function markSidebar(stationId) {
    document.querySelectorAll('.side-station').forEach((link) => {
      if (link.dataset.station === stationId) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('.side__home').forEach((link) => {
      if (stationId === '' && !location.hash.startsWith('#/artist')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  /* ---------- Rae's lines, built from the live data ---------- */

  function homeLines() {
    const next = nextDrop(releases);
    const thisWeek = releases.filter((r) => isUpcoming(r) && daysFromToday(r.date, today) <= 7).length;
    const inReview = releases.filter((r) => r.status === 'In Review').length;
    const latest = releases.filter((r) => r.status === 'Released').sort(latestFirst)[0];
    const busiest = STATIONS
      .map((s) => ({ station: s, count: releasesOn(s.id).filter(isUpcoming).length }))
      .sort((a, b) => b.count - a.count)[0];
    return [
      `${greeting()}! I'm Rae, your host. ${canHover.matches ? "Hover anything and I'll run over." : 'Tap a station to tune in.'}`,
      next ? `Next drop: ${next.title} by ${artistOf(next).name}, ${whenText(next.date)}.` : 'No drops scheduled. Suspiciously quiet.',
      `${plural(thisWeek, 'drop')} landing this week.`,
      latest ? `Just out: ${latest.title} by ${artistOf(latest).name}.` : '',
      `${plural(inReview, 'release')} waiting in review.`,
      `${busiest.station.name} is the busiest station: ${busiest.count} drops coming.`,
      'Forward bias only. Diodes never look back.',
    ].filter(Boolean);
  }

  function stationLines(station, artists, upcoming, past) {
    const next = upcoming[0];
    const last = past[0];
    return [
      `You're on ${station.freq} ${station.name}. ${plural(artists.length, 'artist')}, ${upcoming.length} drops coming.`,
      next ? `Next on ${station.name}: ${next.title}, ${whenText(next.date)}.` : `Nothing scheduled on ${station.name} yet.`,
      last ? `Last out: ${last.title} by ${artistOf(last).name}, ${whenText(last.date)}.` : '',
      'Seek to hop to the next station.',
    ].filter(Boolean);
  }

  function artistLines(artist, station, upcoming, past) {
    const next = upcoming[0] || releasesBy(artist.id).filter(isUpcoming).sort(soonestFirst)[0];
    const last = past[0] || releasesBy(artist.id).filter((r) => !isUpcoming(r)).sort(latestFirst)[0];
    return [
      `${artist.name}, live on ${station.name}. ${artist.bio}`,
      next ? `Coming up from ${artist.name}: ${next.title}, ${whenText(next.date)}.` : `${artist.name} has nothing scheduled yet.`,
      last ? `Last release: ${last.title}, ${whenText(last.date)}.` : '',
    ].filter(Boolean);
  }

  // What Rae says when she runs over to something you're hovering.
  function hoverLine(el) {
    if (el.hasAttribute('data-shuffle')) return "Can't choose? Hit shuffle and I'll pick a station.";
    if (el.dataset.station) {
      const s = stationById(el.dataset.station);
      const coming = releasesOn(s.id).filter(isUpcoming).length;
      return `${s.freq} ${s.name}: ${s.tagline} ${plural(coming, 'drop')} coming.`;
    }
    if (el.dataset.release) {
      const r = releases.find((item) => item.id === el.dataset.release);
      return `${r.title} by ${artistOf(r).name}: ${r.status.toLowerCase()}, ${whenText(r.date)}.`;
    }
    const a = artistById(el.dataset.artist);
    return `${a.name}. ${a.bio}`;
  }

  /* ---------- Rae reacts to what you point at ---------- */

  let hovered = null;
  let hoverTimer = 0;

  function reactTo(event) {
    if (event.type === 'pointerover' && event.pointerType !== 'mouse') return; // on phones, taps just navigate
    const el = event.target.closest('[data-station], [data-release], [data-artist], [data-shuffle]');
    if (!el || el === hovered || !view.contains(el)) return;
    hovered = el;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      const panel = el.closest('.tuner-panel');
      if (panel) { // on the tuner she walks along the panel to the station
        const p = panel.getBoundingClientRect();
        const m = el.getBoundingClientRect();
        Rae.visit(panel, hoverLine(el), 'wave', (m.left + m.width / 2 - p.left) / p.width);
      } else if (el.matches('tr')) {
        return;
      } else {
        Rae.visit(el.closest('[data-perch]') || el, hoverLine(el));
      }
    }, 170);
  }

  view.addEventListener('pointerover', reactTo);
  view.addEventListener('focusin', reactTo);

  /* ---------- The tuner ---------- */

  // The needle scans the band by itself. Hovering or focusing a station
  // (on the tuner, a tile or a card) pulls the needle to it.
  function startTuner() {
    const needle = byId('needle');
    const readout = byId('tuner-readout');
    const markers = [...view.querySelectorAll('.tuner__station')];
    const started = performance.now();
    let position = freqToX(STATIONS[0].freq);
    let target = null;
    let locked = false;
    let rafId = 0;
    let shownText = '';

    function paint() {
      needle.style.left = position + '%';
      const freq = xToFreq(position);
      const near = STATIONS.find((s) => Math.abs(s.freq - freq) < 0.5);
      const text = near ? `Locked · ${near.freq} ${near.name}` : `Scanning · ${freq.toFixed(1)} MHz`;
      if (text !== shownText) {
        shownText = text;
        readout.textContent = text;
        readout.classList.toggle('is-locked', Boolean(near));
        markers.forEach((m) => m.classList.toggle('is-near', Boolean(near) && m.dataset.station === near.id));
      }
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      const goal = target ?? 50 + 46 * Math.sin((now - started) / 4200);
      position += (goal - position) * (target === null ? 0.08 : 0.2);
      paint();
    }

    aimNeedle = (stationId, lock) => {
      const station = stationById(stationId);
      if (!station || (locked && !lock)) return;
      target = freqToX(station.freq);
      locked = Boolean(lock);
      if (reduceMotion.matches) {
        position = target;
        paint();
      }
    };

    const over = (event) => {
      const el = event.target.closest('[data-station]');
      if (el) aimNeedle(el.dataset.station);
    };
    const out = (event) => {
      const el = event.target.closest('[data-station]');
      if (el && !el.contains(event.relatedTarget) && !locked) target = null;
    };
    view.addEventListener('pointerover', over);
    view.addEventListener('pointerout', out);
    view.addEventListener('focusin', over);
    view.addEventListener('focusout', out);

    if (reduceMotion.matches) paint();
    else rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      view.removeEventListener('pointerover', over);
      view.removeEventListener('pointerout', out);
      view.removeEventListener('focusin', over);
      view.removeEventListener('focusout', out);
    };
  }

  // Any link to a station "tunes in": the needle locks on, static crackles,
  // Rae cheers, then the station page opens. Shuffle does the same for a
  // random station.
  function tuneIn(station, line) {
    const href = '#/station/' + station.id;
    if (location.hash === href) {
      route(); // already here: replay the page
      return;
    }
    if (reduceMotion.matches) {
      location.hash = href;
      return;
    }
    Rae.cheer(line || `Tuning to ${station.freq} ${station.name}…`);
    FX.staticBurst();
    if (aimNeedle) aimNeedle(station.id, true);
    setTimeout(() => { location.hash = href; }, 450);
  }

  document.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest('[data-shuffle]')) {
      const station = STATIONS[Math.floor(Math.random() * STATIONS.length)];
      tuneIn(station, `Shuffle! My pick: ${station.freq} ${station.name}.`);
      return;
    }
    const link = event.target.closest('a[href^="#/station/"]');
    const station = link && stationById(link.getAttribute('href').slice('#/station/'.length));
    if (!station) return;
    event.preventDefault();
    tuneIn(station);
  });

  /* ---------- Live parts: countdown, ticker, clock ---------- */

  function tickCountdown() {
    const box = view.querySelector('.countdown');
    if (!box) return;
    const ms = Math.max(0, parseISODate(box.dataset.target) - Date.now());
    const parts = {
      d: Math.floor(ms / 86400000),
      h: Math.floor(ms / 3600000) % 24,
      m: Math.floor(ms / 60000) % 60,
      s: Math.floor(ms / 1000) % 60,
    };
    box.querySelectorAll('b').forEach((b) => { b.textContent = pad2(parts[b.dataset.unit]); });
  }

  // Releases out in the last 30 days, then the next 8 coming up.
  function renderTicker() {
    const recent = releases
      .filter((r) => r.status === 'Released' && daysFromToday(r.date, today) >= -30)
      .sort(latestFirst)
      .map((r) => ({ r, tag: 'On air' }));
    const soon = releases.filter(isUpcoming).sort(soonestFirst).slice(0, 8)
      .map((r) => ({ r, tag: whenText(r.date) }));
    const items = [...recent, ...soon].map(({ r, tag }) => `
      <span class="tick"><b class="${tone(r.status)}">${esc(tag)}</b> ${esc(r.title)} <em>${esc(artistOf(r).name)}</em></span>`).join('');
    const track = byId('ticker-track');
    track.innerHTML = items + items; // two copies, so the loop has no gap
    // Same speed on every screen: about 45 pixels a second.
    requestAnimationFrame(() => {
      track.style.setProperty('--ticker-time', Math.round(track.scrollWidth / 2 / 45) + 's');
    });
  }

  function everySecond() {
    const now = new Date();
    const time = pad2(now.getHours()) + ':' + pad2(now.getMinutes()) + ':' + pad2(now.getSeconds());
    document.querySelectorAll('.clock').forEach((clock) => { clock.textContent = time; });

    // After midnight "today" moves on, so redraw everything that counts days.
    const newToday = startOfDay(now);
    if (newToday.getTime() !== today.getTime()) {
      today = newToday;
      renderTicker();
      route();
    }
    tickCountdown();
  }

  /* ---------- Start ---------- */

  Rae.init(byId('rae'));
  renderSidebar();
  renderTicker();
  route();
  everySecond();
  setInterval(everySecond, 1000);
  window.addEventListener('hashchange', route);
})();
