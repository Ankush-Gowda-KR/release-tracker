/* app.js: Release Radio. Reads the page from the address (#/ for home,
   #/station/<id> for a station), draws it from the data, and runs the live
   parts: the clock, the tuner, the countdown, the ticker and Rae's lines. */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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

  // Position on the tuner (0–100 %) for a frequency, and back.
  const LOW = 87.5;
  const HIGH = 108.5;
  const freqToX = (freq) => ((freq - LOW) / (HIGH - LOW)) * 100;
  const xToFreq = (x) => LOW + (x / 100) * (HIGH - LOW);

  // A 7×7 mirrored pixel avatar, made from the artist's id, so it is the
  // same picture on every visit.
  function avatar(artist, colour) {
    const random = seededRandom(hashText(artist.id));
    let cells = '';
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 4; x++) {
        if (random() < 0.5) continue;
        cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
        if (x < 3) cells += `<rect x="${6 - x}" y="${y}" width="1" height="1"/>`;
      }
    }
    return `<svg class="avatar" viewBox="-1 -1 9 9" style="--c:${colour}" shape-rendering="crispEdges" aria-hidden="true"><g fill="currentColor">${cells}</g></svg>`;
  }

  function bars(count) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `<i style="--d:${(0.45 + Math.random() * 0.8).toFixed(2)}s; --delay:-${Math.random().toFixed(2)}s"></i>`;
    }
    return html;
  }

  /* ---------- Pages ---------- */

  let leavePage = null; // stops the current page's animations when you leave
  let aimNeedle = null; // set while the tuner is on screen
  let firstRoute = true;

  function route() {
    if (leavePage) leavePage();
    leavePage = null;
    aimNeedle = null;

    const hash = location.hash || '#/';
    const stationMatch = hash.match(/^#\/station\/([\w-]+)$/);
    if (hash === '#/' || hash === '#') leavePage = homePage();
    else if (stationMatch && stationById(stationMatch[1])) leavePage = stationPage(stationById(stationMatch[1]));
    else leavePage = notFoundPage();

    if (!firstRoute) {
      view.classList.remove('view--enter');
      void view.offsetWidth; // restart the entry animation
      view.classList.add('view--enter');
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true }); // screen readers start at the new page
    }
    firstRoute = false;
  }

  function homePage() {
    document.title = 'Release Radio · Release tracker';
    FX.setAccent('#ff2a8a');
    view.innerHTML = `
      ${dropPanel(nextDrop(releases))}
      <section class="panel tuner-panel" aria-labelledby="tuner-title">
        <div class="panel__head">
          <h2 class="title glitch" id="tuner-title" data-text="Tune in">Tune in</h2>
          <p class="tuner__readout" id="tuner-readout" aria-hidden="true">Scanning</p>
        </div>
        <div class="tuner">
          <div class="tuner__scale" aria-hidden="true">
            ${[88, 92, 96, 100, 104, 108].map((f) => `<span style="left:${freqToX(f)}%">${f}</span>`).join('')}
          </div>
          ${STATIONS.map(tunerMarker).join('')}
          <span class="tuner__needle" id="needle" aria-hidden="true"></span>
        </div>
      </section>
      <section aria-labelledby="stations-title">
        <h2 class="section-title" id="stations-title">Stations <span>${STATIONS.length} on air</span></h2>
        <div class="stations">${STATIONS.map(stationCard).join('')}</div>
      </section>`;
    Rae.setLines(homeLines);
    tickCountdown();
    return startTuner();
  }

  function dropPanel(next) {
    if (!next) {
      return `<section class="panel drop"><p class="drop__label">Next drop</p><p class="drop__title">Nothing scheduled</p></section>`;
    }
    const station = stationOf(next);
    return `
      <section class="panel drop" style="--c:${station.color}" aria-labelledby="drop-title">
        <div class="drop__info">
          <p class="drop__label">Next drop · ${esc(station.name)}</p>
          <h2 class="drop__title" id="drop-title"><a href="#/station/${station.id}">${esc(next.title)}</a></h2>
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

  function tunerMarker(station) {
    return `
      <a class="tuner__station" href="#/station/${station.id}" data-station="${station.id}"
         style="left:${freqToX(station.freq)}%; --c:${station.color}"
         aria-label="Tune to ${station.freq} ${esc(station.name)}, ${esc(station.genre)}">
        <span class="tuner__name">${esc(station.name)}</span>
        <span class="tuner__freq">${station.freq}</span>
      </a>`;
  }

  function stationCard(station) {
    const upcoming = releasesOn(station.id).filter(isUpcoming).length;
    return `
      <a class="station-card" href="#/station/${station.id}" data-station="${station.id}" style="--c:${station.color}">
        <span class="station-card__freq">${station.freq}<small>FM</small></span>
        <span class="station-card__body">
          <span class="station-card__name">${esc(station.name)}</span>
          <span class="station-card__genre">${esc(station.genre)} · ${esc(station.tagline)}</span>
          <span class="station-card__meta">${plural(artistsOn(station.id).length, 'artist')} · ${upcoming} upcoming</span>
        </span>
        <span class="eq" aria-hidden="true">${bars(5)}</span>
      </a>`;
  }

  function stationPage(station) {
    document.title = `${station.name} ${station.freq} · Release Radio`;
    FX.setAccent(station.color);
    const artists = artistsOn(station.id);
    const list = releasesOn(station.id);
    const upcoming = list.filter(isUpcoming).sort(soonestFirst);
    const past = list.filter((r) => !isUpcoming(r)).sort(latestFirst);
    const index = STATIONS.indexOf(station);
    const prev = STATIONS[(index + STATIONS.length - 1) % STATIONS.length];
    const next = STATIONS[(index + 1) % STATIONS.length];

    view.innerHTML = `
      <section class="station" style="--c:${station.color}" aria-labelledby="station-title">
        <a class="back" href="#/">← All stations</a>
        <header class="panel station-hero">
          <p class="station-hero__freq"><span>${station.freq}</span> FM</p>
          <h2 class="station-hero__name glitch" id="station-title" data-text="${esc(station.name)}">${esc(station.name)}</h2>
          <p class="station-hero__tag">${esc(station.genre)} · ${esc(station.tagline)}</p>
          <div class="viz" aria-hidden="true">${bars(32)}</div>
          <nav class="seek" aria-label="Other stations">
            <a href="#/station/${prev.id}" style="--c:${prev.color}"><small>◀ Seek ${prev.freq}</small>${esc(prev.name)}</a>
            <a href="#/station/${next.id}" style="--c:${next.color}"><small>${next.freq} Seek ▶</small>${esc(next.name)}</a>
          </nav>
        </header>

        <h3 class="section-title">Artists <span>${artists.length}</span></h3>
        <ul class="artists">${artists.map((a) => artistCard(a, station)).join('')}</ul>

        <h3 class="section-title">Coming up <span>${upcoming.length}</span></h3>
        ${scheduleList(upcoming, 'Nothing scheduled on this station yet.')}

        <h3 class="section-title">Already out <span>${past.length}</span></h3>
        ${scheduleList(past, 'Nothing released on this station yet.')}
      </section>`;
    Rae.setLines(() => stationLines(station, artists, upcoming, past));
    return null;
  }

  function artistCard(artist, station) {
    const list = releasesBy(artist.id);
    const out = list.filter((r) => r.status === 'Released').length;
    const coming = list.filter(isUpcoming).length;
    return `
      <li class="artist-card">
        ${avatar(artist, station.color)}
        <div>
          <p class="artist-card__name">${esc(artist.name)}</p>
          <p class="artist-card__bio">${esc(artist.bio)}</p>
          <p class="artist-card__stats">${out} out · ${coming} coming</p>
        </div>
      </li>`;
  }

  function scheduleList(list, emptyText) {
    if (!list.length) return `<p class="empty">${emptyText}</p>`;
    return `<ol class="schedule">${list.map((r) => `
      <li class="sched">
        <time class="sched__date" datetime="${r.date}">${formatDate(r.date)}</time>
        <div class="sched__main">
          <p class="sched__title">${esc(r.title)}</p>
          <p class="sched__sub">${esc(artistOf(r).name)} · ${esc(r.format)} · ${whenText(r.date)}</p>
        </div>
        <span class="status ${tone(r.status)}">${r.status}</span>
      </li>`).join('')}</ol>`;
  }

  function notFoundPage() {
    document.title = 'Dead air · Release Radio';
    FX.setAccent('#ff2a8a');
    view.innerHTML = `
      <section class="panel lost">
        <h2 class="title glitch" data-text="Dead air">Dead air</h2>
        <p>Nothing broadcasts on this frequency.</p>
        <a class="button" href="#/">Back to the stations</a>
      </section>`;
    Rae.setLines(() => ["Dead air. That frequency doesn't exist.", 'Head back to the stations, I saved your seat.']);
    return null;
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
      next ? `Next drop: ${next.title} by ${artistOf(next).name}, ${whenText(next.date)}.` : 'No drops scheduled. Suspiciously quiet.',
      `${plural(thisWeek, 'drop')} landing this week. Stay tuned.`,
      latest ? `Just out: ${latest.title} by ${artistOf(latest).name}.` : '',
      `${plural(inReview, 'release')} waiting in review.`,
      `${busiest.station.name} is the busiest station: ${busiest.count} drops coming.`,
      'Tap a station to tune in.',
      'Forward bias only. Diodes never look back.',
    ].filter(Boolean);
  }

  function stationLines(station, artists, upcoming, past) {
    const next = upcoming[0];
    const last = past[0];
    return [
      `You're on ${station.freq} ${station.name}: ${plural(artists.length, 'artist')}, ${upcoming.length} drops coming.`,
      next ? `Next on ${station.name}: ${next.title}, ${whenText(next.date)}.` : `Nothing scheduled on ${station.name} yet.`,
      last ? `Last out: ${last.title} by ${artistOf(last).name}, ${whenText(last.date)}.` : '',
      'Use the arrows to seek to the next station.',
    ].filter(Boolean);
  }

  /* ---------- The tuner ---------- */

  // The needle scans the band by itself. Hovering or focusing a station
  // (on the tuner or its card) pulls the needle to it.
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
      const near = STATIONS.find((s) => Math.abs(s.freq - freq) < 0.45);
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
  // Rae announces it, then the station page opens.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#/station/"]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const href = link.getAttribute('href');
    const station = stationById(href.slice('#/station/'.length));
    if (!station) return;
    event.preventDefault();
    if (location.hash === href) {
      route(); // already here: replay the page
      return;
    }
    Rae.say(`Tuning to ${station.freq} ${station.name}…`);
    if (reduceMotion.matches) {
      location.hash = href;
      return;
    }
    Rae.hop();
    FX.staticBurst();
    if (aimNeedle) aimNeedle(station.id, true);
    setTimeout(() => { location.hash = href; }, 450);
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
    byId('clock').textContent = pad2(now.getHours()) + ':' + pad2(now.getMinutes()) + ':' + pad2(now.getSeconds());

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

  FX.start();
  Rae.init(byId('rae-canvas'), byId('rae-text'), byId('rae'));
  renderTicker();
  route();
  everySecond();
  setInterval(everySecond, 1000);
  window.addEventListener('hashchange', route);
})();
