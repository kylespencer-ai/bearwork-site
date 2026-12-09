// ============================================================
//  BEARWORK: the one million days counter
//  Downloads are counted automatically: each tool's file is
//  published as a GitHub release (see .github/workflows/
//  publish-downloads.yml), GitHub counts every download, and
//  this script reads those counts when the homepage loads.
//  Business days are still updated by hand.
// ============================================================

const REPO = 'kylespencer-ai/bearwork-site';

const COUNTER = {
  goal: 1000000,
  minutesPerDay: 480,       // one 8-hour working day
  tools: [
    {
      name: 'School Email Triage',
      asset: 'school-email-triage.zip', // file name in the GitHub releases
      downloads: 0,         // filled in from GitHub; stays 0 if GitHub can't be reached
      minutesSaved: 15,     // per working day, for someone who keeps using it
      workingDays: 230,     // one year of use per download
      stillUsing: 0.5,      // assume only half keep using it
    },
  ],
  businessDays: 0,          // days returned through business work (update by hand)
};

function daysReturned(c) {
  const fromTools = c.tools.reduce((sum, t) =>
    sum + (t.downloads * t.minutesSaved * t.workingDays * t.stillUsing) / c.minutesPerDay, 0);
  return Math.round(fromTools + c.businessDays);
}

const fmt = n => n.toLocaleString('en-GB');

// Total downloads per file name, across every release. Cached for ten
// minutes per visit so browsing around the site doesn't ask GitHub again.
async function fetchDownloads() {
  const key = 'bw-downloads';
  try {
    const cached = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (cached && Date.now() - cached.at < 10 * 60 * 1000) return cached.counts;
  } catch (_) { /* ignore */ }

  const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`,
    { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error('GitHub said ' + res.status);
  const counts = {};
  for (const release of await res.json()) {
    for (const a of release.assets || []) counts[a.name] = (counts[a.name] || 0) + a.download_count;
  }
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), counts })); } catch (_) { /* ignore */ }
  return counts;
}

function renderCounter(animate) {
  const total = daysReturned(COUNTER);
  const numEl = document.getElementById('days-returned');
  document.getElementById('bar').setAttribute('aria-valuenow', total);
  // keep a sliver visible so the bar reads as a bar even at the start
  document.getElementById('bar-fill').style.width = Math.max((total / COUNTER.goal) * 100, 0.6) + '%';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!animate || total === 0 || reduceMotion) { numEl.textContent = fmt(total); return; }
  const start = performance.now();
  const step = now => {
    const p = Math.min((now - start) / 1400, 1);
    numEl.textContent = fmt(Math.round(total * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function renderAssumptions() {
  const list = document.getElementById('assumptions');
  list.innerHTML = '';
  COUNTER.tools.forEach(t => {
    const perDownload = (t.minutesSaved * t.workingDays * t.stillUsing) / COUNTER.minutesPerDay;
    list.insertAdjacentHTML('beforeend', `
      <li><strong>${t.name}:</strong> ${t.minutesSaved} minutes a working day, for ${t.workingDays} working days (one year),
      and we assume only ${Math.round(t.stillUsing * 100)}% of people keep using it.
      That's about ${perDownload.toFixed(1)} days per download. Downloads so far: ${fmt(t.downloads)}.</li>`);
  });
  list.insertAdjacentHTML('beforeend', `
    <li><strong>Business work:</strong> days saved by client automations, measured with each client. So far: ${fmt(COUNTER.businessDays)}.</li>`);
}

// Counter and assumptions: homepage only
if (document.getElementById('days-returned')) {
  renderCounter(false);
  renderAssumptions();
  fetchDownloads()
    .then(counts => {
      COUNTER.tools.forEach(t => { if (t.asset in counts) t.downloads = counts[t.asset]; });
      renderCounter(true);
      renderAssumptions();
    })
    .catch(() => { /* GitHub unreachable: keep the numbers already shown */ });
}

// Gentler scrolling for in-page links. The browser's built-in smooth
// scroll can't be slowed down, and moving the page frame by frame in
// script judders on phones. So we jump to the section instantly, then
// glide the page into place with a CSS transform, which the phone's
// graphics hardware animates smoothly.
const reduceMotionScroll = window.matchMedia('(prefers-reduced-motion: reduce)');
let gliding = false;

document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = link.getAttribute('href').slice(1);
  const target = id ? document.getElementById(id) : document.body;
  if (!target || gliding) return;
  e.preventDefault();

  const page = document.body;
  const startY = window.scrollY;
  const endY = Math.round(Math.min(
    target.getBoundingClientRect().top + startY,
    document.documentElement.scrollHeight - window.innerHeight
  ));
  const distance = endY - startY;
  const finish = () => {
    history.pushState(null, '', '#' + id);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  window.scrollTo(0, endY);
  if (reduceMotionScroll.matches || Math.abs(distance) < 2) { finish(); return; }

  // Start where we were, visually, then slide to the new position.
  const duration = Math.min(2000, Math.max(1200, Math.abs(distance) * 0.6));
  gliding = true;
  page.style.willChange = 'transform';
  page.style.transition = 'none';
  page.style.transform = `translate3d(0, ${distance}px, 0)`;
  page.getBoundingClientRect(); // commit the starting position
  page.style.transition = `transform ${duration}ms cubic-bezier(.65, 0, .35, 1)`;
  page.style.transform = 'translate3d(0, 0, 0)';

  const done = () => {
    page.style.transition = page.style.transform = page.style.willChange = '';
    gliding = false;
    finish();
  };
  page.addEventListener('transitionend', function end(ev) {
    if (ev.target !== page) return;
    page.removeEventListener('transitionend', end);
    done();
  });
  setTimeout(() => { if (gliding) done(); }, duration + 200); // safety net
});
