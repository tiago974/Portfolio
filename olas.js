{
// Olas Art: a small working copy of the planner and the website, sharing one list of workshops
const $ = id => document.getElementById(id);
const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
const act = (label, cls, fn) => { const b = el('button', cls, label); b.type = 'button'; b.onclick = fn; return b; };
const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 820px)');

const kinds = { w: 'Creative workshop', o: 'Open studio', e: 'Event' };
const N = '#042c50', O = '#feaa16', R = '#ff403f', T = '#2fc4b5', C = '#fbf5ef';
const art = { // one small picture per activity, in the studio's colors
  waves: `<rect width="120" height="80" fill="${O}"/><path d="M0 34q15-16 30 0t30 0 30 0 30 0v46H0z" fill="${T}"/><path d="M0 54q15-16 30 0t30 0 30 0 30 0v26H0z" fill="${N}"/><circle cx="92" cy="17" r="10" fill="${C}"/>`,
  clay: `<rect width="120" height="80" fill="${R}"/><path d="M44 18h32c-3 10 12 14 12 28 0 13-12 22-28 22S32 59 32 46c0-14 15-18 12-28z" fill="${C}"/><path d="M33 40h54M33 50h54" stroke="${N}" stroke-width="5"/>`,
  dots: `<rect width="120" height="80" fill="${N}"/>` + Array.from({ length: 40 }, (_, i) => `<circle cx="${9 + i % 8 * 14.6}" cy="${10 + (i / 8 | 0) * 15}" r="${2.5 + (i * 7) % 5}" fill="${[O, R, T, C][(i * 5 + (i / 8 | 0)) % 4]}"/>`).join(''),
  flower: `<rect width="120" height="80" fill="${T}"/><g transform="translate(60 34)">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse rx="9" ry="16" cy="-17" fill="${C}" transform="rotate(${a})"/>`).join('')}<circle r="9" fill="${O}"/></g><path d="M60 68v12" stroke="${N}" stroke-width="5"/>`,
  paper: `<rect width="120" height="80" fill="${C}"/><path d="M0 0l52 12-12 40L0 46z" fill="${R}"/><path d="M46 8l74-8v38l-60 10z" fill="${O}"/><path d="M0 50l58-6 8 36H0z" fill="${T}"/><path d="M62 44l58-8v44H72z" fill="${N}"/>`,
  face: `<rect width="120" height="80" fill="${O}"/><path d="M42 80V38a18 18 0 0 1 36 0v42z" fill="${C}"/><path d="M52 38q4-5 8 0M66 38q4-5 8 0M61 40v12h5M55 62q7 6 13 0" stroke="${N}" stroke-width="3" fill="none"/>`,
  easel: `<rect width="120" height="80" fill="${T}"/><path d="M46 80L58 6M74 80L62 6M38 56h44" stroke="${N}" stroke-width="5"/><rect x="36" y="16" width="48" height="36" fill="${C}"/><path d="M36 42q12-14 24-4t24-6v20H36z" fill="${R}"/><circle cx="72" cy="25" r="5" fill="${O}"/>`,
  night: `<rect width="120" height="80" fill="${N}"/><path d="M0 14q60 26 120 0" stroke="${C}" stroke-width="2" fill="none"/>${[14, 36, 60, 84, 106].map((x, i) => `<circle cx="${x}" cy="${[21, 27, 30, 27, 21][i]}" r="6" fill="${[O, R, T, O, R][i]}"/>`).join('')}<path d="M20 80v-12a10 10 0 0 1 20 0v12M50 80v-16a10 10 0 0 1 20 0v16M80 80v-12a10 10 0 0 1 20 0v12" fill="${C}"/>`,
};
const picture = name => { const s = el('span', 'art'); s.innerHTML = `<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art[name]}</svg>`; return s; };
const scene = a => { // the studio's own photo for the workshops
  if (a.kind !== 'w') return picture(a.pic);
  const img = el('img'); img.src = 'img/olas-table.webp'; img.alt = 'Three women painting and crafting together at a workshop table'; return el('span', 'photo', img, picture(a.pic));
};
const A = [
  ['waves', 'Watercolor waves', 'w', 'Watercolor', '10:00 AM', 45, 'Adults'],
  ['clay', 'Clay for families', 'w', 'Clay', '11:00 AM', 45, 'All ages'],
  ['dots', 'A night of dots', 'w', 'Dot art', '6:00 PM', 45, 'All ages'],
  ['flower', 'Wire flowers', 'w', 'Wire', '2:00 PM', 45, 'All ages'],
  ['paper', 'Paper shapes', 'w', 'Collage', '5:00 PM', 45, 'All ages'],
  ['face', 'Drawing faces', 'w', 'Drawing', '6:00 PM', 45, 'Adults'],
  ['easel', 'Paint at your pace', 'o', 'Open studio', '6:00 PM', 25, 'All ages'],
  ['night', 'Friends and paint', 'e', 'Event', '7:00 PM', 30, 'Adults'],
].map(([pic, name, kind, craft, time, price, ages]) => ({ pic, name, kind, craft, time, price, ages }));
const times = ['10:00 AM', '11:00 AM', '2:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'];
const MONTH = 'March 2027', BLANKS = 1, DAYS = 31, week = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const longDay = d => ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][(d + BLANKS - 1) % 7];

let list, picked, open, side, page, next, filter = 'all', fresh;
const add = (a, day, live = false, people = 0) => { const e = { id: next++, a, day, time: a.time, seats: 12, live, people }; list.push(e); return e; };
function start() {
  list = []; next = 1; picked = open = fresh = null; side = 'planner'; page = null;
  add(A[6], 2, true, 4); add(A[0], 6, true, 7); add(A[6], 9, true, 3); add(A[3], 13, true, 5); add(A[6], 16, true, 1); add(A[7], 19, false); add(A[6], 23, true, 0);
  $('log').replaceChildren(); $('oq').value = ''; filter = 'all';
  say('Database', 'The planner and the website are reading the same list of workshops.');
  draw();
}
function say(who, what) { const li = el('li', who.toLowerCase(), el('b', '', who), what); $('log').prepend(li); while ($('log').children.length > 7) $('log').lastChild.remove(); }

// Left: the activities, with search and filters
function drawLibrary() {
  const q = $('oq').value.trim().toLowerCase();
  const hits = A.filter(a => (filter === 'all' || a.kind === filter) && `${a.name} ${a.craft} ${a.ages} ${kinds[a.kind]}`.toLowerCase().includes(q));
  document.querySelectorAll('#ofilters button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === filter));
  $('olib').replaceChildren(...hits.map(a => {
    const b = act('', 'activity ' + a.kind, () => { if (dragged) return; picked = picked === a ? null : a; draw(); });
    b.append(picture(a.pic), el('span', 'what', el('b', '', a.name), `${a.craft}, $${a.price}`));
    b.setAttribute('aria-pressed', picked === a);
    b.addEventListener('pointerdown', e => grab(e, b, a.pic, a.name, day => place(a, day)));
    return b;
  }));
  if (!hits.length) $('olib').append(el('p', '', 'Nothing matches. Try “clay” or “adults”.'));
  $('ohint').textContent = picked ? `Now choose a day for “${picked.name}”.` : phone.matches ? 'Tap an activity, then tap a day.' : 'Drag an activity to a day.';
}
function place(a, day) {
  const e = add(a, day); picked = null; open = e; fresh = e.id;
  say('Planner', `${a.name} was added to March ${day}. It’s still a draft, so the public can’t see it.`);
  draw();
}

// Dragging with a mouse, a pen or a finger
let dragged = false;
function grab(e, from, pic, name, drop) {
  if (e.button) return;
  dragged = false;
  if (e.pointerType === 'touch') return; // on a phone a tap picks and a tap places, so scrolling keeps working
  const x = e.clientX, y = e.clientY; let ghost, day;
  const box = from.getBoundingClientRect();
  const move = m => {
    if (!ghost) {
      if (Math.hypot(m.clientX - x, m.clientY - y) < 6) return;
      dragged = true; ghost = el('div', 'ghost', picture(pic), el('b', '', name)); $('d-olas').append(ghost); from.classList.add('lifted');
    }
    ghost.style.translate = `${m.clientX - Math.min(x - box.left, 60)}px ${m.clientY - 30}px`;
    const hit = document.elementFromPoint(m.clientX, m.clientY)?.closest('#ocal [data-day]');
    if (hit !== day) { day?.classList.remove('over'); day = hit; day?.classList.add('over'); }
  };
  const end = u => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
    ghost?.remove(); from.classList.remove('lifted'); day?.classList.remove('over');
    if (ghost && day && u.type === 'pointerup') drop(+day.dataset.day);
    setTimeout(() => { dragged = false; });
  };
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
}

// The month, drawn for the teachers or for the public
function month(pub) {
  const grid = el('div', 'month');
  week.forEach(d => grid.append(el('span', 'dow', d)));
  for (let i = 0; i < BLANKS; i++) grid.append(el('span', 'day blank'));
  for (let d = 1; d <= DAYS; d++) {
    const cell = el('div', 'day', el('span', 'num', String(d)));
    cell.dataset.day = d;
    if (!pub && picked) { const b = act('Put it here', 'drop', () => place(picked, d)); b.setAttribute('aria-label', `Put ${picked.name} on March ${d}`); cell.append(b); }
    list.filter(e => e.day === d && (e.live || !pub)).sort((a, b) => times.indexOf(a.time) - times.indexOf(b.time)).forEach(e => {
      const b = act('', `event ${e.a.kind}${e.live ? '' : ' draft'}${open === e && !pub ? ' on' : ''}${fresh === e.id ? ' fresh' : ''}`, () => { if (dragged) return; if (pub) { page = { e, step: 'info' }; } else open = e; draw(); });
      b.append(el('small', '', e.time.replace(':00', '')), el('span', '', e.a.name));
      b.setAttribute('aria-label', `${e.a.name}, March ${d}, ${e.time}${e.live ? '' : ', draft'}`);
      if (!pub) b.addEventListener('pointerdown', p => { p.stopPropagation(); grab(p, b, e.a.pic, e.a.name, day => { if (day === e.day) return; e.day = day; open = e; say('Planner', `${e.a.name} moved to March ${day}.${e.live ? ' The website moved it too.' : ''}`); draw(); }); });
      cell.append(b);
    });
    grid.append(cell);
  }
  return grid;
}
const row = (label, value) => el('div', 'line', el('span', '', label), typeof value === 'string' ? el('b', '', value) : value);
function choose(label, options, value, fn) {
  const s = el('select'); s.setAttribute('aria-label', label); s.id = 'o-' + label.toLowerCase();
  options.forEach(o => { const x = el('option', '', String(o)); x.selected = o === value; s.append(x); });
  s.onchange = () => fn(s.value); return s;
}
function drawDetail() {
  const box = $('odetail'), e = open; box.hidden = !e; if (!e) return;
  const names = ['Guest A', 'Guest B', 'Guest C', 'Guest D', 'Guest E', 'Guest F', 'Guest G', 'Guest H', 'Guest I', 'Guest J', 'Guest K', 'Guest L'];
  const seats = el('span', 'seats'); for (let i = 0; i < e.seats; i++) seats.append(el('i', i < e.people ? 'taken' : ''));
  const close = act('Close', 'x', () => { open = null; draw(); });
  const main = e.live
    ? act('See it on the website', 'go', () => { side = 'site'; page = null; draw(); })
    : act('Publish on the website', 'go', () => { e.live = true; fresh = e.id; say('Database', `${e.a.name} is marked as published.`); say('Website', `${e.a.name} is on the public calendar, March ${e.day} at ${e.time}.`); side = 'site'; page = null; draw(); });
  box.replaceChildren(picture(e.a.pic), close, el('div', 'info',
    el('p', 'state ' + (e.live ? 'live' : ''), e.live ? 'Published' : 'Draft, only for teachers'), el('h4', '', e.a.name),
    row('Day', `${longDay(e.day)}, March ${e.day}`),
    row('Time', choose('Time', times, e.time, v => { e.time = v; say('Planner', `${e.a.name} now starts at ${v}.`); draw(); })),
    row('Seats', choose('Seats', [8, 10, 12], e.seats, v => { e.seats = Math.max(+v, e.people); draw(); })),
    row('Price', `$${e.a.price}`), row('For', e.a.ages),
    el('div', 'people', el('span', '', `${e.people} of ${e.seats} seats taken`), seats, e.people ? el('small', '', [...names.slice(0, e.people - (e.you ? 1 : 0)), ...(e.you ? ['You'] : [])].join(', ')) : ''),
    main,
    act(e.live ? 'Take it off the website' : 'Delete the draft', 'plain', () => {
      if (e.live) { e.live = false; say('Website', `${e.a.name} is no longer on the public calendar.`); } else { list = list.filter(x => x !== e); open = null; }
      draw();
    })));
}

// Right: the public website, from the calendar to the paid booking
function drawSite() {
  const s = $('osite');
  if (!page) return s.replaceChildren(el('div', 'sitehead', el('h4', '', MONTH), el('p', '', 'Choose a workshop to book it, like a visitor would.')), month(true));
  const { e, step } = page, date = `${longDay(e.day)}, March ${e.day}, ${e.time}`;
  const back = act('All workshops', 'plain', () => { page = null; draw(); });
  const left = e.seats - e.people;
  const buy = {
    info: () => el('div', 'buy', el('strong', '', `$${e.a.price}`), el('p', '', date), el('p', '', `${e.a.ages}. Materials included.`), el('p', '', `${left} seats left`),
      left ? act('Book a seat', 'go', () => { page.step = 'pay'; draw(); }) : el('p', '', 'Sold out')),
    pay: () => el('div', 'buy', el('strong', '', `$${e.a.price}`), el('p', '', '1 seat, sample payment'), el('div', 'fakecard', el('span', '', 'Test card'), el('b', '', '•••• •••• •••• 4242')),
      act(`Pay $${e.a.price}`, 'go', () => {
        page.step = 'done'; e.people++; e.you = true;
        say('Stripe', `Sample payment of $${e.a.price} approved.`); say('Database', `One more sign-up for ${e.a.name}: ${e.people} of ${e.seats}.`); say('Brevo', 'The confirmation email was sent.'); draw();
      }), el('small', '', 'Nothing is charged. This is a demo.')),
    done: () => el('div', 'buy mailbox', el('small', '', 'New email from Olas Art'), el('strong', '', 'Your seat is booked'), el('p', '', `${e.a.name}. ${date}.`),
      act('See the sign-up in the planner', 'go', () => { side = 'planner'; open = e; page = null; draw(); })),
  }[step]();
  s.replaceChildren(el('div', 'workshop', el('div', '', back, el('h4', '', e.a.name), el('p', '', `${e.a.craft}. No experience needed.`), scene(e.a)), buy));
}
function draw() {
  const site = side === 'site';
  $('oplanner').hidden = site; $('osite').hidden = !site;
  $('odemo').classList.toggle('public', site);
  document.querySelectorAll('#oswitch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.side === side));
  drawLibrary();
  if (site) drawSite(); else { $('ocal').replaceChildren(month(false)); drawDetail(); $('omonth').textContent = MONTH; }
  if (fresh && phone.matches) document.querySelector('#d-olas .fresh')?.scrollIntoView({ block: 'nearest' });
  fresh = null;
}
document.querySelectorAll('#oswitch button').forEach(b => b.onclick = () => { side = b.dataset.side; page = null; draw(); });
document.querySelectorAll('#ofilters button').forEach(b => b.onclick = () => { filter = b.dataset.k; drawLibrary(); });
$('oq').addEventListener('input', drawLibrary);
$('oreset').onclick = start;
phone.addEventListener('change', () => draw());
start();

// Before: the long list of codes
const crafts = ['Watercolor', 'Clay', 'Drawing', 'Printmaking', 'Acrylic', 'Collage', 'Weaving', 'Ink'], groups = ['for beginners', 'for kids', 'for families', 'after work', 'for teens', 'with coffee', 'by the sea'];
const all = crafts.flatMap(c => groups.map(g => `${c} ${g}`)), goal = 'Clay for families';
let opened = 0, found = false;
$('codes').append(...all.map((_, i) => all[(i * 23 + 11) % all.length]).map((name, i) => {
  const b = act('W-' + (i * 3 + 101), '', () => {
    if (b.classList.contains('open')) return;
    opened++; b.classList.add('open'); b.replaceChildren(el('b', '', name));
    if (name === goal) { found = true; b.classList.add('goal'); $('tries').textContent = opened === 1 ? 'Found on the first try. Lucky!' : `Found it, after opening ${opened} codes.`; }
    else if (!found) $('tries').textContent = `${opened} opened, ${all.length - opened} to go.`;
  });
  return b;
}));
$('tries').textContent = `${all.length} codes. One of them is the right one.`;

// How it's built: play one action and watch where it goes
const routes = {
  publish: [['planner', 'A teacher drags a workshop to a day and publishes it.'], ['db', 'The workshop is saved in PostgreSQL, on Supabase.'], ['web', 'The website reads the same data, so the calendar is up to date.']],
  book: [['web', 'A visitor chooses a workshop on the website.'], ['stripe', 'Stripe takes the payment.'], ['db', 'The sign-up is saved next to the workshop.'], ['brevo', 'Brevo sends the confirmation email.'], ['planner', 'The teacher sees one more participant.']],
};
let run = 0;
function play(name) {
  const mine = ++run;
  document.querySelectorAll('#oplay button').forEach(b => b.setAttribute('aria-pressed', b.dataset.route === name));
  document.querySelectorAll('#omap [data-node]').forEach(n => { n.classList.remove('lit'); n.querySelector('em')?.remove(); });
  $('ostory').replaceChildren(...routes[name].map(([, t]) => el('li', '', t)));
  routes[name].forEach(([node], i) => setTimeout(() => {
    if (mine !== run) return;
    const n = document.querySelector(`#omap [data-node="${node}"]`); n.classList.add('lit'); n.append(el('em', '', String(i + 1))); $('ostory').children[i].classList.add('lit');
  }, calm.matches ? 0 : i * 850));
}
document.querySelectorAll('#oplay button').forEach(b => b.onclick = () => play(b.dataset.route));
$('d-olas').addEventListener('sheet', e => { if (e.detail === 'olas-built') play('publish'); });
}
