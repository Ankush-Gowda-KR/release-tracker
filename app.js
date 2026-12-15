/* app.js: Release Radio. Reads the page from the address and draws it:
     #/                        the landing page (genres tumble as you scroll)
     #/radio                   the radio dashboard
     #/station/<id>            a station (genre)
     #/artist/<id>[/<release>] an artist, optionally with one release highlighted
     #/schedule[/<preset>]     every release, with search and filters (presets:
                               upcoming, past, mine or a station id)
   It also runs the live parts (clock, tuner, countdown, ticker, the tumbling
   pages) and tells Rae what to do on each page. */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canHover = window.matchMedia('(hover: hover)'); // false on phones
  let today = startOfDay(new Date());
  let releases = []; // loaded from api.js when the app starts

  const view = document.getElementById('view');
  const byId = (id) => document.getElementById(id);
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  /* ---------- Helpers ---------- */

  // Escape text before putting it into HTML, so a title can never inject markup.
  function esc(text) {
    return String(text).replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  const artistOf = (release) => artistById(release.artist);
  const stationOf = (release) => stationById(artistOf(release).station);
  const isOut = (release) => release.status === 'Released';
  const isUpcoming = (release) => !isOut(release); // not out yet, even if its date has passed
  const isOverdue = (release) => !isOut(release) && daysFromToday(release.date, today) < 0;
  const soonestFirst = (a, b) => a.date.localeCompare(b.date);
  const latestFirst = (a, b) => b.date.localeCompare(a.date);
  const releasesOn = (stationId) => releases.filter((r) => artistOf(r).station === stationId);
  const releasesBy = (artistId) => releases.filter((r) => r.artist === artistId);
  const artistsOn = (stationId) => ARTISTS.filter((a) => a.station === stationId);
  const nextDrop = (list) => list.filter((r) => isUpcoming(r) && !isOverdue(r)).sort(soonestFirst)[0];
  const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
  const tone = (status) => 'tone--' + status.toLowerCase().replace(' ', '-');
  const two = (n) => String(n).padStart(2, '0');

  // "Thu 17 Dec"
  function formatDate(isoDate) {
    return parseISODate(isoDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  // "in 3 days", or "overdue · 2 days ago" for a release that's late.
  const whenLabel = (release) => (isOverdue(release) ? 'overdue · ' : '') + whenText(release.date);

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
  const HIGH = 107.1;
  const freqToX = (freq) => ((freq - LOW) / (HIGH - LOW)) * 100;
  const xToFreq = (x) => LOW + (x / 100) * (HIGH - LOW);

  function bars(count) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `<i style="--d:${(0.45 + Math.random() * 0.8).toFixed(2)}s; --delay:-${Math.random().toFixed(2)}s"></i>`;
    }
    return html;
  }

  /* ---------- Generated artwork (SVG, no image files) ---------- */

  let artCount = 0; // gives each SVG gradient its own id

  // Cover art: soft blurred light in the release's colours with one bold
  // shape on top. The seed picks the colours, shape and layout, so each
  // release always gets the same cover.
  function coverArt(seedText, colour, label) {
    const random = seededRandom(hashText(seedText));
    const id = 'art' + ++artCount;
    const palette = [colour, '#ff4f8b', '#ffb547', '#9d8cff'].filter((c, i, all) => all.indexOf(c) === i);
    const pick = () => palette[Math.floor(random() * palette.length)];
    const blobs = [0, 1, 2].map((i) => `<circle cx="${(15 + random() * 70).toFixed(1)}" cy="${(15 + random() * 70).toFixed(1)}" r="${(26 + random() * 18).toFixed(1)}" fill="${i ? pick() : colour}" opacity="${(0.55 + random() * 0.35).toFixed(2)}"/>`).join('');
    const design = Math.floor(random() * 4);
    const ink = 'rgba(255,255,255,.9)';
    let shape = '';
    if (design === 0) shape = `<circle cx="50" cy="50" r="${(20 + random() * 10).toFixed(1)}" fill="none" stroke="${ink}" stroke-width="${(3 + random() * 4).toFixed(1)}"/>`;
    else if (design === 1) shape = `<path d="M22 72a28 28 0 0 1 56 0" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>`;
    else if (design === 2) shape = [0, 1, 2].map((i) => `<rect x="${30 + i * 15}" y="${(28 + random() * 22).toFixed(1)}" width="9" height="${(22 + random() * 24).toFixed(1)}" rx="4.5" fill="${ink}"/>`).join('');
    else shape = `<circle cx="${(35 + random() * 30).toFixed(1)}" cy="${(35 + random() * 30).toFixed(1)}" r="9" fill="${ink}"/>`;

    return `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="11"/></filter></defs>
      <rect width="100" height="100" fill="#120e1c"/>
      <g filter="url(#${id})">${blobs}</g>
      ${shape}
      ${label ? `<text x="7" y="93" font-family="Manrope, sans-serif" font-weight="700" font-size="6.5" fill="rgba(255,255,255,.8)">${esc(label)}</text>` : ''}
    </svg>`;
  }

  // A station's "cover": its colour and a design, with the genre and frequency on top.
  function stationArt(station) {
    return `<span class="art-wrap">${coverArt('station-' + station.id, station.color, '')}
      <span class="art-label"><b>${esc(station.name)}</b><small>${station.freq}</small></span></span>`;
  }

  // An artist's avatar: their initials on a soft gradient.
  function avatar(artist, colour) {
    const initials = artist.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
    const id = 'art' + ++artCount;
    return `<svg class="art art--round" viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${colour}"/><stop offset="1" stop-color="#2a1d45"/>
      </linearGradient></defs>
      <rect width="100" height="100" fill="url(#${id})"/>
      <text x="50" y="62" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="800" font-size="32" fill="#fff">${esc(initials)}</text>
    </svg>`;
  }

  const catalogue = (release) => `RR-${release.id.slice(1).padStart(3, '0')} · ${release.format.toUpperCase()}`;

  /* ---------- Pieces used on several pages ---------- */

  function releaseCard(release) {
    const station = stationOf(release);
    return `
      <a class="card reveal" href="#/artist/${release.artist}/${release.id}" data-release="${release.id}" data-perch="top" style="--c:${station.color}">
        <span class="card__art">${coverArt(release.id, station.color, catalogue(release))}</span>
        <span class="card__title">${esc(release.title)}</span>
        <span class="card__sub">${esc(artistOf(release).name)} · ${whenText(release.date)}</span>
        <span class="status ${tone(release.status)}">${release.status}</span>
      </a>`;
  }

  function artistCard(artist) {
    const station = stationById(artist.station);
    return `
      <a class="card card--artist reveal" href="#/artist/${artist.id}" data-artist="${artist.id}" data-perch="top" style="--c:${station.color}">
        <span class="card__art">${avatar(artist, station.color)}</span>
        <span class="card__title">${esc(artist.name)}</span>
        <span class="card__sub">Artist · ${esc(station.name)}</span>
      </a>`;
  }

  function shelf(title, cards, more) {
    return `
      <section class="shelf">
        ${sectionHead(title, more)}
        <div class="shelf__row">${cards.join('')}</div>
      </section>`;
  }

  // A section title, with a "See all" link to the schedule if it has one.
  function sectionHead(title, more) {
    if (!more) return `<h2 class="shelf__title reveal">${title}</h2>`;
    return `
      <div class="shelf__head reveal">
        <h2 class="shelf__title">${title}</h2>
        <a class="more-link" href="${more}" aria-label="See all: ${title}, on the schedule">See all</a>
      </div>`;
  }

  // A numbered list of releases, like a track list.
  function trackTable(list, caption, showArtist) {
    if (!list.length) return `<p class="empty">Nothing here yet.</p>`;
    const rows = list.map((r, i) => `
      <tr id="release-${r.id}" class="reveal" data-release="${r.id}">
        <td class="tracks__n">${two(i + 1)}</td>
        <td>
          ${showArtist
            ? `<a class="tracks__link" href="#/artist/${r.artist}/${r.id}"><span class="tracks__title">${esc(r.title)}</span><span class="tracks__artist">${esc(artistOf(r).name)}</span></a>`
            : `<span class="tracks__title">${esc(r.title)}</span>`}
          <span class="tracks__when-sm">${formatDate(r.date)} · ${whenLabel(r)}</span>
        </td>
        <td class="tracks__format">${esc(r.format)}</td>
        <td class="tracks__when">${formatDate(r.date)}<small>${whenLabel(r)}</small></td>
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
    return `<section class="hero ${extraClass}" data-perch="floor" data-perch-phone style="--c:${colour}"><div class="hero__body">${body}</div></section>`;
  }

  function countdown(release) {
    return `
      <div class="countdown" role="timer" aria-label="Time until ${esc(release.title)} drops" data-target="${release.date}">
        <span><b data-unit="d">00</b>days</span>
        <span><b data-unit="h">00</b>hrs</span>
        <span><b data-unit="m">00</b>min</span>
        <span><b data-unit="s">00</b>sec</span>
      </div>`;
  }

  // A play button for an artist's or a station's preview.
  function playButton(kind, id, label, text) {
    return `
      <button class="play" type="button" data-play="${kind}:${id}" aria-label="${esc(label)}" aria-pressed="false">
        <svg class="icon-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
        <svg class="icon-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>
        <span>${esc(text)}</span>
      </button>`;
  }

  function logoMark() {
    return `<svg class="logo__mark" viewBox="0 0 32 32" aria-hidden="true"><path d="M9 8v16l12-8z" fill="currentColor"/><path d="M23 8v16M3 16h6M21 16h8" stroke="currentColor" stroke-width="3"/></svg>`;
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
    if (page !== 'login') loginReturn = '';
    document.body.classList.toggle('is-landing', !page);
    if (!page) {
      leavePage = landingPage();
    } else if (page === 'radio') {
      leavePage = radioPage();
    } else if (page === 'schedule') {
      colour = '#9d8cff';
      leavePage = schedulePage(id);
    } else if (page === 'login') {
      loginPage();
    } else if (page === 'me') {
      const me = api.currentUser();
      if (!me) {
        location.replace('#/login'); // log in first
        return;
      }
      colour = stationById(artistById(me.artist).station).color;
      mePage(me);
    } else if (page === 'station' && stationById(id)) {
      colour = stationById(id).color;
      stationPage(stationById(id));
    } else if (page === 'artist' && artistById(id)) {
      colour = stationById(artistById(id).station).color;
      artistPage(artistById(id), releaseId);
    } else {
      notFoundPage();
    }

    markSidebar(page, page === 'station' ? id : page === 'artist' && artistById(id) ? artistById(id).station : '');
    view.classList.remove('view--enter');
    void view.offsetWidth; // restart the entry animation
    view.classList.add('view--enter');
    if (!releaseId) window.scrollTo(0, 0);

    fitTitle();
    if (document.fonts) document.fonts.ready.then(fitTitle); // again once the display font is in
    FX.attach(view.querySelector('.hero'), colour);
    FX.watchReveals(view);
    markPlayButtons();
    renderAuth();
    Rae.enter(view.querySelectorAll('[data-perch]'));
    if (releaseId) highlight(releaseId);
  }

  // A long word in a big header ("afternoon", "Bubblegum") can be wider than
  // the header's column on a phone, and the browser would break it mid-word.
  // Instead the header shrinks, a pixel at a time, until its longest word fits.
  function fitTitle() {
    const title = view.querySelector('.hero__title');
    if (!title) return;
    title.style.fontSize = '';
    title.style.overflowWrap = 'normal'; // let a too-long word stick out, so it can be measured
    let size = parseFloat(getComputedStyle(title).fontSize);
    while (title.scrollWidth > title.clientWidth + 1 && size > 18) {
      size -= 1;
      title.style.fontSize = size + 'px';
    }
    title.style.overflowWrap = ''; // and if one still can't fit at 18 px, break it after all
  }

  let fitTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(fitTitle, 150);
  });

  /* The landing page: an intro over the city, then the genres as a stack of
     pages that tumble away as you scroll, then a way into the radio. */
  function landingPage() {
    document.title = 'Release Radio · Release tracker';
    const next = nextDrop(releases);
    const upcoming = releases.filter(isUpcoming).length;

    view.innerHTML = `
      <header class="land-bar">
        <a class="logo" href="#/">${logoMark()}<span class="logo__words"><span class="logo__name">Release Radio</span><span class="logo__sub">Release tracker</span></span></a>
        <span class="land-bar__actions"><span class="auth-slot"></span><a class="button button--ghost" href="#/radio">Enter</a></span>
      </header>

      <section class="hero hero--landing" data-perch="floor" data-perch-phone data-perch-inset="58" style="--c:#ff2a8a">
        <div class="hero__body">
          <p class="hud">Live from the studio</p>
          <h1 class="land-title" data-keep-clear>Release <span class="accent">Radio</span></h1>
          <p class="land-sub">Every song the studio is making, on one dial: ${STATIONS.length} stations, ${ARTISTS.length} artists, ${upcoming} releases on the way.</p>
          <a class="button" href="#/radio">Enter the radio</a>
        </div>
        <p class="scroll-cue" aria-hidden="true"><span></span>Scroll to tune</p>
      </section>

      <section class="tumble" style="--count:${STATIONS.length}" aria-label="The stations">
        <div class="tumble__stage">
          <div class="tumble__hud" aria-hidden="true">
            <span class="tumble__freq" id="tumble-freq">${STATIONS[0].freq}</span>
            <span class="tumble__dial"><i id="tumble-needle"></i>${STATIONS.map((s) => `<b style="left:${freqToX(s.freq)}%; --c:${s.color}"></b>`).join('')}</span>
            <span class="tumble__count" id="tumble-count">01 / ${two(STATIONS.length)}</span>
          </div>
          ${STATIONS.map(genrePage).join('')}
        </div>
      </section>

      <section class="land-end" data-perch="floor" data-perch-phone data-perch-inset="14" style="--c:${next ? stationOf(next).color : '#ff2a8a'}">
        <div class="land-end__panel reveal">
          <p class="hud">Next drop${next ? ' · ' + esc(stationOf(next).name) : ''}</p>
          <h2 class="land-end__title">${next ? esc(next.title) : 'Nothing scheduled'}</h2>
          ${next ? `<p class="land-end__meta">${esc(artistOf(next).name)} · ${esc(next.format)} · ${formatDate(next.date)}</p>${countdown(next)}` : ''}
          <a class="button button--big" href="#/radio">Enter the radio</a>
        </div>
      </section>`;

    Rae.setLines(landingLines);
    tickCountdown();
    return startTumble();
  }

  function genrePage(station, index) {
    const artists = artistsOn(station.id);
    const list = releasesOn(station.id);
    const next = nextDrop(list);
    return `
      <article class="genre-page" data-perch="floor" data-perch-phone data-perch-inset="12" data-perch-x="0.84" data-index="${index}" style="--c:${station.color}; z-index:${STATIONS.length - index}">
        <span class="genre-page__art">${coverArt('genre-' + station.id, station.color, '')}</span>
        <span class="genre-page__ghost" aria-hidden="true">${esc(station.name)}</span>
        <div class="genre-page__body">
          <p class="hud">${two(index + 1)} / ${two(STATIONS.length)} · ${station.freq} FM</p>
          <h2 class="genre-page__name">${esc(station.name)}</h2>
          <p class="genre-page__tag">${esc(station.tagline)}</p>
          <ul class="genre-page__artists">${artists.map((a) => `<li>${avatar(a, station.color)}<span>${esc(a.name)}</span></li>`).join('')}</ul>
          <p class="genre-page__next">${next ? `Next: <b>${esc(next.title)}</b> · ${whenText(next.date)}` : 'Nothing scheduled yet'} · ${plural(list.length, 'release')}</p>
          <a class="button" href="#/station/${station.id}" data-station="${station.id}">Tune in to ${esc(station.name)}</a>
        </div>
      </article>`;
  }

  // Each page gets one screen of scrolling. While it's on top it lies flat;
  // as you scroll on, it tips back and falls away, and the next one rises.
  function startTumble() {
    if (reduceMotion.matches) return null; // CSS shows the pages as a plain list
    const section = view.querySelector('.tumble');
    const pages = [...section.querySelectorAll('.genre-page')];
    const needle = byId('tumble-needle');
    const freq = byId('tumble-freq');
    const count = byId('tumble-count');
    const first = freqToX(STATIONS[0].freq);
    const last = freqToX(STATIONS[STATIONS.length - 1].freq);
    let active = -1;
    let raeTimer = 0;
    let queued = false;

    function update() {
      queued = false;
      const r = section.getBoundingClientRect();
      const progress = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
      const f = progress * (pages.length - 1); // which page, as a decimal

      pages.forEach((page, i) => {
        const t = f - i; // below 0: still coming; 0 to 1: falling away
        const side = i % 2 ? -1 : 1;
        let transform;
        let opacity;
        if (t <= -1) {
          transform = 'translate3d(0, 8vh, -260px) scale(.86)';
          opacity = 0;
        } else if (t < 0) { // rising into place
          const k = t + 1;
          transform = `translate3d(0, ${((1 - k) * 8).toFixed(2)}vh, ${((k - 1) * 260).toFixed(1)}px) scale(${(0.86 + 0.14 * k).toFixed(3)})`;
          opacity = k;
        } else if (t < 1) { // tumbling away: tips back, spins a little, drops
          transform = `translate3d(${(side * t * 6).toFixed(2)}vw, ${(-t * 46).toFixed(2)}vh, ${(-t * 120).toFixed(1)}px) rotateX(${(t * 68).toFixed(1)}deg) rotateZ(${(side * t * 14).toFixed(1)}deg)`;
          opacity = 1 - t * t;
        } else {
          transform = 'translate3d(0, -60vh, -200px) rotateX(80deg)';
          opacity = 0;
        }
        page.style.transform = transform;
        page.style.opacity = opacity.toFixed(3);
        page.style.visibility = opacity < 0.02 ? 'hidden' : 'visible';
        page.classList.toggle('is-active', Math.abs(t) < 0.5);
      });

      // The little dial follows the scroll from station to station.
      const x = first + (f / (pages.length - 1)) * (last - first);
      needle.style.left = x + '%';
      freq.textContent = xToFreq(x).toFixed(1);

      const index = clamp(Math.round(f), 0, pages.length - 1);
      if (index !== active) {
        active = index;
        count.textContent = `${two(index + 1)} / ${two(pages.length)}`;
        clearTimeout(raeTimer);
        if (r.top <= 0 && r.bottom >= window.innerHeight) { // only while the stack is on screen
          raeTimer = setTimeout(() => {
            const s = STATIONS[index];
            Rae.visit(pages[index], `${s.freq} ${s.name}: ${s.tagline}`, 'cheer');
          }, 140);
        }
      }
    }

    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      clearTimeout(raeTimer);
    };
  }

  function radioPage() {
    document.title = 'Radio · Release Radio';
    const next = nextDrop(releases);
    const upcoming = releases.filter(isUpcoming).sort(soonestFirst);
    const fresh = releases.filter((r) => r.status === 'Released').sort(latestFirst);
    const spotlight = STATIONS.map((s) => artistsOn(s.id)[0]);

    view.innerHTML = `
      ${hero('#ff2a8a', `
        <p class="hud">${releases.length} releases on file</p>
        <h1 class="hero__title glitch" data-text="${greeting()}">${greeting()}</h1>
        <p class="hero__meta">${upcoming.length} releases on the way${next ? ' · next drop ' + whenText(next.date) : ''}</p>`)}
      <div class="page">
        <nav class="quick reveal" aria-label="Stations">${STATIONS.map(quickTile).join('')}${shuffleTile()}</nav>
        ${dropPanel(next)}
        ${tunerPanel()}
        ${shelf('Coming up', upcoming.slice(0, 6).map(releaseCard), '#/schedule/upcoming')}
        ${shelf('Fresh drops', fresh.slice(0, 6).map(releaseCard), '#/schedule/past')}
        ${shelf('Artists on air', spotlight.slice(0, 6).map(artistCard))}
      </div>`;

    Rae.setLines(radioLines);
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
    if (!next) return `<section class="panel drop reveal"><p class="hud">Next drop</p><p class="drop__title">Nothing scheduled</p></section>`;
    const station = stationOf(next);
    return `
      <section class="panel drop reveal" data-perch="top" style="--c:${station.color}" aria-labelledby="drop-title">
        <span class="drop__art">${coverArt(next.id, station.color, catalogue(next))}</span>
        <div class="drop__info">
          <p class="hud">Next drop · ${esc(station.name)}</p>
          <h2 class="drop__title" id="drop-title"><a href="#/artist/${next.artist}/${next.id}" data-release="${next.id}">${esc(next.title)}</a></h2>
          <p class="drop__meta">${esc(artistOf(next).name)} · ${esc(next.format)} · ${formatDate(next.date)}</p>
        </div>
        ${countdown(next)}
      </section>`;
  }

  function tunerPanel() {
    return `
      <section class="panel tuner-panel reveal" id="tuner-panel" data-perch="top" data-perch-x="0.5" aria-labelledby="tuner-title">
        <h2 class="tuner__title" id="tuner-title">Tune in</h2>
        <p class="tuner__readout" id="tuner-readout" aria-hidden="true">Scanning</p>
        <div class="tuner">
          <div class="tuner__track">
            ${[88, 92, 96, 100, 104].map((f) => `<span class="tuner__tick" style="left:${freqToX(f)}%" aria-hidden="true">${f}</span>`).join('')}
            ${STATIONS.map((s) => `
              <a class="tuner__station" href="#/station/${s.id}" data-station="${s.id}" style="left:${freqToX(s.freq)}%; --c:${s.color}"
                 aria-label="Tune to ${s.freq} ${esc(s.name)}">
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
          <p class="hud">Station ${two(index + 1)} · ${station.freq} FM</p>
          <h1 class="hero__title glitch" data-text="${esc(station.name)}">${esc(station.name)}</h1>
          <p class="hero__meta">${esc(station.tagline)} · ${plural(artists.length, 'artist')} · ${plural(list.length, 'release')}</p>
        </div>`, 'hero--media')}
      <div class="page" style="--c:${station.color}">
        <div class="actions reveal">
          ${playButton('station', station.id, `Play the ${station.name} station`, 'Play station')}
          <a class="seek" href="#/station/${prev.id}" style="--c:${prev.color}"><small>◀ Seek · ${prev.freq}</small>${esc(prev.name)}</a>
          <span class="viz" aria-hidden="true">${bars(28)}</span>
          <a class="seek seek--next" href="#/station/${next.id}" style="--c:${next.color}"><small>${next.freq} · Seek ▶</small>${esc(next.name)}</a>
        </div>
        ${shelf('Artists', artists.map(artistCard))}
        <section class="list-section">${sectionHead('Coming up', '#/schedule/' + station.id)}${trackTable(upcoming, `Coming up on ${station.name}`, true)}</section>
        <section class="list-section"><h2 class="shelf__title reveal">Already out</h2>${trackTable(past, `Already out on ${station.name}`, true)}</section>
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
          <p class="hud">Artist · <a href="#/station/${station.id}">${esc(station.name)} ${station.freq}</a></p>
          <h1 class="hero__title glitch" data-text="${esc(artist.name)}">${esc(artist.name)}</h1>
          <p class="hero__meta">${esc(artist.bio)} · ${upcoming.length} coming · ${past.length} out</p>
          <div class="hero__actions">${playButton('artist', artist.id, `Play a preview of ${artist.name}`, 'Play preview')}</div>
        </div>`, 'hero--media')}
      <div class="page" style="--c:${station.color}">
        <section class="list-section"><h2 class="shelf__title reveal">Coming up</h2>${trackTable(upcoming, `${artist.name}: coming up`, false)}</section>
        <section class="list-section"><h2 class="shelf__title reveal">Already out</h2>${trackTable(past, `${artist.name}: already out`, false)}</section>
        ${shelf('More on ' + esc(station.name), others.map(artistCard))}
      </div>`;

    Rae.setLines(() => artistLines(artist, station, upcoming, past)); // highlight() replaces these if the release exists
  }

  // Scrolls to one release on the artist page, flashes it, and sends Rae there.
  function highlight(releaseId) {
    const row = byId('release-' + releaseId);
    const release = releases.find((r) => r.id === releaseId);
    if (!row || !release) return;
    row.classList.add('is-in', 'is-highlighted');
    row.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    setTimeout(() => Rae.visit(row, `Here it is: ${release.title}, ${release.status.toLowerCase()}, ${whenText(release.date)}.`), 450);
    Rae.setLines(() => artistLines(artistOf(release), stationOf(release), [], []));
  }

  function notFoundPage() {
    document.title = 'Dead air · Release Radio';
    view.innerHTML = `
      ${hero('#ff2a8a', `
        <p class="hud">Error · no signal</p>
        <h1 class="hero__title glitch" data-text="Dead air">Dead air</h1>
        <p class="hero__meta">Nothing broadcasts on this frequency.</p>`)}
      <div class="page"><a class="button" href="#/radio" data-perch="top">Back to the radio</a></div>`;
    Rae.setLines(() => ["Dead air. That frequency doesn't exist.", 'Head back to the radio, I saved your spot.']);
  }

  // The sidebar's station list, drawn once; the current page is marked.
  function renderSidebar() {
    byId('side-stations').innerHTML = STATIONS.map((s) => `
      <li><a class="side-station" href="#/station/${s.id}" data-station="${s.id}" style="--c:${s.color}">
        <span class="side-station__art">${stationArt(s)}</span>
        <span class="side-station__text"><span class="side-station__name">${esc(s.name)}</span><span class="side-station__sub">${s.freq} FM · ${plural(artistsOn(s.id).length, 'artist')}</span></span>
        <span class="eq" aria-hidden="true">${bars(3)}</span>
      </a></li>`).join('');
  }

  function markSidebar(page, stationId) {
    document.querySelectorAll('.side-station').forEach((link) => {
      if (link.dataset.station === stationId) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    document.querySelectorAll('.side__home, .topnav__link').forEach((link) => {
      if (link.getAttribute('href') === '#/' + page) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  /* ---------- Accounts (step 4) ---------- */

  function loginPage() {
    document.title = 'Log in · Release Radio';
    const options = STATIONS.map((s) => `<option value="${s.id}">${esc(s.name)} · ${s.freq}</option>`).join('');
    // The password hashing needs a secure page (https or localhost). Over plain
    // http on the Wi-Fi the buttons say they're off, instead of doing nothing.
    const off = api.canHash ? '' : ' disabled aria-describedby="login-off"';
    const demos = api.demoUsers.map((demo) => {
      const artist = artistById(demo.artist);
      const station = stationById(artist.station);
      return `
        <button class="demo__btn" type="button" data-demo="${demo.email}" style="--c:${station.color}"${off}>
          ${avatar(artist, station.color)}
          <span><b>${esc(artist.name)}</b><small>${esc(station.name)} · log in with one tap</small></span>
        </button>`;
    }).join('');

    view.innerHTML = `
      ${hero('#ff4f8b', `
        <p class="hud">Artists' area</p>
        <h1 class="hero__title glitch">Log in</h1>
        <p class="hero__meta">Track your own releases. Accounts are a demo: they live only in this browser.</p>`)}
      <div class="page">
        ${api.canHash ? '' : `<p class="notice" id="login-off">Logging in is switched off on this page. Passwords are hashed with Web Crypto, which browsers only allow on https or localhost, and this is plain http over Wi-Fi. Open the https link to log in. Everything else works here.</p>`}
        <section class="auth panel reveal">
          <div class="auth__tabs" role="tablist" aria-label="Log in or sign up">
            <button type="button" role="tab" id="tab-login" aria-selected="true" aria-controls="login-form">Log in</button>
            <button type="button" role="tab" id="tab-signup" aria-selected="false" aria-controls="signup-form">Sign up</button>
          </div>
          <form class="auth__form" id="login-form" role="tabpanel" aria-labelledby="tab-login" novalidate>
            <label>Email <input name="email" type="email" autocomplete="username" required></label>
            <label>Password <input name="password" type="password" autocomplete="current-password" required></label>
            <p class="auth__error" role="alert"></p>
            <button class="button" type="submit"${off}>Log in</button>
          </form>
          <form class="auth__form" id="signup-form" role="tabpanel" aria-labelledby="tab-signup" hidden novalidate>
            <label>Artist name <input name="name" autocomplete="nickname" required></label>
            <label>Email <input name="email" type="email" autocomplete="email" required></label>
            <label>Password <span class="auth__hint">8+ characters</span><input name="password" type="password" autocomplete="new-password" minlength="8" required></label>
            <label>Your station <select name="station">${options}</select></label>
            <p class="auth__error" role="alert"></p>
            <button class="button" type="submit"${off}>Create account</button>
          </form>
        </section>
        <section class="reveal">
          <h2 class="shelf__title">Try a demo profile</h2>
          ${api.canHash ? '' : `<p class="demo__off">Off on plain http: open the https link to use these.</p>`}
          <div class="demo">${demos}</div>
        </section>
      </div>`;
    Rae.setLines(() => (api.canHash
      ? ['Log in to track your own releases.', "No account? Tap a demo profile and you're in."]
      : ['Logging in needs the https link. On plain http the browser blocks the password hashing.', 'Everything else works here: stations, previews and the schedule.']));
  }

  // A logged-in artist's own releases, to add, edit, delete and move along.
  function mePage(me) {
    const artist = artistById(me.artist);
    const station = stationById(artist.station);
    document.title = 'My releases · Release Radio';

    view.innerHTML = `
      ${hero(station.color, `
        <span class="hero__art hero__art--round">${avatar(artist, station.color)}</span>
        <div class="hero__text">
          <p class="hud">Logged in · ${esc(me.email)}</p>
          <h1 class="hero__title glitch">My releases</h1>
          <p class="hero__meta" id="mine-meta"></p>
          <div class="hero__actions">
            <button class="button" type="button" data-add>Add a release</button>
            ${playButton('artist', artist.id, `Play a preview of ${artist.name}`, 'Play preview')}
            <a class="button button--ghost" href="#/artist/${artist.id}">My public page</a>
          </div>
        </div>`, 'hero--media')}
      <div class="page" style="--c:${station.color}">
        <div class="sched-results" id="mine-results" tabindex="-1"></div>
        <p class="mine-foot">
          <a class="more-link" href="#/schedule/mine">See them on the full schedule</a>
          <button class="link-button" type="button" data-reset>Reset demo data</button>
        </p>
      </div>`;

    renderMine({ animate: true });
    Rae.setLines(() => mineLines(api.currentUser() || me));
  }

  // Draws the artist's releases with their step, Edit and Delete buttons.
  function renderMine({ animate = false, moved = '' } = {}) {
    const results = byId('mine-results');
    const me = api.currentUser();
    if (!results || !me) return;
    const artist = artistById(me.artist);
    const station = stationById(artist.station);
    const list = releasesBy(artist.id);
    const upcoming = list.filter(isUpcoming).sort(soonestFirst);
    const past = list.filter(isOut).sort(latestFirst);
    byId('mine-meta').textContent = `${artist.name} · ${station.name} ${station.freq} · ${upcoming.length} coming · ${past.length} out`;
    results.classList.toggle('is-quiet', !animate);
    results.innerHTML = list.length
      ? schedSection('Upcoming', 'soonest first', upcoming, me, moved, true) + schedSection('Past', 'latest first', past, me, moved, true)
      : `<div class="sched-empty">
          <b>No releases yet.</b>
          <p>Add your first one and it's on the radio straight away.</p>
          <button class="button" type="button" data-add>Add a release</button>
        </div>`;
  }

  // The "Log in" button, or who's logged in, in the sidebar and top bars.
  function renderAuth() {
    const me = api.currentUser();
    document.querySelectorAll('.auth-slot').forEach((slot) => {
      if (!me) {
        slot.innerHTML = `<a class="auth-link" href="#/login">Log in</a>`;
        return;
      }
      const artist = artistById(me.artist);
      const station = stationById(artist.station);
      slot.innerHTML = `
        <a class="auth-chip" href="#/me" aria-label="My releases, logged in as ${esc(me.name)}">${avatar(artist, station.color)}<span>${esc(me.name)}</span></a>
        <button class="auth-out" type="button" data-logout>Log out</button>`;
    });
  }

  let loginReturn = ''; // a page that sent you to log in, to go back to afterwards

  function afterLogin(me, isNew) {
    renderAuth();
    renderSidebar(); // a sign-up adds an artist to a station's count
    Rae.cheer(isNew ? `Welcome to the radio, ${me.name}!` : `Welcome back, ${me.name}!`);
    location.hash = loginReturn || '#/me';
    loginReturn = '';
  }

  // Runs a login or sign-up, with a busy button and an inline error.
  async function attempt(form, action) {
    const button = form.querySelector('[type="submit"]') || form;
    const error = form.querySelector('.auth__error');
    const label = button.textContent;
    const plain = !button.children.length; // demo buttons hold an avatar, so keep their content
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    if (plain) button.textContent = 'One moment…';
    if (error) error.textContent = '';
    try {
      await action();
    } catch (problem) {
      if (error) error.textContent = problem.message;
      else Rae.say(problem.message);
      button.disabled = false;
      button.removeAttribute('aria-busy');
      if (plain) button.textContent = label;
    }
  }

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (form.id === 'login-form') {
      event.preventDefault();
      attempt(form, async () => afterLogin(await api.logIn(form.email.value, form.password.value), false));
    } else if (form.getAttribute('id') === 'release-form') {
      event.preventDefault();
      const field = (name) => (form.elements[name] ? form.elements[name].value : '');
      attempt(form, async () => {
        const saved = await api.saveRelease({
          id: field('releaseId'), title: field('title'), format: field('format'),
          status: field('status'), date: field('date'), notes: field('notes'),
        }, today);
        const at = releases.findIndex((r) => r.id === saved.id);
        if (at >= 0) releases[at] = saved;
        else releases.push(saved);
        closeSheet();
        releasesChanged(saved.id);
        Rae.cheer(at >= 0 ? `Saved: ${saved.title}.` : `${saved.title} is on the radio: ${saved.status.toLowerCase()}, ${whenText(saved.date)}.`);
      });
    } else if (form.id === 'signup-form') {
      event.preventDefault();
      attempt(form, async () => afterLogin(await api.signUp({
        name: form.name.value, email: form.email.value, password: form.password.value, station: form.station.value,
      }), true));
    }
  });

  document.addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"][aria-controls]');
    if (tab) {
      tab.parentElement.querySelectorAll('[role="tab"]').forEach((other) => {
        const on = other === tab;
        other.setAttribute('aria-selected', String(on));
        byId(other.getAttribute('aria-controls')).hidden = !on;
      });
      return;
    }
    const back = event.target.closest('[data-return]');
    if (back) loginReturn = back.dataset.return;
    const demo = event.target.closest('[data-demo]');
    if (demo) {
      const account = api.demoUsers.find((d) => d.email === demo.dataset.demo);
      attempt(demo, async () => afterLogin(await api.logIn(account.email, account.password), false));
      return;
    }
    if (event.target.closest('[data-logout]')) {
      api.logOut().then(() => {
        renderAuth();
        Rae.say('Logged out. Come back soon!');
        if (location.hash === '#/me') location.hash = '#/radio';
        else if (location.hash.startsWith('#/schedule')) route(); // hide the step buttons
      });
    }
  });

  /* ---------- The schedule (step 3): every release, filters, status steps ---------- */

  // What the schedule is filtered by. It stays while you browse; a preset
  // link (#/schedule/upcoming, /past, /mine or /<station>) starts afresh.
  const NO_FILTERS = { q: '', when: 'all', status: 'all', station: 'all', mine: false };
  const filters = { ...NO_FILTERS };
  const isFiltered = () => Object.keys(NO_FILTERS).some((key) => filters[key] !== NO_FILTERS[key]);
  const rowArt = new Map(); // each release's cover, drawn once and reused as the list redraws
  let filterLineTimer = 0;

  function applyPreset(preset) {
    Object.assign(filters, NO_FILTERS);
    if (preset === 'upcoming' || preset === 'past') filters.when = preset;
    else if (preset === 'mine') filters.mine = true;
    else if (stationById(preset)) filters.station = preset;
  }

  // Does a release pass the filters? withStatus = false leaves the status
  // filter out, so each status chip can show how many it would match.
  function passes(release, me, withStatus = true) {
    const q = filters.q.trim().toLowerCase();
    const station = stationOf(release);
    if (q && ![release.title, artistOf(release).name, station.name].some((text) => text.toLowerCase().includes(q))) return false;
    if (filters.when === 'upcoming' && !isUpcoming(release)) return false;
    if (filters.when === 'past' && !isOut(release)) return false;
    if (filters.station !== 'all' && station.id !== filters.station) return false;
    if (filters.mine && !(me && release.artist === me.artist)) return false;
    return !withStatus || filters.status === 'all' || release.status === filters.status;
  }

  // Escapes text and marks the part that matches the search. It works on the
  // plain text and escapes each piece, so a match can't split an &amp; apart.
  function marked(text) {
    const q = filters.q.trim().toLowerCase();
    const at = q ? text.toLowerCase().indexOf(q) : -1;
    if (at < 0) return esc(text);
    return `${esc(text.slice(0, at))}<mark>${esc(text.slice(at, at + q.length))}</mark>${esc(text.slice(at + q.length))}`;
  }

  function schedulePage(preset) {
    const me = api.currentUser();
    if (preset) applyPreset(preset);
    if (!me) filters.mine = false;
    document.title = 'Schedule · Release Radio';
    const coming = releases.filter(isUpcoming).length;
    const chip = (filter, value, label, extra = '') =>
      `<button class="chip ${extra}" type="button" data-filter="${filter}" data-value="${value}" aria-pressed="false">${label}</button>`;

    view.innerHTML = `
      ${hero('#9d8cff', `
        <p class="hud">The tracker · ${releases.length} releases on file</p>
        <h1 class="hero__title glitch" data-text="Schedule">Schedule</h1>
        <p class="hero__meta">${coming} upcoming · ${releases.length - coming} out · Draft → In Review → Scheduled → Released</p>`, 'hero--schedule')}
      <div class="page">
        <section class="panel sched-tools reveal" aria-label="Search and filters" data-perch="top">
          <label class="search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
            <span class="sr-only">Search releases</span>
            <input id="sched-q" type="search" placeholder="Search title, artist, genre" autocomplete="off" spellcheck="false">
          </label>
          <div class="sched-tools__row">
            <div class="seg" role="group" aria-label="Upcoming or past">
              ${[['all', 'All'], ['upcoming', 'Upcoming'], ['past', 'Past']].map(([value, label]) =>
                `<button type="button" data-filter="when" data-value="${value}" aria-pressed="false">${label}</button>`).join('')}
            </div>
            <label class="pick">
              <span class="sr-only">Station</span>
              <select id="sched-station">
                <option value="all">All stations</option>
                ${STATIONS.map((s) => `<option value="${s.id}">${esc(s.name)} · ${s.freq}</option>`).join('')}
              </select>
            </label>
            ${me ? chip('mine', 'mine', 'Only mine', 'chip--mine') : ''}
          </div>
          <div class="chips" role="group" aria-label="Status">
            ${chip('status', 'all', 'All <b></b>')}${STATUSES.map((s) => chip('status', s, `${s} <b></b>`, tone(s))).join('')}
          </div>
          <p class="sched-tools__foot">
            <span id="sched-count" aria-live="polite"></span>
            <span class="sched-tools__links">
              <button class="link-button" type="button" data-clear>Clear filters</button>
              <button class="link-button" type="button" data-reset>Reset demo data</button>
            </span>
          </p>
        </section>
        ${me ? '' : `
        <p class="hint reveal">Each artist moves their own releases along, one step at a time.
          <a class="button button--ghost" href="#/login" data-return="#/schedule">Log in as a demo artist</a></p>`}
        <div class="sched-results" id="sched-results" tabindex="-1"></div>
      </div>`;

    syncControls();
    renderSchedule({ animate: true });
    Rae.setLines(scheduleLines);
    return () => clearTimeout(filterLineTimer);
  }

  // Makes the controls show the filters (after a preset, or Clear).
  function syncControls() {
    const input = byId('sched-q');
    if (input && input.value !== filters.q) input.value = filters.q;
    const select = byId('sched-station');
    if (select) select.value = filters.station;
    view.querySelectorAll('[data-filter]').forEach((button) => {
      const { filter, value } = button.dataset;
      button.setAttribute('aria-pressed', String(filter === 'mine' ? filters.mine : filters[filter] === value));
    });
  }

  // Draws the matching releases, split into Upcoming and Past, and returns them.
  function renderSchedule({ animate = false, moved = '' } = {}) {
    const results = byId('sched-results');
    if (!results) return [];
    const me = api.currentUser();
    const pool = releases.filter((r) => passes(r, me, false));
    const shown = pool.filter((r) => filters.status === 'all' || r.status === filters.status);

    view.querySelectorAll('[data-filter="status"]').forEach((chip) => {
      const value = chip.dataset.value;
      chip.querySelector('b').textContent = value === 'all' ? pool.length : pool.filter((r) => r.status === value).length;
    });
    byId('sched-count').textContent = `Showing ${shown.length} of ${plural(releases.length, 'release')}`;
    view.querySelector('.sched-tools [data-clear]').hidden = !isFiltered();

    const upcoming = shown.filter(isUpcoming).sort(soonestFirst);
    const past = shown.filter(isOut).sort(latestFirst);
    results.classList.toggle('is-quiet', !animate); // no entrance while you type
    results.innerHTML = shown.length
      ? schedSection('Upcoming', 'soonest first', upcoming, me, moved) + schedSection('Past', 'latest first', past, me, moved)
      : `<div class="sched-empty">
          <b>No releases match.</b>
          <p>Try another search, or clear the filters.</p>
          <button class="button button--ghost" type="button" data-clear>Clear filters</button>
        </div>`;
    return shown;
  }

  function schedSection(title, order, list, me, moved, manage = false) {
    if (!list.length) return '';
    return `
      <section class="sched-section" aria-label="${title}">
        <h2 class="sched-section__title">${title} <small>${plural(list.length, 'release')} · ${order}</small></h2>
        <ol class="sched">${list.map((r, i) => schedRow(r, me, i, moved, manage)).join('')}</ol>
      </section>`;
  }

  // One release: cover, title, artist, station, format, date, status and its
  // step along the pipeline, plus the next-step button if it's yours. On My
  // releases (manage) it also gets its notes, Edit and Delete.
  function schedRow(release, me, index, moved, manage = false) {
    const text = manage ? esc : marked; // search highlights only on the schedule
    const station = stationOf(release);
    const step = STATUSES.indexOf(release.status);
    const next = api.nextStatus(release.status);
    const mine = Boolean(me && release.artist === me.artist);
    if (!rowArt.has(release.id)) rowArt.set(release.id, coverArt(release.id, station.color, ''));
    const button = mine && next
      ? `<button class="step-btn ${tone(next)}" type="button" data-advance="${release.id}" aria-label="Move ${esc(release.title)} to ${next}">${next === 'Released' ? 'Release now' : '→ ' + next}</button>`
      : '';
    const tools = manage && mine ? `
          <button class="tool-btn" type="button" data-edit="${release.id}" aria-label="Edit ${esc(release.title)}">Edit</button>
          <button class="tool-btn tool-btn--danger" type="button" data-delete="${release.id}" aria-label="Delete ${esc(release.title)}">Delete</button>` : '';
    return `
      <li class="sched-row${manage ? ' sched-row--manage' : ''}${mine ? ' is-mine' : ''}${release.id === moved ? ' is-moved' : ''}" data-release="${release.id}" style="--c:${station.color}; --i:${Math.min(index, 10)}">
        <a class="sched-row__main" href="#/artist/${release.artist}/${release.id}">
          <span class="sched-row__art">${rowArt.get(release.id)}</span>
          <span class="sched-row__text">
            <span class="sched-row__title">${text(release.title)}</span>
            <span class="sched-row__sub">${text(artistOf(release).name)} · <span class="sched-row__station">${text(station.name)}</span> · ${esc(release.format)}</span>${manage && release.notes ? `
            <span class="sched-row__notes">${esc(release.notes)}</span>` : ''}
          </span>
        </a>
        <span class="sched-row__when">${formatDate(release.date)}<small${isOverdue(release) ? ' class="is-late"' : ''}>${whenLabel(release)}</small></span>
        <span class="sched-row__status">
          <span class="status ${tone(release.status)}">${release.status}</span>
          <span class="pipe ${tone(release.status)}" role="img" aria-label="Step ${step + 1} of ${STATUSES.length}">${STATUSES.map((s, i) =>
            `<i${i < step ? ' class="is-done"' : i === step ? ' class="is-done is-now"' : ''}></i>`).join('')}</span>
        </span>${button || tools ? `
        <span class="sched-row__act">${button}${tools}</span>` : ''}
      </li>`;
  }

  function filtersChanged(animate) {
    syncControls();
    const shown = renderSchedule({ animate });
    if (animate) {
      const results = byId('sched-results');
      results.classList.remove('is-swapping');
      void results.offsetWidth; // restart the fade-in
      results.classList.add('is-swapping');
    }
    clearTimeout(filterLineTimer); // Rae sums up once you stop typing or clicking
    filterLineTimer = setTimeout(() => Rae.say(filterLine(shown)), 700);
  }

  function filterLine(shown) {
    if (!shown.length) return 'Nothing on the dial for that. Clear a filter and try again.';
    const what = shown.length === 1 ? '1 release matches' : `${shown.length} releases match`;
    const soonest = shown.filter((r) => isUpcoming(r) && !isOverdue(r)).sort(soonestFirst)[0];
    return soonest ? `${what}. Soonest: ${soonest.title}, ${whenText(soonest.date)}.` : `${what}.`;
  }

  // The next-step button: the backend checks it's yours and saves it, then
  // the schedule, the ticker and Rae's lines all use the new status.
  async function advance(button) {
    const id = button.dataset.advance;
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
      const updated = await api.advanceStatus(id, today);
      const at = releases.findIndex((r) => r.id === id);
      if (at >= 0) releases[at] = updated;
      releasesChanged(id);
      const row = view.querySelector(`.sched-row[data-release="${id}"]`);
      const focusTo = row ? row.querySelector('[data-advance]') || row.querySelector('a') : byId('sched-results');
      if (focusTo) focusTo.focus({ preventScroll: true }); // keyboard users keep their place
      if (row && updated.status === 'Released') row.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      Rae.cheer(advanceLine(updated));
    } catch (problem) {
      button.disabled = false;
      button.removeAttribute('aria-busy');
      Rae.say(problem.message);
    }
  }

  // A release changed: redraw whichever list is on screen, and the ticker.
  // Every other page draws from the same list when you open it.
  function releasesChanged(moved = '') {
    renderTicker();
    if (byId('sched-results')) renderSchedule({ moved });
    if (byId('mine-results')) renderMine({ moved });
  }

  function advanceLine(release) {
    if (release.status === 'In Review') return `${release.title} is in review. Fingers crossed!`;
    if (release.status === 'Scheduled') return `${release.title} is scheduled for ${formatDate(release.date)}, ${whenText(release.date)}.`;
    return `${release.title} is out now! It's moved to Past.`;
  }

  // The schedule's controls. The page is redrawn on each visit, so listen on the view.
  view.addEventListener('input', (event) => {
    if (event.target.id !== 'sched-q') return;
    filters.q = event.target.value;
    filtersChanged(false);
  });

  view.addEventListener('change', (event) => {
    if (event.target.id !== 'sched-station') return;
    filters.station = event.target.value;
    filtersChanged(true);
  });

  view.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter], [data-clear], [data-advance]');
    if (!button) return;
    if (button.dataset.advance) {
      advance(button);
      return;
    }
    const { filter, value } = button.dataset;
    if (button.hasAttribute('data-clear')) Object.assign(filters, NO_FILTERS);
    else if (filter === 'mine') filters.mine = !filters.mine;
    else if (filter === 'status' && value !== 'all' && filters.status === value) filters.status = 'all'; // tap again to undo
    else filters[filter] = value;
    filtersChanged(true);
  });

  /* ---------- Add, edit, delete and reset (step 5) ---------- */

  const sheet = byId('sheet'); // a <dialog>: it keeps focus inside and closes on Esc
  let sheetOpener = null;      // the button that opened it, to give focus back to
  let pendingConfirm = null;   // what a confirmation's main button will do

  function openSheet(html, opener, colour = '#9d8cff') {
    sheet.innerHTML = html;
    sheet.style.setProperty('--c', colour);
    sheetOpener = opener || document.activeElement;
    if (!sheet.open) sheet.showModal();
  }

  function closeSheet() {
    if (sheet.open) sheet.close();
  }

  sheet.addEventListener('close', () => {
    sheet.innerHTML = '';
    pendingConfirm = null;
    if (sheetOpener && sheetOpener.isConnected) sheetOpener.focus({ preventScroll: true });
    sheetOpener = null;
  });
  sheet.addEventListener('click', (event) => { // a tap on the dimmed backdrop closes it
    if (event.target === sheet) closeSheet();
  });

  // The add / edit form. The station comes from the artist, so it isn't asked.
  // (No field is named "id": a form control called id would hide form.id.)
  function releaseForm(release) {
    const me = api.currentUser();
    const artist = artistById(me.artist);
    const station = stationById(artist.station);
    const value = release || { title: '', format: 'Single', status: 'Draft', date: toISODate(addDays(today, 30)), notes: '' };
    const options = (list, chosen) => list.map((item) => `<option${item === chosen ? ' selected' : ''}>${item}</option>`).join('');
    return `
      <form class="auth__form sheet__form" id="release-form" novalidate>
        <h2 class="sheet__title" id="sheet-title">${release ? 'Edit release' : 'Add a release'}</h2>
        <p class="sheet__sub">${esc(artist.name)} · ${esc(station.name)} ${station.freq}</p>
        ${release ? `<input type="hidden" name="releaseId" value="${release.id}">` : ''}
        <label>Title <input name="title" maxlength="80" autocomplete="off" required value="${esc(value.title)}"></label>
        <div class="sheet__row">
          <label>Format <select name="format">${options(FORMATS, value.format)}</select></label>
          <label>Status <select name="status">${options(STATUSES, value.status)}</select></label>
        </div>
        <label>Release date <input name="date" type="date" required value="${value.date}"></label>
        <label>Notes, if any <textarea name="notes" rows="3" maxlength="200">${esc(value.notes || '')}</textarea></label>
        <p class="auth__error" role="alert"></p>
        <div class="sheet__actions">
          <button class="button" type="submit">${release ? 'Save changes' : 'Add release'}</button>
          <button class="button button--ghost" type="button" data-sheet-close>Cancel</button>
        </div>
      </form>`;
  }

  // A yes/no question before something that can't be undone. Cancel gets
  // the focus, so pressing Enter by reflex doesn't delete anything.
  function confirmSheet({ title, text, yes, action }, opener) {
    openSheet(`
      <div class="sheet__confirm">
        <h2 class="sheet__title" id="sheet-title">${title}</h2>
        <p class="sheet__text">${text}</p>
        <p class="auth__error" role="alert"></p>
        <div class="sheet__actions">
          <button class="button button--danger" type="button" data-confirm>${yes}</button>
          <button class="button button--ghost" type="button" data-sheet-close autofocus>Cancel</button>
        </div>
      </div>`, opener, '#ff3b6b');
    pendingConfirm = action;
  }

  async function runConfirm(button) {
    if (!pendingConfirm || button.disabled) return;
    const error = sheet.querySelector('.auth__error');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    try {
      await pendingConfirm();
      closeSheet();
    } catch (problem) {
      if (error) error.textContent = problem.message;
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  }

  const short = (text, max = 90) => (text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text);

  document.addEventListener('click', (event) => {
    const add = event.target.closest('[data-add]');
    const edit = event.target.closest('[data-edit]');
    const remove = event.target.closest('[data-delete]');
    const reset = event.target.closest('[data-reset]');
    const colour = () => stationById(artistById(api.currentUser().artist).station).color;
    if (add && api.currentUser()) {
      openSheet(releaseForm(null), add, colour());
    } else if (edit && api.currentUser()) {
      const release = releases.find((r) => r.id === edit.dataset.edit);
      if (release) openSheet(releaseForm(release), edit, colour());
    } else if (remove) {
      const release = releases.find((r) => r.id === remove.dataset.delete);
      if (!release) return;
      confirmSheet({
        title: `Delete “${esc(release.title)}”?`,
        text: "It disappears from the radio, the schedule and your page. This can't be undone.",
        yes: 'Delete',
        action: async () => {
          await api.deleteRelease(release.id);
          releases = releases.filter((r) => r.id !== release.id);
          rowArt.delete(release.id);
          releasesChanged();
          Rae.say(`${release.title} is off the radio.`);
        },
      }, remove);
    } else if (reset) {
      confirmSheet({
        title: 'Reset the demo data?',
        text: 'Every release, status change and sign-up in this browser goes back to how it started, and you’ll be logged out.',
        yes: 'Reset demo data',
        action: async () => {
          await api.resetDemo();
          sessionStorage.setItem('rr.flash', 'Demo data reset: everything is back to how it started.');
          history.replaceState(null, '', '#/radio');
          location.reload();
        },
      }, reset);
    } else if (event.target.closest('[data-sheet-close]')) {
      closeSheet();
    } else if (event.target.closest('[data-confirm]')) {
      runConfirm(event.target.closest('[data-confirm]'));
    }
  });

  /* ---------- Rae's lines, built from the live data ---------- */

  function landingLines() {
    const next = nextDrop(releases);
    return [
      "Welcome to Release Radio. I'm Rae, your host. Scroll down and I'll take you through the stations.",
      next ? `Next drop: ${next.title} by ${artistOf(next).name}, ${whenText(next.date)}.` : 'No drops scheduled. Suspiciously quiet.',
      `${STATIONS.length} stations, ${ARTISTS.length} artists. Every release, on one dial.`,
      'Forward bias only. Diodes never look back.',
    ];
  }

  function radioLines() {
    const next = nextDrop(releases);
    const thisWeek = releases.filter((r) => isUpcoming(r) && daysFromToday(r.date, today) >= 0 && daysFromToday(r.date, today) <= 7).length;
    const inReview = releases.filter((r) => r.status === 'In Review').length;
    const latest = releases.filter((r) => r.status === 'Released').sort(latestFirst)[0];
    const busiest = STATIONS
      .map((s) => ({ station: s, count: releasesOn(s.id).filter(isUpcoming).length }))
      .sort((a, b) => b.count - a.count)[0];
    return [
      `${greeting()}! ${canHover.matches ? "Hover anything and I'll run over." : 'Tap a station to tune in.'}`,
      next ? `Next drop: ${next.title} by ${artistOf(next).name}, ${whenText(next.date)}.` : 'No drops scheduled. Suspiciously quiet.',
      `${plural(thisWeek, 'drop')} landing this week.`,
      latest ? `Just out: ${latest.title} by ${artistOf(latest).name}.` : '',
      `${plural(inReview, 'release')} waiting in review.`,
      `${busiest.station.name} is the busiest station: ${busiest.count} drops coming.`,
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

  function mineLines(me) {
    const artist = artistById(me.artist);
    const station = stationById(artist.station);
    const list = releasesBy(artist.id);
    const next = nextDrop(list);
    return [
      `Welcome back, ${artist.name}! ${plural(list.filter(isUpcoming).length, 'release')} on the way.`,
      next ? `Your next drop: ${next.title}, ${whenText(next.date)}.` : 'Nothing scheduled yet. Add a release!',
      'Add, edit, delete or move your releases along. Every page sees it at once.',
      `You're on ${station.name} ${station.freq}.`,
    ];
  }

  function scheduleLines() {
    const me = api.currentUser();
    const count = (status) => releases.filter((r) => r.status === status).length;
    const late = releases.filter(isOverdue).length;
    const next = nextDrop(releases);
    return [
      `The whole schedule: ${count('Draft')} drafts, ${count('In Review')} in review, ${count('Scheduled')} scheduled, ${count('Released')} out.`,
      next ? `Next drop: ${next.title} by ${artistOf(next).name}, ${whenText(next.date)}.` : 'No drops scheduled. Suspiciously quiet.',
      late ? `${plural(late, 'release')} overdue. Someone check the mix.` : '',
      me ? `Your releases have a next-step button, ${me.name}. One tap moves them along.` : 'Log in as an artist to move your own releases along.',
      'Search by title, artist or genre, or filter by status and station.',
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
      return `${r.title} by ${artistOf(r).name}: ${r.status.toLowerCase()}, ${whenText(r.date)}.${r.notes ? ' ' + short(r.notes) : ''}`;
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
    if (!el || el === hovered || !view.contains(el) || el.closest('.genre-page')) return;
    hovered = el;
    clearTimeout(hoverTimer);
    // In long lists (track lists, the schedule) she reads out the row you
    // rest on, notes and all, from where she stands, instead of running to
    // every row the mouse passes.
    const inList = Boolean(el.closest('tr, .sched'));
    hoverTimer = setTimeout(() => {
      if (inList) {
        Rae.say(hoverLine(el));
        return;
      }
      const panel = el.closest('.tuner-panel');
      if (panel) { // on the tuner she walks along the panel to the station
        const p = panel.getBoundingClientRect();
        const m = el.getBoundingClientRect();
        Rae.visit(panel, hoverLine(el), 'wave', (m.left + m.width / 2 - p.left) / p.width);
      } else {
        Rae.visit(el.closest('[data-perch]') || el, hoverLine(el));
      }
    }, inList ? 450 : 170);
  }

  view.addEventListener('pointerover', reactTo);
  view.addEventListener('focusin', reactTo);

  /* ---------- Listening (step 2) ---------- */

  // What a play button plays: an artist's preview, or a station mix.
  function trackFor(key) {
    const [kind, id] = key.split(':');
    if (kind === 'artist') {
      const artist = artistById(id);
      const station = stationById(artist.station);
      return { id: key, title: artist.name, subtitle: `${station.name} ${station.freq} · preview`, style: station.id, seed: artist.id, colour: station.color, art: avatar(artist, station.color) };
    }
    const station = stationById(id);
    return { id: key, title: `${station.name} ${station.freq}`, subtitle: 'Station mix · preview', style: station.id, seed: 'station-' + station.id, colour: station.color, art: stationArt(station) };
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-play]');
    if (!button) return;
    const key = button.dataset.play;
    if (Player.current && Player.current.id === key) Player.toggle();
    else Player.play(trackFor(key));
  });

  byId('player-toggle').addEventListener('click', () => Player.toggle());
  byId('player-close').addEventListener('click', () => Player.stop());

  // Keeps the bar, the play buttons and Rae in step with the player.
  function showPlayer({ track, playing, bpm }) {
    const bar = byId('player');
    bar.hidden = !track;
    document.body.classList.toggle('has-player', Boolean(track));
    if (track) {
      bar.style.setProperty('--c', track.colour);
      byId('player-art').innerHTML = track.art;
      byId('player-title').textContent = track.title;
      byId('player-sub').textContent = track.subtitle;
      byId('player-toggle').setAttribute('aria-label', playing ? 'Pause' : 'Play');
      bar.classList.toggle('is-playing', playing);
    }
    markPlayButtons();
    if (!playing) { // the station bars go back to their own bounce
      view.querySelectorAll('.viz.is-live').forEach((viz) => {
        viz.classList.remove('is-live');
        viz.querySelectorAll('i').forEach((bar) => { bar.style.transform = ''; });
      });
    }
    Rae.dance(playing, bpm);
    if (playing && track && track.id !== lastAnnounced) {
      lastAnnounced = track.id;
      Rae.say(`Now playing: ${track.title}. ${bpm} BPM, I can't stand still.`);
    }
    if (!playing) lastAnnounced = '';
  }
  let lastAnnounced = '';

  function markPlayButtons() {
    view.querySelectorAll('[data-play]').forEach((button) => {
      const on = Boolean(Player.playing && Player.current && Player.current.id === button.dataset.play);
      button.setAttribute('aria-pressed', String(on));
      button.querySelector('span').textContent = on ? 'Pause' : button.dataset.play.startsWith('artist') ? 'Play preview' : 'Play station';
    });
  }

  Player.onChange(showPlayer);

  // The visualizer in the bar, and the station's bars on its page, follow
  // the real sound while something plays.
  (function visualize() {
    requestAnimationFrame(visualize);
    if (!Player.playing) return;
    const levels = Player.levels();
    if (!levels) return;
    const canvas = byId('player-viz');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scale = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * scale)) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    const g = canvas.getContext('2d');
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, width, height);
    g.fillStyle = Player.current ? Player.current.colour : '#ff4f8b';
    const count = 24;
    const gap = 2;
    const barWidth = (width - gap * (count - 1)) / count;
    for (let i = 0; i < count; i++) {
      const h = Math.max(2, (levels[i] / 255) * height);
      g.fillRect(i * (barWidth + gap), height - h, barWidth, h);
    }
    const viz = view.querySelector('.viz');
    if (viz && Player.current && Player.current.style === (view.querySelector('[data-play^="station:"]') || {}).dataset?.play?.split(':')[1]) {
      viz.classList.add('is-live');
      viz.querySelectorAll('i').forEach((bar, i) => {
        bar.style.transform = `scaleY(${Math.max(0.08, levels[i % 32] / 255).toFixed(2)})`;
      });
    }
  })();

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
      .map((r) => ({ r, tag: isOverdue(r) ? 'Overdue' : whenText(r.date) }));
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

  // Each page starts at the top; don't let a reload jump back down the page.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  Rae.init(byId('rae'));
  api.loadArtists();
  api.init(); // creates the demo accounts in the background
  api.getReleases(today).then((list) => {
    releases = list;
    renderSidebar();
    renderTicker();
    route();
    const flash = sessionStorage.getItem('rr.flash'); // e.g. "Demo data reset", set before a reload
    if (flash) {
      sessionStorage.removeItem('rr.flash');
      setTimeout(() => Rae.cheer(flash), 1200);
    }
    everySecond();
    setInterval(everySecond, 1000);
    window.addEventListener('hashchange', route);
  });
})();
