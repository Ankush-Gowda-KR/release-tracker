/* app.js: fills in the radio's display from the demo data.
   Step 1 shows the clock, the next release coming up ("next drop") and how
   many releases sit behind each preset button. The dial (step 2), the list
   and filters (step 3) and accounts (step 4) come later. */
(function () {
  'use strict';

  let today = startOfDay(new Date());
  const releases = buildDemoReleases(today); // step 4 swaps this for api.js

  const byId = (id) => document.getElementById(id);

  // Not out yet, and its date is today or later.
  function isUpcoming(release) {
    return release.status !== 'Released' && daysFromToday(release.date, today) >= 0;
  }

  // What each preset button counts. Step 3 turns these into filters.
  const PRESETS = {
    all: () => true,
    draft: (r) => r.status === 'Draft',
    review: (r) => r.status === 'In Review',
    scheduled: (r) => r.status === 'Scheduled',
    released: (r) => r.status === 'Released',
    upcoming: isUpcoming,
  };

  // "Mon 14 Dec"
  function formatDate(date) {
    return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function countdown(days) {
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return 'In ' + days + ' days';
  }

  function renderNextDrop() {
    const next = releases
      .filter(isUpcoming)
      .sort((a, b) => a.date.localeCompare(b.date))[0];

    if (!next) {
      byId('next-when').textContent = '';
      byId('next-title').textContent = 'Nothing scheduled';
      byId('next-artist').textContent = '';
      byId('next-genre').hidden = true;
      byId('next-date').textContent = '';
      return;
    }

    byId('next-when').textContent = countdown(daysFromToday(next.date, today));
    byId('next-title').textContent = next.title;
    byId('next-artist').textContent = next.artist;
    const genre = byId('next-genre');
    genre.hidden = false;
    genre.textContent = next.genre;
    genre.style.setProperty('--genre', GENRES[next.genre]);
    byId('next-date').textContent = formatDate(parseISODate(next.date));
  }

  function renderPresetCounts() {
    document.querySelectorAll('.preset').forEach((button) => {
      const matches = PRESETS[button.dataset.preset];
      button.querySelector('.preset__count').textContent = releases.filter(matches).length;
    });
  }

  // The clock in the display's corner. It checks every second but only
  // redraws when the minute changes.
  let shownTime = '';
  function renderClock() {
    const now = new Date();
    const time = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    if (time === shownTime) return;
    shownTime = time;

    const clock = byId('clock');
    clock.textContent = time;
    clock.dateTime = time;
    const date = byId('today-date');
    date.textContent = formatDate(now);
    date.dateTime = toISODate(now);

    // After midnight "today" moves on, so redo everything that counts days.
    const newToday = startOfDay(now);
    if (newToday.getTime() !== today.getTime()) {
      today = newToday;
      renderNextDrop();
      renderPresetCounts();
    }
  }

  // Presets work like real radio buttons: pressing one pops the others up.
  // For now they only light up; step 3 makes them filter the list.
  document.querySelector('.presets').addEventListener('click', (event) => {
    const pressed = event.target.closest('.preset');
    if (!pressed) return;
    document.querySelectorAll('.preset').forEach((button) => {
      button.setAttribute('aria-pressed', String(button === pressed));
    });
  });

  renderNextDrop();
  renderPresetCounts();
  renderClock();
  setInterval(renderClock, 1000);
})();
