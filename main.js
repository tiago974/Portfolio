{
const $ = id => document.getElementById(id);

// Project details: the panel grows until the project fills the screen
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const text = (tag, value) => Object.assign(document.createElement(tag), { textContent: value });
function morph(from, to, change) {
  if (!document.startViewTransition || calm.matches) return change();
  from.style.viewTransitionName = 'project';
  const t = document.startViewTransition(() => { from.style.viewTransitionName = ''; change(); to.style.viewTransitionName = 'project'; });
  t.finished.finally(() => { to.style.viewTransitionName = ''; });
}
document.querySelectorAll('[data-open]').forEach(b => {
  const d = $(b.dataset.open), panel = b.closest('.panel'), full = d.classList.contains('full');
  b.addEventListener('click', () => full ? morph(panel, d, () => { d.showModal(); showTab(d.querySelector('[role=tab]').dataset.tab); }) : d.showModal());
  if (!full) return;
  const leave = e => { e.preventDefault(); morph(d, panel, () => d.close()); };
  d.querySelector('form').addEventListener('submit', leave);
  d.addEventListener('cancel', leave);
});
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

// A project opens like a workbook: one sheet at a time, with its tabs at the bottom
const formulas = { 'olas-try': '=PUBLISH(workshop, day)', 'olas-web': '=SHOW(website)', 'olas-before': '=FIND("clay", codes)', 'olas-planner': '=SHOW(planner)', 'olas-built': '=CONNECT(planner, website)',
  'loans-try': '=REGISTER(loan)', 'loans-screens': '=SHOW(system)', 'loans-built': '=SUM(payments)', 'store-try': '=PREPARE(order)', 'store-screens': '=SHOW(app)', 'store-built': '=CONNECT(sales, warehouse)',
  'lucky-try': '=ASK(Lucky)', 'lucky-built': '=CONNECT(agents)', 'moor-try': '=OPEN(boat)', 'moor-screens': '=SHOW(app)', 'moor-built': '=CONNECT(boat)', 'sites-screens': '=SHOW(websites)' };
function showTab(id) {
  const d = $(id).closest('dialog');
  d.querySelectorAll('.sheet').forEach(s => { s.hidden = s.id !== id; });
  d.querySelectorAll('[role=tab]').forEach(t => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
  d.querySelector('.cell span').textContent = formulas[id];
  $(id).scrollTop = 0;
  d.dispatchEvent(new CustomEvent('sheet', { detail: id }));
}
document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
document.querySelectorAll('[role=tablist]').forEach(list => list.addEventListener('keydown', e => {
  const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!move) return;
  const tabs = [...list.children], next = tabs[(tabs.indexOf(document.activeElement) + move + tabs.length) % tabs.length];
  next.focus(); next.click();
}));


$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText('tiagorohr2005@gmail.com'); $('copy').textContent = 'Email copied'; }
  catch { $('copy').textContent = 'Select the address above'; }
  setTimeout(() => $('copy').textContent = 'Copy email', 2500);
};

// On phones, one button lists every section
const every = $('every'), places = $('places');
places.append(...[...document.querySelectorAll('nav a')].map(a => a.cloneNode(true)));
const list = open => { places.hidden = !open; every.setAttribute('aria-expanded', open); every.lastChild.textContent = open ? 'Close' : 'All sections'; };
every.addEventListener('click', () => { list(places.hidden); if (!places.hidden) places.querySelector('[aria-current], a').focus({ preventScroll: true }); });
places.addEventListener('click', e => { if (e.target.closest('a')) list(false); });
addEventListener('pointerdown', e => { if (!places.hidden && !e.target.closest('#places, .dock')) list(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !places.hidden) { list(false); every.focus(); } });

// Mark the current section in the menu
const links = [...document.querySelectorAll('nav a, #places a')];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.hash === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}), { rootMargin: '-50% 0px -50% 0px' });
document.querySelectorAll('main > section').forEach(s => spy.observe(s));

// When a scroll by wheel, trackpad or finger ends between two sections, glide to the nearest one.
// It never holds the page: any new input stops the glide.
const REST = 170, LEAD = 0.38; // ms of silence, and how far (0 to 1) a scroll must get to count as moving on
let quiet = 0, glide = 0, byHand = false, touching = false, before = scrollY, heading = 1;
function zones() { // the scroll positions where each section reads well, as [from, to]
  const vh = innerHeight, max = document.documentElement.scrollHeight - vh, phone = innerWidth <= 820;
  const bar = document.querySelector('header').offsetHeight + 12, menu = vh - document.querySelector('nav').getBoundingClientRect().top;
  return [...document.querySelectorAll('main > section')].map(s => {
    const r = s.getBoundingClientRect(), top = r.top + scrollY, end = top + r.height - vh;
    let from = top, to = Math.max(top, end);
    if (s.id === 'top') to = from = 0;
    else if (s.id === 'contact') from = Math.min(top, to = max);
    else if (s.matches('.stop')) {
      from = to = phone ? end : top + (r.height - vh) / 2;
      const p = s.querySelector('.panel').getBoundingClientRect();
      if (p.height > vh - bar - menu) { from = Math.min(from, p.top + scrollY - bar); to = Math.max(to, p.bottom + scrollY - vh + menu + 12); }
    }
    return [from, to].map(y => Math.min(max, Math.max(0, y)));
  });
}
function stopGlide() { cancelAnimationFrame(glide); glide = 0; }
function settle() {
  if (!byHand || touching || calm.matches || document.querySelector('dialog[open]') || visualViewport?.scale > 1.01 || !getSelection().isCollapsed) return;
  byHand = false;
  const y = scrollY, all = zones(), i = all.findIndex(z => z[1] >= y - 1);
  if (i < 1 || all[i][0] <= y + 1) return; // already on a section
  const a = all[i - 1][1], b = all[i][0], goal = (y - a) / (b - a) > (heading > 0 ? LEAD : 1 - LEAD) ? b : a;
  const time = Math.min(750, 380 + Math.abs(goal - y) * 0.6), start = performance.now();
  const step = now => {
    const t = Math.min(1, Math.max(0, (now - start) / time)), e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    scrollTo({ top: y + (goal - y) * e, behavior: 'instant' });
    glide = t < 1 ? requestAnimationFrame(step) : 0;
  };
  glide = requestAnimationFrame(step);
}
const wait = () => { clearTimeout(quiet); quiet = setTimeout(settle, REST); };
const hand = () => { stopGlide(); byHand = true; wait(); };
addEventListener('wheel', e => { if (!e.ctrlKey) hand(); }, { passive: true });
addEventListener('touchstart', () => { touching = true; if (glide) hand(); }, { passive: true });
addEventListener('touchmove', e => { if (!e.target.closest('nav, .dock, #places')) byHand = true; }, { passive: true });
for (const type of ['touchend', 'touchcancel']) addEventListener(type, e => { touching = e.touches.length > 0; wait(); }, { passive: true });
for (const type of ['keydown', 'mousedown']) addEventListener(type, () => { stopGlide(); byHand = false; });
addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) { stopGlide(); byHand = false; } });
addEventListener('scroll', () => {
  if (scrollY !== before) heading = Math.sign(scrollY - before);
  before = scrollY;
  if (!glide) wait();
}, { passive: true });
}
