// ============================================================
//  BEARWORK: the one million days counter
//  Update DOWNLOADS (and the assumptions) by hand; the page
//  works out the rest and explains it in "How we count".
// ============================================================

const COUNTER = {
  goal: 1000000,
  minutesPerDay: 480, // one 8-hour working day
  tools: [
    {
      name: 'Inbox sort',
      downloads: 0,         // update as downloads come in
      minutesSaved: 15,     // per working day, for someone who keeps using it
      workingDays: 230,     // one year of use per download
      stillUsing: 0.5,      // assume only half keep using it
    },
  ],
  businessDays: 0,          // days returned through business work
};

function daysReturned(c) {
  const fromTools = c.tools.reduce((sum, t) =>
    sum + (t.downloads * t.minutesSaved * t.workingDays * t.stillUsing) / c.minutesPerDay, 0);
  return Math.round(fromTools + c.businessDays);
}

const fmt = n => n.toLocaleString('en-GB');
const total = daysReturned(COUNTER);
const numEl = document.getElementById('days-returned');
const bar = document.getElementById('bar');
const fill = document.getElementById('bar-fill');

bar.setAttribute('aria-valuenow', total);
// keep a sliver visible so the bar reads as a bar even at the start
fill.style.width = Math.max((total / COUNTER.goal) * 100, 0.6) + '%';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (total === 0 || reduceMotion) {
  numEl.textContent = fmt(total);
} else {
  const start = performance.now();
  const step = now => {
    const p = Math.min((now - start) / 1400, 1);
    numEl.textContent = fmt(Math.round(total * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Spell out the assumptions in "How we count"
const list = document.getElementById('assumptions');
COUNTER.tools.forEach(t => {
  const perDownload = (t.minutesSaved * t.workingDays * t.stillUsing) / COUNTER.minutesPerDay;
  list.insertAdjacentHTML('beforeend', `
    <li><strong>${t.name}:</strong> ${t.minutesSaved} minutes a working day, for ${t.workingDays} working days (one year),
    and we assume only ${Math.round(t.stillUsing * 100)}% of people keep using it.
    That's about ${perDownload.toFixed(1)} days per download. Downloads so far: ${fmt(t.downloads)}.</li>`);
});
list.insertAdjacentHTML('beforeend', `
  <li><strong>Business work:</strong> days saved by client automations, measured with each client. So far: ${fmt(COUNTER.businessDays)}.</li>`);


// Gentler scrolling for in-page links. The browser's built-in smooth
// scroll can't be slowed down, so we animate it ourselves: about a second,
// a little longer for long jumps, easing in and out.
const reduceMotionScroll = window.matchMedia('(prefers-reduced-motion: reduce)');
const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

document.addEventListener('click', e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = link.getAttribute('href').slice(1);
  const target = id ? document.getElementById(id) : document.body;
  if (!target) return;
  e.preventDefault();

  const startY = window.scrollY;
  const endY = Math.min(
    target.getBoundingClientRect().top + startY,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const finish = () => {
    history.pushState(null, '', '#' + id);
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };

  if (reduceMotionScroll.matches) { window.scrollTo(0, endY); finish(); return; }

  const distance = endY - startY;
  const duration = Math.min(1600, Math.max(900, Math.abs(distance) * 0.45));
  const start = performance.now();
  const step = now => {
    const p = Math.min((now - start) / duration, 1);
    window.scrollTo(0, startY + distance * ease(p));
    if (p < 1) requestAnimationFrame(step); else finish();
  };
  requestAnimationFrame(step);
});
