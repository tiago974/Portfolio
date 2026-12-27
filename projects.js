{
const $ = id => document.getElementById(id);
const el = (tag, cls = '', ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
const act = (label, cls, fn) => { const b = el('button', cls, label); b.type = 'button'; b.onclick = fn; return b; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const logger = id => ({ clear: () => $(id).replaceChildren(), add: (who, what) => $(id).prepend(el('li', '', el('b', '', who), what)) });
const money = n => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

/* Real screens, one at a time. The page scrolls, never the picture. */
const shots = {
  'olas-planner': ['The real planner', 'This is where the teachers organize the studio. The workshops and people here are invented.', 'planner', [
    ['Calendar', 'olas-p-calendar', 'The month in the planner, with confirmed workshops in color and one draft with a dashed border', 'A dot means the workshop is on the website. A dashed border means it’s still a draft.'],
    ['Search', 'olas-p-search', 'Add course window with the word water typed and four matching workshops', 'Teachers type part of a name instead of looking for a code.', 'fit'],
    ['Participants', 'olas-p-people', 'Participants of one workshop, with seats, amount collected and payment status', 'Seats, payments and emails for one workshop, with a file to download.', 'fit'],
    ['Attendance', 'olas-p-attendance', 'Attendance sheet with five sample people and a checkbox each', 'Teachers mark who came, and it can be printed.', 'fit'],
    ['Website view', 'olas-p-website', 'The planner showing the month as customers see it on the website', 'The same month, as the public sees it on the website.'],
  ]],
  'olas-web': ['The public website', 'Visitors see the date, time and price of every workshop, and they reserve and pay in one step. Whatever the teachers publish in the planner shows up here.', 'browser', [
    ['Home', 'olas-home', 'The complete home page of Olas Art, from the line Step out of the routine, step into the studio, to the upcoming workshops and questions', 'The whole home page. Scroll down to see it all.'],
    ['Calendar', 'olas-calendar', 'January 2027 on the website calendar, with the sample workshops', 'These are the same workshops that you can see in the planner.', 'fit'],
    ['Workshop page', 'olas-workshop', 'Page of the workshop Acrylic Portraits with a photo, the price, the date and a Book now button', 'Each workshop has its own page, with the price, the time and what is included.'],
  ], 'Online booking isn’t open yet, because the studio hasn’t opened.'],
  'loans-screens': ['The real system', 'It lives in Google Sheets, so the client works in a tool they already know. The interface is in Spanish.', 'browser', [
    ['Dashboard', 'loan-dashboard', 'Dashboard in Google Sheets with capital, available cash, overdue balance and three monthly charts', 'Where the money is today, and how the last twelve months went.', 'fit'],
    ['Late payments', 'loan-collections', 'List of overdue installments with client, amount, balance and days late', 'Overdue installments, with the days late already counted.', 'fit'],
    ['PDF report', 'loan-report', 'Financial report with cash position, movements by period and return on capital', 'The financial report, ready as a PDF.', 'fit'],
  ], 'All names, phone numbers and amounts are simulated.'],
  'store-screens': ['The real app', 'The warehouse and the branches use it on their phones. Shipping uses it on a computer. It’s in Spanish.', 'phone', [
    ['Messages', 'camila-chat', 'Conversation between the store and a buyer who asks for a delivery after 2 pm', 'The buyer’s messages arrive with the sale.'],
    ['Review', 'camila-review', 'Order window with the buyer’s notes, the delivery type, the date and a note for the warehouse', 'Someone checks the delivery and leaves a note for the warehouse.'],
    ['Warehouse', 'camila-depot', 'Warehouse list with products found, requested from a branch, sent and missing, each in its own color', 'Every product has a color that says where it is.'],
    ['Ask a branch', 'camila-ask', 'Window to request a product from one or more branches, marked as urgent', 'When a product isn’t in the warehouse, a branch can send it.'],
    ['Branch', 'camila-branch', 'Phone of the Larrea branch, with three products to look for and one already found', 'The branch sees what to look for on its own phone.'],
    ['Shipping', 'camila-shipping', 'Shipping screen on a computer, with one shelf for the courier pickup and one for motorcycles', 'Each box is a shelf, and the big number is how many packages wait there. A package leaves by itself when the courier scans it.', 'fit', 'browser'],
  ], 'The buyers are invented. The products are real.'],
  'moor-screens': ['The real app', 'One boat, with everything it needs in one place. It works on a computer and on a phone.', 'browser', [
    ['Home', 'moor-home', 'Home of Moorwise with the most urgent task, three sample yachts and the next trips', 'The day starts with the most urgent task. The yachts come next, each with its numbers.'],
    ['The yacht', 'moor-yacht', 'Main page of the sample yacht Sea Breeze with six colored numbers, a button to start an inspection, engine hours and what needs attention', 'Everything about one boat. The color of each number says how it’s going.'],
    ['Inspection', 'moor-inspection', 'One inspection item on screen with four large answers', 'One item at a time, with big buttons.', 'fit'],
    ['Hours', 'moor-hours', 'One card for each engine with its hours and the next service', 'Engine hours decide when the next service is due.', 'fit'],
    ['Equipment', 'moor-equipment', 'Equipment of the yacht grouped by area, with icons', 'Every engine, pump and battery, grouped by area.', 'fit'],
    ['Compliance', 'moor-compliance', 'Compliance checklist with 40 items observed', 'Safety equipment and papers, with dates.', 'fit'],
    ['Expenses', 'moor-expenses', 'Expenses of the year with a chart by month and a list by category', 'What the boat spends, by month and by category.', 'fit'],
    ['Report', 'moor-report', 'Yacht report ready to print or save as a PDF', 'A report for the owner, a buyer or the insurance company.', 'fit'],
    ['On a phone', 'moor-phone', 'The main page of the sample yacht on a phone', 'The captain uses it on the dock.', '', 'phone'],
  ], 'Sample yachts and sample numbers.'],
  'sites-screens': ['Client websites', 'Two websites for yacht captains and one for an art studio.', 'browser', [
    ['Captain Javier', 'site-captainjavier', 'Home page of captainjavier.com with services, prices and a portrait of the captain', 'Private captain and vessel management services.', '', '', ['https://www.captainjavier.com', 'Visit captainjavier.com']],
    ['YachtingReal', 'site-yachtingreal', 'Home page of yachtingreal.com with a yacht under way and three services', 'Yacht management, in English and Spanish.', '', '', ['https://www.yachtingreal.com', 'Visit yachtingreal.com']],
    ['Olas Art', 'olas-home', 'Home page of Olas Art with three photos of people painting', 'The website of the art studio, connected to its planner. The link goes here when the studio opens.'],
  ]],
};
for (const [id, [title, intro, frame, list, fine]] of Object.entries(shots)) {
  const img = el('img'), box = el('div', 'frame', el('div', 'chrome', el('i'), el('i'), el('i')), img), cap = el('p', 'cap'), more = el('p'), pick = el('div', 'pick');
  cap.setAttribute('aria-live', 'polite'); img.loading = 'lazy';
  const show = i => {
    const [, src, alt, text, fit, own, link] = list[i];
    box.className = `frame ${own || frame} ${fit || ''}`; img.src = `img/${src}.webp`; img.alt = alt; cap.textContent = text;
    more.replaceChildren(...(link ? [Object.assign(el('a', 'go', link[1]), { href: link[0] })] : []));
    [...pick.children].forEach((b, n) => b.setAttribute('aria-pressed', n === i)); $(id).scrollTop = 0;
  };
  pick.append(...list.map(([label], i) => act(label, '', () => show(i))));
  $(id).append(el('div', 'shotside', el('h3', '', title), el('p', '', intro), pick, cap, more, ...(fine ? [el('p', 'fine', fine)] : [])), el('div', 'screen', box));
  show(0);
}

/* How it's built: a chain of parts, and one action that travels through it */
const chains = {
  'loans-built': ['Every number comes from one place', [['Clients', 'Who they are and how to reach them.'], ['Loans', 'Capital, installments, value and frequency.'], ['Installments', 'One row for each date, created by the script.'], ['Payments', 'Each payment is linked to one installment.'], ['Dashboard and PDF', 'Read the other sheets. Nobody types a total.']],
    { 'Register a loan': [[0, 'The client is already on the list, or is added once.'], [1, 'The loan gets its own number.'], [2, 'The script writes every installment with its due date.'], [4, 'The dashboard counts the money that went out.']], 'Take a payment': [[3, 'The payment is saved with its date.'], [2, 'The installment goes down, and it’s marked as paid when it reaches zero.'], [1, 'The loan updates its balance.'], [4, 'Late balance, profit and cash change by themselves.']] },
    [['What I had to learn', 'I had never used Apps Script, so I learned it while building. The system has about 250 functions.'], ['Made for one person’s day', 'The people who use it aren’t technical, so the screens stay simple. Data validation and backups protect the records.']]],
  'store-built': ['From the sale to the courier', [['Mercado Libre', 'Sales, messages, labels and the courier’s scans.'], ['Cloudflare Worker', 'Asks for new sales every minute and applies the rules.'], ['One database', 'SQLite. Only one copy, so nobody overwrites anyone.'], ['The team’s screens', 'Review, warehouse, branches and shipping.']],
    { 'A sale comes in': [[0, 'A customer buys on Mercado Libre.'], [1, 'The Worker brings the sale, the address notes and the messages.'], [2, 'The order is saved, grouped by customer.'], [3, 'It shows up for review, with no report to download.']], 'A package leaves': [[0, 'The courier scans the label.'], [1, 'Mercado Libre tells the Worker.'], [2, 'The order changes to shipped.'], [3, 'It leaves the shelf on the screen by itself.']] },
    [['Printing twice', 'The same label printed twice could send a product twice. The app shows a warning and records who printed it again.'], ['A connection that expires', 'The access to Mercado Libre dropped after six hours. The app now renews it before that.'], ['Many hands at once', 'Several people pick products at the same time, each on their own phone. There is only one copy of the data.']]],
  'lucky-built': ['One agent that asks other agents', [['The chat', 'A page made with Streamlit, in Python.'], ['Lucky', 'Reads the message and picks a tool or an agent.'], ['Marian', 'The email agent. It reads and sorts, and nothing else.'], ['The model', 'Llama 3.1 on my computer, or Gemini in the cloud.']],
    { 'Review the inbox': [[0, 'I press the button.'], [1, 'Lucky gives the job to Marian.'], [2, 'Marian reads the last 24 hours and puts each email in one of four groups.'], [0, 'The report comes back to the chat, with a color for each group.']], 'Ask a question': [[0, 'I write in the chat.'], [1, 'Lucky adds what it remembers about the project.'], [3, 'The model answers, or asks for a tool.'], [0, 'The answer is saved with the project.']] },
    [['Why two models', 'Llama 3.1 ran on my own computer through Ollama, so it cost nothing to use. Gemini was the cloud option.'], ['Laburo', 'An agent that finds job posts and prepares applications. It’s a concept.']]],
  'moor-built': ['Everything connects to the boat', [['Phone or computer', 'Next.js, with phone apps made with Capacitor.'], ['Cloudflare Workers', 'Runs the app on the internet.'], ['Database', 'PostgreSQL on Supabase, with more than 30 tables.'], ['The boat', 'Equipment, hours, maintenance, defects, expenses and documents.']],
    { 'Log engine hours': [[0, 'The captain types the hours on board.'], [1, 'The app checks that this person can edit the boat.'], [2, 'The new hours are saved with the date.'], [3, 'The next services of that engine move with them.']], 'Finish an inspection': [[0, 'The captain checks the last item.'], [1, 'The app closes the visit.'], [2, 'Results, notes and photos are saved together.'], [3, 'The defects stay open on the boat, and the owner gets a summary.']] },
    [['Who can see what', 'Captains edit. Owners see their boat and its updates, but they can’t change them.'], ['Made for the dock', 'Big buttons, one question at a time, and every answer is saved right away, because the signal is weak in a marina.']]],
};
const plays = {};
for (const [id, [title, parts, routes, notes]] of Object.entries(chains)) {
  const boxes = parts.map(([n, t]) => el('div', '', el('b', '', n), t)), story = el('ol', 'ostory'), pick = el('div', 'pick'); let run = 0;
  story.setAttribute('aria-live', 'polite');
  const play = plays[id] = name => {
    const mine = ++run;
    [...pick.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === name));
    boxes.forEach(b => { b.classList.remove('lit'); b.querySelector('em')?.remove(); });
    story.replaceChildren(...routes[name].map(([, t]) => el('li', '', t)));
    routes[name].forEach(([n], i) => setTimeout(() => { if (mine === run) { boxes[n].classList.add('lit'); boxes[n].append(el('em', '', String(i + 1))); story.children[i].classList.add('lit'); } }, calm.matches ? 0 : i * 850));
  };
  pick.append(...Object.keys(routes).map(n => act(n, '', () => play(n))));
  $(id).append(el('div', 'builtin', el('div', 'builttop', el('h3', '', title), pick), el('div', 'chain', ...boxes), story, el('div', 'history', ...notes.map(([h, t]) => el('div', '', el('h4', '', h), el('p', '', t))))));
  $(id).closest('dialog').addEventListener('sheet', e => { if (e.detail === id) play(Object.keys(routes)[0]); });
}

/* Camila Store: one order, from the sale to the courier */
{
  const log = logger('slog'), stages = ['Sale', 'Review', 'Warehouse', 'Branch', 'Packing', 'Shipping'];
  let s;
  const go = n => { s.stage = n; s.max = Math.max(s.max, n); draw(); $('store-try').scrollTop = 0; };
  const tag = (t, c) => el('span', 'tag ' + c, t);
  const way = () => tag(s.way, s.way === 'Motorcycle' ? 'moto' : 'pickup');
  const item = (name, detail, state, ...extra) => el('div', 'pitem ' + state, el('div', '', el('b', '', name), el('small', '', detail)), ...extra);
  const views = [
    () => ['A sale comes in', 'Nobody downloads a report. The app asks Mercado Libre for new sales every minute, and brings the buyer’s messages too.', 'window', 'New sale', [
      el('div', 'orderhead', el('b', '', 'María López'), el('span', '', 'Order 8805, 2 products')),
      el('div', 'bubble', el('b', '', 'Buyer'), 'Hi! Can you come after 2 pm? Nobody is home in the morning.'),
      el('div', 'bubble mine', el('b', '', 'Store'), 'Perfect, we’ll write it down for the afternoon motorcycle.')],
      act('Open the order', 'go', () => { log.add('Review', 'The order is open, with the buyer’s messages next to it.'); go(1); })],
    () => {
      const note = Object.assign(el('input'), { value: s.note, id: 'snote', placeholder: 'For the warehouse and the driver' }); note.oninput = () => { s.note = note.value; };
      const label = el('label', '', 'Internal note'); label.htmlFor = 'snote';
      return ['Someone checks the delivery', 'One person confirms how and when the package goes out, before anyone looks for a product.', 'window', 'Review the order', [
        el('div', 'orderhead', el('b', '', 'María López'), el('span', '', 'Order 8805, 2 products')),
        el('div', 'said', el('b', '', 'The buyer said'), 'Can you come after 2 pm?'),
        el('p', 'field', 'Delivery'), el('div', 'choices', ...['Motorcycle', 'Courier pickup'].map(w => { const b = act(w, '', () => { s.way = w; draw(); }); b.setAttribute('aria-pressed', s.way === w); return b; })),
        label, note, act('Copy what the buyer said', 'plain', () => { s.note = 'Deliver after 2 pm.'; draw(); })],
        act('Save and send to the warehouse', 'go', () => { log.add('Warehouse', `The order is on the warehouse phones.${s.note ? ' The note goes with it.' : ''}`); go(2); })];
    },
    () => ['The warehouse looks for it', 'Each person works from a phone. One tap for every product, and everybody sees the same list.', 'phone', 'Warehouse', [
      el('div', 'orderhead', el('b', '', 'María López'), way()), ...(s.note ? [el('div', 'said', s.note)] : []),
      s.found ? item('Pack x3 cotton briefs', 'Old rose, size 5. Found', 'ok') : item('Pack x3 cotton briefs', 'Old rose, size 5', '', act('Found it', 'small', () => { s.found = true; log.add('Warehouse', 'The first product is on the table.'); draw(); })),
      s.branch === 'here' ? item('Lace push-up set', 'Nude, size 95. It came from Larrea', 'ok') : item('Lace push-up set', s.missing ? 'Nude, size 95. Not in the warehouse' : 'Nude, size 95', s.missing ? 'wait' : '', act(s.missing ? 'Ask a branch' : 'It’s not here', 'small', () => { if (s.missing) return go(3); s.missing = true; log.add('Warehouse', 'One product is missing. The order waits, so it can’t ship incomplete.'); draw(); }))],
      s.found && s.branch === 'here' ? act('Send to packing', 'go', () => { log.add('Packing', 'The order is complete.'); go(4); }) : null, s.found ? '' : 'Tap the two products.'],
    () => s.branch === '' ? ['Ask the other branches', 'The store has more branches. The request goes to one or several of them, and the first one that finds it keeps it.', 'phone', 'Ask a branch', [
        item('Lace push-up set', 'Nude, size 95, 1 unit', ''), ...['Larrea', 'Austria', 'Salguero'].map(n => { const c = Object.assign(el('input'), { type: 'checkbox', checked: s.ask.has(n) }); c.onchange = () => { c.checked ? s.ask.add(n) : s.ask.delete(n); draw(); }; return el('label', 'check', c, n); })],
        s.ask.size ? act(`Ask ${[...s.ask].join(' and ')}`, 'go', () => { s.branch = 'asked'; log.add('Branches', `The request is on the phones of ${[...s.ask].join(' and ')}.`); draw(); }) : null]
      : ['Now you’re at the branch', 'The branch has its own list, on its own phone. It answers with one tap.', 'phone', `Branch ${[...s.ask][0]}`, [
        item('Lace push-up set', 'Nude, size 95, 1 unit. For order 8805', s.branch === 'asked' ? 'urgent' : 'sent', tag('Urgent', 'hot'))],
        s.branch === 'asked' ? act('Found it', 'go', () => { s.branch = 'found'; log.add([...s.ask][0], 'Found it. The other branches stop looking.'); draw(); }) : act('Send it to the warehouse', 'go', () => { s.branch = 'here'; log.add('Warehouse', 'The missing product arrived. The order isn’t waiting anymore.'); go(2); })],
    () => ['Pack it and print the label', 'It’s the official Mercado Libre label. Printing it twice could send the product twice, so the app asks first.', 'window', 'Packing', [
      el('div', 'orderhead', el('b', '', 'María López'), way()),
      el('div', 'label' + (s.printed ? ' out' : ''), el('b', '', 'Order 8805'), el('span', 'bars'), el('small', '', s.way + ', today'), ...(s.note ? [el('small', '', s.note)] : [])),
      ...(s.warn ? [el('div', 'said bad', el('b', '', 'This label was already printed'), 'If you print it again, your name stays in the history.', act('Print it anyway', 'small', () => { s.warn = false; log.add('History', 'Label printed again. The app saved who did it and when.'); draw(); }))] : [])],
      s.printed ? act('Put it on the shelf', 'go', () => { log.add('Shipping', `The package is on the ${s.way.toLowerCase()} shelf.`); go(5); }) : act('Print the label', 'go', () => { s.printed = true; log.add('Packing', 'The label came out.'); draw(); }),
      s.printed && !s.warn ? act('Print it again', 'plain', () => { s.warn = true; draw(); }) : ''],
    () => ['The courier does the rest', 'Nobody has to mark the package as shipped. Mercado Libre reports the scan, and it leaves the list.', 'window', 'Shipping', [
      el('h4', 'shelfhead', 'How many packages wait on each shelf'),
      el('div', 'shelves', ...[['Courier pickup', ['8791', '8796', '8802']], ['Motorcycle', ['8799']]].map(([w, waiting]) => {
        const mine = s.way === w, n = waiting.length + (mine && !s.gone), slip = el('div', `pack mine${s.gone ? ' left' : ''}`, s.gone ? 'Order 8805 left with the courier' : 'Order 8805, María López');
        return el('div', w === 'Motorcycle' ? 'moto' : 'pickup', el('b', '', w), el('strong', '', String(n)), el('small', '', n === 1 ? 'package waiting' : 'packages waiting'), ...waiting.map(o => el('div', 'pack', `Order ${o}`)), ...(mine ? [slip] : []));
      })),
      ...(s.gone ? [el('div', 'said good', el('b', '', 'Shipped'), `The courier scanned order 8805, so the ${s.way.toLowerCase()} shelf has one package less.`)] : [])],
      s.gone ? act('Start with another order', 'go', start) : act('The courier scans it', 'go', () => { s.gone = true; log.add('Mercado Libre', 'The courier scanned the package. The order moved to shipped.'); draw(); })],
  ];
  function draw() {
    const [title, why, frame, bar, body, next, extra] = views[s.stage]();
    $('sstages').replaceChildren(...stages.map((n, i) => { const li = el('li', i < s.stage || s.gone ? 'done' : '', n); if (i === s.stage) li.setAttribute('aria-current', 'step'); return li; }));
    $('sstage').replaceChildren(el('div', 'tell', el('h3', '', title), el('p', '', why)), el('div', 'device ' + frame, el('div', 'appbar', bar), el('div', 'appbody', ...body, ...(extra ? [extra] : []), ...(next ? [next] : []))));
  }
  function start() { s = { stage: 0, max: 0, way: 'Motorcycle', note: '', found: false, missing: false, branch: '', ask: new Set(['Larrea']), printed: false, warn: false, gone: false }; log.clear(); log.add('Mercado Libre', 'New sale. The app brought it in by itself.'); draw(); }
  $('sreset').onclick = start; start();
}

/* Loans: register one, take a payment, let time pass, make the report */
{
  const DAY = 864e5, log = logger('llog'), base = 50000, day = s => Date.parse(s + 'T00:00:00Z');
  const nice = d => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const steps = { Weekly: 7, 'Every two weeks': 14, Monthly: 30 }, cents = n => Math.round(n * 100) / 100;
  const people = ['Alicia Torres', 'Luis Perez', 'Marta Gil', 'Jorge Soto'];
  let today, loans, pays, view, task, pick, last;
  const due = (start, every, i) => { if (every !== 'Monthly') return start + i * steps[every] * DAY; const d = new Date(start), t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i, 1)), end = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); return t.setUTCDate(Math.min(d.getUTCDate(), end)); };
  function add(client, capital, count, value, every, first, when) {
    const loan = { id: 'L' + String(loans.length + 1).padStart(4, '0'), client, capital, count, value, every, when, rows: [] };
    for (let i = 0; i < count; i++) loan.rows.push({ n: i + 1, due: due(first, every, i), paid: 0 });
    loans.push(loan); return loan;
  }
  function pay(loan, amount, when) {
    const row = loan.rows.find(r => r.paid < loan.value); if (!row) return;
    amount = Math.min(amount, cents(loan.value - row.paid)); row.paid = cents(row.paid + amount);
    const p = { loan, n: row.n, amount, when, profit: cents(amount * (loan.count * loan.value - loan.capital) / (loan.count * loan.value)) }; pays.push(p); return p;
  }
  const late = l => l.rows.filter(r => r.due < today && r.paid < l.value), left = l => cents(l.rows.reduce((a, r) => a + l.value - r.paid, 0)), sum = (a, f) => cents(a.reduce((t, x) => t + f(x), 0));
  const status = l => left(l) === 0 ? 'Paid' : late(l).length ? 'Late' : 'Active';
  function numbers() {
    const lent = sum(loans, l => l.capital), got = sum(pays, p => p.amount), profit = sum(pays, p => p.profit), out = cents(lent - got + profit);
    return { base, out, cash: cents(base - out), pending: sum(loans, left), late: sum(loans, l => sum(late(l), r => l.value - r.paid)), lateN: loans.reduce((a, l) => a + late(l).length, 0), profit, active: loans.filter(l => left(l)).length, lent, got };
  }
  const table = (heads, rows) => el('div', 'tablebox', el('table', '', el('thead', '', el('tr', '', ...heads.map(h => el('th', '', h)))), el('tbody', '', ...rows)));
  const row = (cells, cls = '') => el('tr', cls, ...cells.map(c => el('td', '', c)));
  const pill = s => el('span', 'pill ' + s.toLowerCase(), s);
  let before = {};
  const pages = {
    Dashboard() {
      const n = numbers(), k = [['Base capital', n.base], ['Money lent out', n.out], ['Available cash', n.cash], ['Still to collect', n.pending], [`Late balance (${n.lateN})`, n.late, 'late'], ['Profit collected', n.profit]];
      const max = Math.max(...loans.map(l => l.count * l.value));
      const out = [el('div', 'kpis', ...k.map(([t, v, c], i) => el('div', `${before[i] !== undefined && before[i] !== v ? 'changed' : ''} ${c && v ? c : ''}`, el('span', '', t), el('strong', '', money(v))))),
        el('h4', '', 'Collected and still to collect. Red loans have a late installment.'), el('div', 'bars', ...loans.map(l => { const tot = l.count * l.value, p = tot - left(l), a = el('i', 'in'), b = el('i', status(l) === 'Late' ? 'bad' : ''); a.style.width = p / max * 100 + '%'; b.style.width = left(l) / max * 100 + '%'; return el('div', '', el('span', '', l.client), el('div', '', a, b), el('span', '', `${money(cents(p))} of ${money(cents(tot))}`)); }))];
      before = k.map(x => x[1]); return out;
    },
    Loans: () => [table(['Loan', 'Client', 'Capital', 'Installments', 'Total', 'Profit', 'Rate', 'Balance', 'Status'], loans.map(l => { const t = cents(l.count * l.value), r = row([act(l.id, 'plain', () => { pick = l; view = 'Installments'; draw(); }), l.client, money(l.capital), `${l.count} of ${money(l.value)}`, money(t), money(cents(t - l.capital)), ((t / l.capital - 1) * 100).toFixed(1) + '%', money(left(l)), pill(status(l))], l === last ? 'new' : ''); return r; }))],
    Installments: () => {
      const sel = el('select'); sel.setAttribute('aria-label', 'Loan'); sel.append(...loans.map(l => new Option(`${l.id}, ${l.client}`, l.id, false, l === pick))); sel.onchange = () => { pick = loans.find(l => l.id === sel.value); draw(); };
      return [el('p', 'which', sel, `${pick.every}, from ${nice(pick.rows[0].due)}`), table(['N', 'Due date', 'Expected', 'Paid', 'Balance', 'Status', 'Days late'], pick.rows.map((r, i) => { const b = cents(pick.value - r.paid), d = b && r.due < today ? Math.round((today - r.due) / DAY) : 0, tr = row([r.n, nice(r.due), money(pick.value), money(r.paid), money(b), pill(!b ? 'Paid' : d ? 'Late' : r.paid ? 'Partial' : 'Pending'), d || ''], pick === last ? 'new' : ''); tr.style.animationDelay = Math.min(i, 14) * 60 + 'ms'; return tr; }))];
    },
    Report: () => [el('div', 'paper', ...reportRows().map(([k, a, b]) => k === 'h' ? el('h4', '', a) : k === 't' ? el('p', 'title', a) : el('p', '', el('span', '', a), el('b', '', b))))],
  };
  function reportRows() {
    const n = numbers(), m = pays.filter(p => p.when > today - 30 * DAY), nl = loans.filter(l => l.when > today - 30 * DAY);
    return [['t', `General finances, ${nice(today)}`], ['h', 'Where the money is today'], ['r', 'Base capital', money(n.base)], ['r', 'Money lent out', money(n.out)], ['r', 'Available to lend', money(n.cash)], ['r', 'Still to collect', money(n.pending)], ['r', 'Late balance', `${money(n.late)} in ${n.lateN} installments`],
      ['h', 'Last 30 days'], ['r', 'New loans', `${nl.length}, for ${money(sum(nl, l => l.capital))}`], ['r', 'Collected', money(sum(m, p => p.amount))], ['r', 'Capital recovered', money(sum(m, p => p.amount - p.profit))], ['r', 'Profit', money(sum(m, p => p.profit))],
      ['h', 'Loans'], ...loans.map(l => ['r', `${l.id}, ${l.client}`, `${money(left(l))} to collect, ${status(l).toLowerCase()}`])];
  }
  function pdf() {
    const esc = s => s.replace(/[\\()]/g, '\\$&'); let y = 740, c = '';
    const put = (x, f, size, s) => { c += `BT /F${f} ${size} Tf ${x} ${y} Td (${esc(s)}) Tj ET\n`; };
    for (const [k, a, b] of reportRows()) { if (y < 60) break; if (k === 't') { put(56, 2, 20, a); y -= 34; } else if (k === 'h') { y -= 12; put(56, 2, 13, a); y -= 24; } else { put(56, 1, 11, a); put(300, 2, 11, b); c += `0.8 G 56 ${y - 7} m 556 ${y - 7} l S\n`; y -= 22; } }
    y = 40; put(56, 1, 9, 'Sample data from the portfolio of Tiago Rohr');
    const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>', `<< /Length ${c.length} >>\nstream\n${c}endstream`, ...['Helvetica', 'Helvetica-Bold'].map(f => `<< /Type /Font /Subtype /Type1 /BaseFont /${f} >>`)];
    let out = '%PDF-1.4\n'; const at = objs.map((o, i) => { const p = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = out.length;
    return out + `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  }
  const names = ['Nora Vega', 'Pablo Ruiz', 'Elena Castro', 'Diego Luna'], f = { client: names[0], capital: 1000, count: 4, rate: 20, every: 'Weekly' };
  const field = (label, node) => el('label', '', label, node);
  const menu = (items, now, change) => { const m = el('select'); m.append(...items.map(([text, v]) => new Option(text, v, false, v === now))); m.onchange = () => change(m.value); return m; };
  const choice = (label, items, now, change) => { const set = el('div', 'choice'); set.setAttribute('role', 'group'); set.setAttribute('aria-label', label); set.append(...items.map(([text, v]) => { const b = act(text, '', () => { change(v); [...set.children].forEach(x => x.setAttribute('aria-pressed', x === b)); }); b.setAttribute('aria-pressed', v === now); return b; })); return el('div', '', el('span', 'lab', label), set); };
  const value = () => cents(f.capital * (1 + f.rate / 100) / f.count), firstDue = () => due(today, f.every, 1);
  function preview() {
    const box = $('lprev'); if (!box) return; const ok = f.capital <= numbers().cash;
    box.replaceChildren(el('p', 'sum', ok ? `${f.client} gets ${money(f.capital)} and pays back ${f.count} installments of ${money(value())}.` : `There is only ${money(numbers().cash)} available to lend.`),
      ...[['Total to collect', money(cents(value() * f.count))], ['Profit', money(cents(value() * f.count - f.capital))], ['First payment', nice(firstDue())]].map(([a, b]) => el('p', '', el('span', '', a), el('b', '', b))));
    $('lgo').disabled = !ok;
  }
  const set = key => v => { f[key] = v; preview(); };
  const reveal = () => { if (innerWidth < 821) $('lguide').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); };
  const guide = (text, label, next) => { $('lguide').replaceChildren(el('p', '', text), ...(label ? [act(label, 'go', next)] : [])); };
  const go = (t, v) => { task = t; view = v; draw(); };
  const toReport = () => { go('Report', 'Report'); guide('The report already includes your loan and your payment.', 'Make the PDF', makePdf); reveal(); };
  const toPay = () => { go('Payment', 'Installments'); if (innerWidth < 821) $('ltasks').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }); };
  function makePdf() {
    const a = Object.assign(el('a'), { href: URL.createObjectURL(new Blob([pdf()], { type: 'application/pdf' })), download: 'loan-report-sample.pdf' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); log.add('Report', 'The PDF is ready, with today’s numbers.');
  }
  function skip() {
    week(); week(); const n = numbers(); go(task, 'Dashboard');
    guide(`Two weeks went by with no payments. ${n.lateN} installments are late, for ${money(n.late)}.`, 'See the report', toReport); reveal();
  }
  function unpaid(r) {
    const loan = pick, days = r.due < today ? 7 : Math.round((r.due - today) / DAY) + 1; log.add('Payments', `${loan.client} didn’t pay installment ${r.n}.`); week(days); pick = loan; go('Payment', 'Installments');
    const gone = Math.round((today - r.due) / DAY); guide(`It’s ${nice(today)} and installment ${r.n} is ${gone} ${gone === 1 ? 'day' : 'days'} late. ${loan.client} owes ${money(sum(late(loan), x => loan.value - x.paid))}.`, 'See the report', () => { go('Report', 'Report'); guide('The report already counts the late balance.', 'Make the PDF', makePdf); reveal(); }); reveal();
  }
  function receive(amount) {
    const p = pay(pick, amount, today); last = null; view = 'Installments'; log.add('Payments', `${money(p.amount)} from ${pick.client}, installment ${p.n}.`); log.add('Split', `${money(cents(p.amount - p.profit))} is capital and ${money(p.profit)} is profit.`); draw();
    guide(`${money(p.amount)} received: ${money(cents(p.amount - p.profit))} is capital and ${money(p.profit)} is profit. What happens if nobody pays for two weeks?`, 'Skip two weeks', skip); reveal();
  }
  const forms = {
    'New loan'() {
      const free = names.filter(n => !loans.some(l => l.client === n)), list = free.length ? free : names; if (!list.includes(f.client)) f.client = list[0];
      const b = act('Register the loan', 'go', () => { const l = add(f.client, f.capital, f.count, value(), f.every, firstDue(), today); pick = last = l; view = 'Installments'; task = 'Payment'; log.add('Loans', `${l.id} for ${l.client}, ${money(l.capital)}.`); log.add('Installments', `The script wrote ${l.count} rows with their dates.`); draw(); guide(`Done. The script wrote ${l.count} installments for ${l.client}, each with its date. Now take the first payment.`, innerWidth < 821 ? 'Take a payment' : '', toPay); reveal(); }); b.id = 'lgo';
      return [field('Client', menu(list.map(n => [n, n]), f.client, set('client'))), choice('Amount', [500, 1000, 2000, 5000].map(n => [money(n), n]), f.capital, set('capital')), choice('Installments', [2, 4, 5].map(n => [String(n), n]), f.count, set('count')), choice('Profit', [10, 20, 30].map(n => [n + '%', n]), f.rate, set('rate')),
        field('How often', menu(Object.keys(steps).map(n => [n, n]), f.every, set('every'))), Object.assign(el('div', 'prev'), { id: 'lprev' }), b];
    },
    Payment() {
      const open = loans.filter(l => left(l)); if (!open.includes(pick)) pick = open[0]; if (!pick) return [el('p', '', 'Every loan is paid.')];
      const r = pick.rows.find(x => x.paid < pick.value), rest = cents(pick.value - r.paid);
      const amount = Object.assign(el('input'), { type: 'number', min: 1, max: rest, step: 'any', inputMode: 'decimal', placeholder: 'Write the amount' }), why = el('p', 'why', `Write less than ${money(rest)}.`);
      const ok = () => +amount.value > 0 && +amount.value < rest, save = act('Save the payment', 'go', () => { if (ok()) receive(cents(+amount.value)); }); save.disabled = true;
      amount.oninput = () => { save.disabled = !ok(); why.textContent = +amount.value === rest ? 'That’s the whole installment. Use the Paid button.' : amount.value !== '' && +amount.value === 0 ? 'If they paid nothing, use “Didn’t pay”.' : ok() ? `${money(cents(rest - amount.value))} will stay pending.` : `Write less than ${money(rest)}.`; };
      const part = el('div', 'part', field('How much did they pay?', amount), why, save), partial = act('Partial', 'go half', () => { part.hidden = !part.hidden; partial.setAttribute('aria-expanded', !part.hidden); if (!part.hidden) amount.focus(); });
      part.hidden = true; partial.setAttribute('aria-expanded', 'false');
      amount.onkeydown = e => { if (e.key === 'Enter') save.click(); };
      return [field('Who is paying?', menu(open.map(l => [`${l.client}, ${l.id}`, l.id]), pick.id, v => { pick = loans.find(l => l.id === v); view = 'Installments'; draw(); })), el('div', 'prev', el('p', '', el('span', '', 'Installment'), el('b', '', `${r.n} of ${pick.count}`)), el('p', '', el('span', '', 'Due'), el('b', '', nice(r.due))), el('p', '', el('span', '', 'To pay'), el('b', '', money(rest)))),
        act(`Paid, ${money(rest)}`, 'go', () => receive(rest)), el('div', 'pair', partial, act('Didn’t pay', 'go half', () => unpaid(r))), part];
    },
    Report: () => [el('p', '', 'The report reads the same sheets, so it includes what you just added.'), act('Make the PDF', 'go', makePdf)],
  };
  const tips = { 'New loan': 'Choose the options and register a loan. Every sheet updates by itself.', Payment: 'Did they pay the whole installment, a part, or nothing? The oldest one goes first.', Report: 'All the results on one page, ready to print.' };
  function draw() {
    $('ltasks').replaceChildren(...Object.keys(forms).map(n => { const b = act(n, '', () => { task = n; view = n === 'Report' ? 'Report' : n === 'New loan' ? 'Loans' : 'Installments'; draw(); guide(tips[n]); }); b.setAttribute('aria-pressed', n === task); return b; }));
    $('lform').replaceChildren(...forms[task]()); preview();
    $('lviews').replaceChildren(...Object.keys(pages).map(n => { const b = act(n, '', () => { view = n; draw(); }); b.setAttribute('aria-pressed', n === view); return b; }));
    $('lview').dataset.sheet = view; $('lview').replaceChildren(...pages[view]()); $('lday').textContent = nice(today);
  }
  function week(days = 7) {
    const was = numbers().lateN; today += days * DAY; last = null; const n = numbers();
    log.add('Calendar', `It’s ${nice(today)}.`); if (n.lateN > was) log.add('Alert', `${n.lateN - was} more late ${n.lateN - was === 1 ? 'installment' : 'installments'}. The late balance is ${money(n.late)}.`); draw();
  }
  $('lweek').onclick = () => { week(); const n = numbers(); guide(`It’s ${nice(today)}. ${n.lateN} installments are late, for ${money(n.late)}.`); };
  function start() {
    today = day('2027-03-08'); loans = []; pays = []; before = {}; last = null; Object.assign(f, { client: names[0], capital: 1000, count: 4, rate: 20, every: 'Weekly' });
    [[0, 1800, 4, 540, 'Weekly', '2027-02-15', 3], [1, 2500, 5, 620, 'Weekly', '2027-02-08', 2], [2, 3000, 4, 900, 'Monthly', '2027-01-20', 2], [3, 1200, 4, 375, 'Every two weeks', '2027-02-05', 2]].forEach(([p, cap, n, v, e, first, paid]) => { const l = add(people[p], cap, n, v, e, day(first), day(first) - 7 * DAY); for (let i = 0; i < paid; i++) pay(l, v, l.rows[i].due); });
    pick = loans[0]; task = 'New loan'; view = 'Dashboard'; log.clear(); log.add('Ready', 'Four sample loans are loaded. Register yours.'); draw(); guide(tips[task]);
  }
  $('lreset').onclick = start; start();
}

/* Moorwise: the main page of a boat, and an inspection visit that starts there */
{
  const log = logger('mlog'), results = [['observed', 'Observed', '✓'], ['attention', 'Needs attention', '!'], ['not', 'Not verified', '–'], ['na', 'Does not apply', '×']];
  const plan = [
    ['Exterior & deck', 71, 51, ['Dock lines, chafe gear and fenders', 'Hatches, windows and seals: signs of leaks'], ['A line is worn at the bow cleat.', 'The seal of the front hatch is dry.']],
    ['Helm & electronics', 40, 36, ['Navigation and anchor lights; day shapes', 'Battery switches and electrical panel'], ['The anchor light doesn’t turn on.', 'One switch is loose.']],
    ['Interior', 46, 49, ['Bilges and floors: dry, no standing water', 'Air conditioning and dehumidifiers'], ['There’s some water under the floor.', 'The filter needs cleaning.']],
    ['Engine room & systems', 31, 60, ['Bilge pumps and high-water alarm', 'Seacocks, freshwater and sanitation systems'], ['The alarm doesn’t sound.', 'Small leak at the hose fitting.']],
    ['Safety equipment', 22, 47, ['Distress signals: quantity and expiration dates', 'First-aid kit and emergency contacts'], ['The flares expire next month.', 'Some items are missing.']],
  ];
  let a, i, items, done, moving, page, boat;
  const card = (title, sub, tone, ...more) => el('div', 'mrow ' + tone, el('div', '', el('b', '', title), el('span', '', sub)), ...more);
  const inspect = () => act('Start inspection', 'go start', () => { visit(); $('moor-try').scrollTop = 0; });
  const service = () => Math.max(0, 30 - boat.run);
  const views = {
    'Sea Breeze'() {
      const open = boat.defects.filter(d => !d.fixed).length, due = boat.tasks.filter(t => !t.done).length;
      const tile = (label, big, sub, tone, to) => { const b = act('', 'mtile ' + tone, () => go(to)); b.append(el('span', '', label), el('strong', '', big), el('small', '', sub)); return b; };
      return [el('div', 'mtiles', tile('To do', due, boat.tasks.some(t => t.when === 'Today' && !t.done) ? '1 for today' : due ? 'None for today' : 'All done', due ? 'warm' : 'ok', 'To do'), tile('Open defects', open, boat.defects.some(d => d.high && !d.fixed) ? '1 is urgent' : open ? 'None is urgent' : 'All fixed', open ? 'red' : 'ok', 'Defects'), tile('Compliance', '40 of 40', 'All observed', 'ok', 'Compliance'), tile('Spent this month', '$5,570', 'See the costs', 'blue', 'Costs')),
        el('div', 'mstart', el('div', '', el('b', '', boat.visit ? 'Last inspection: today' : 'Last inspection: 12 days ago'), el('span', '', boat.visit || 'Walk the boat one point at a time.')), inspect()),
        el('div', 'mcols', el('section', '', el('h4', '', 'Engine hours'), el('div', 'meters', ...['Port', 'Starboard'].map((n, k) => el('p', '', el('span', '', n), el('strong', '', `${(1505.6 - k * 3.5 + boat.run).toFixed(1)} h`)))), card('Engine oil and filter change', service() ? `Due in ${service()} h` : 'Due now', service() > 10 ? 'warm' : 'red', act('Hours', 'small', () => go('Hours')))),
          el('section', '', el('h4', '', 'Yacht details'), el('dl', '', ...[['Model', 'Sunseeker Manhattan 55'], ['Year', '2018'], ['Length', '55 ft'], ['Beam', '15.4 ft'], ['Fuel', '740 gal'], ['Insured until', 'Feb 16, 2027']].map(([k, v]) => el('div', '', el('dt', '', k), el('dd', '', v))))))];
    },
    'To do': () => boat.tasks.map(t => card(t.t, t.done ? 'Done today' : t.when, t.done ? 'ok' : t.when === 'Today' ? 'warm' : '', ...(t.done ? [] : [act('Mark as done', 'small', () => { t.done = true; log.add('Maintenance', `“${t.t}” is done and goes to the service history.`); home(); })]))),
    Defects: () => boat.defects.map(d => card(d.t, d.fixed ? 'Fixed today' : d.sub, d.fixed ? 'ok' : d.high ? 'red' : 'warm', ...(d.fixed ? [] : [act('Mark as fixed', 'small', () => { d.fixed = true; log.add('Defects', `“${d.t}” is fixed.`); home(); })]))),
    Hours: () => [el('p', '', 'Each time the boat goes out, the captain logs the hours. The next service moves with them.'), ...['Main engine, port', 'Main engine, starboard'].map((n, k) => card(n, `${(1505.6 - k * 3.5 + boat.run).toFixed(1)} h`, '')), card('Engine oil and filter change', service() ? `Due in ${service()} h` : 'Due now', service() > 10 ? 'warm' : 'red'),
      act('Log a 10 hour trip', 'go', () => { boat.run += 10; log.add('Hours', `10 h more on both engines. ${service() ? `The next service is in ${service()} h.` : 'The service is due now.'}`); home(); })],
    Compliance: () => [['Life jackets', 'Observed'], ['Fire extinguishers', 'Observed, expire Aug 5, 2027'], ['Distress signals', 'Observed, expire Aug 21, 2027'], ['First-aid kit', 'Observed'], ['Life raft', 'Observed, serviced in October'], ['Florida registration', 'Expires Jan 27, 2027']].map(([t, v], n) => card(t, v, n === 5 ? 'warm' : 'ok')).concat(el('p', 'fine', 'Six of the 40 items.')),
    Costs: () => [el('p', '', 'What the boat costs to keep every month.'), ...[['Insurance', 1708], ['Subscriptions and memberships', 3748], ['Staff', 6500]].map(([t, v]) => { const bar = el('i'); bar.style.width = v / 65 + '%'; return el('div', 'mcost', el('span', '', t), el('b', '', money(v)), el('div', '', bar)); }), el('p', 'mtotal', 'Every month ', el('b', '', money(11956)))],
  };
  const go = name => { page = name; home(true); };
  function home(focus) {
    $('myacht').hidden = false; $('mvisit').hidden = true; const badge = { 'To do': boat.tasks.filter(t => !t.done).length, Defects: boat.defects.filter(d => !d.fixed).length };
    $('mnav').replaceChildren(...Object.keys(views).map(n => { const b = act(n, '', () => go(n)); if (badge[n]) b.append(el('span', '', badge[n])); if (n === page) b.setAttribute('aria-current', 'page'); return b; }), act('Inspections', '', visit));
    const main = page === 'Sea Breeze', h = el('h3', '', page); h.tabIndex = -1;
    $('mpage').replaceChildren(el('div', 'mhead', Object.assign(el('img'), { src: 'img/moor-boat.webp', alt: '' }), el('div', '', h, el('p', '', main ? 'Sunseeker Manhattan 55, Fort Lauderdale' : 'Sea Breeze'))), ...views[page]());
    if (focus) { $('mpage').scrollTop = $('moor-try').scrollTop = 0; h.focus({ preventScroll: true }); }
  }
  function visit() {
    $('myacht').hidden = true; $('mvisit').hidden = false; a = i = 0; done = ''; moving = false;
    items = plan.flatMap(([, , , list, hints], area) => list.map((t, n) => ({ area, t, hint: hints[n], r: '', note: '' }))); log.add('Visit', 'Arrival saved. Start at the deck.'); draw(true);
  }
  const of = n => items.filter(x => x.area === n), current = () => of(a)[i];
  const next = () => { if (i + 1 < of(a).length) i++; else { const open = plan.findIndex((_, n) => of(n).some(x => !x.r)); if (open < 0) done = 'review'; else { a = open; i = Math.max(0, of(a).findIndex(x => !x.r)); } } draw(true); };
  function spots() {
    $('mspots').replaceChildren(...plan.map(([name, x, y], n) => {
      const c = of(n).filter(t => t.r).length, bad = of(n).some(t => t.r === 'attention'), b = act(c === of(n).length ? (bad ? '!' : '✓') : `${c}/${of(n).length}`, bad ? 'bad' : c === of(n).length ? 'ok' : '', () => { if (done === 'closed') return; done = ''; a = n; i = Math.max(0, of(n).findIndex(t => !t.r)); draw(true); });
      b.style.left = x + '%'; b.style.top = y + '%'; b.setAttribute('aria-label', `${name}, ${c} of ${of(n).length} checked`); if (n === a && !done) b.setAttribute('aria-current', 'step'); return b;
    }));
  }
  const count = r => items.filter(x => x.r === r).length;
  const summary = () => [[count('observed'), 'observed'], [count('attention'), count('attention') === 1 ? 'needs attention' : 'need attention'], [count('not'), 'not verified'], [count('na'), count('na') === 1 ? 'does not apply' : 'do not apply']].filter(([n]) => n).map(([n, t]) => `${n} ${t}`).join(', ');
  function draw(focus) {
    spots(); const box = $('mstep'), checked = items.filter(x => x.r).length;
    if (done) {
      const bad = items.filter(x => x.r === 'attention'), list = el('ul', 'found', ...bad.map(x => el('li', '', el('b', '', x.t), x.note || 'No note', ...(x.defect ? [el('small', '', 'Defect created')] : []))));
      box.replaceChildren(el('h3', '', done === 'closed' ? 'The owner knows how the boat is' : 'Everything is checked'), el('p', '', summary() + '.'), ...(bad.length ? [list] : [el('p', '', 'Nothing needs attention.')]),
        done === 'closed' ? act('Back to Sea Breeze', 'go', () => go('Sea Breeze')) : act('Finish the visit and tell the owner', 'go', () => { done = 'closed'; boat.visit = summary() + '.'; log.add('Owner', `Gets a summary: ${summary()}.`); draw(true); }));
    } else {
      const x = current(), bar = el('i'); bar.style.width = checked / items.length * 100 + '%';
      const answers = el('div', 'answers', ...results.map(([k, t, s]) => { const b = act(el('span', '', s), k, () => { if (moving) return; x.r = k; if (k === 'attention') { x.note ||= x.hint; log.add(plan[a][0], `“${x.t}” needs attention.`); return draw(); } moving = true; draw(); setTimeout(() => { moving = false; next(); }, calm.matches ? 0 : 420); }); b.append(t); b.setAttribute('aria-pressed', x.r === k); return b; }));
      const extra = [];
      if (x.r === 'attention') {
        const note = Object.assign(el('textarea'), { value: x.note, rows: 2, maxLength: 120 }); note.oninput = () => { x.note = note.value; }; note.setAttribute('aria-label', 'Note');
        extra.push(note, el('div', 'extras', x.photo ? Object.assign(el('img'), { src: 'img/moor-valve.webp', alt: 'Sample photo of a valve' }) : act('Add a sample photo', 'small', () => { x.photo = true; log.add('Photos', 'The photo stays with this item.'); draw(); }), x.defect ? el('b', '', 'Defect created') : act('Create a defect', 'small', () => { x.defect = true; boat.defects.unshift({ t: x.note || x.t, sub: 'Found in today’s inspection' }); log.add('Defects', `New open defect: ${x.note || x.t}`); draw(); })), act('Next', 'go', next));
      }
      box.replaceChildren(el('div', 'where', el('b', '', plan[a][0]), el('span', '', `${i + 1} of ${of(a).length}`)), el('div', 'prog', bar), el('p', 'fine', `${checked} of ${items.length} checked in this visit`), el('h3', '', x.t), answers, ...extra);
    }
    if (focus) { const h = box.querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function start() {
    boat = { run: 0, visit: '', tasks: [['Clean the AC water strainers', 'Today'], ['Replace the generator exhaust elbow', 'In 5 days'], ['Generator oil and filters', 'In 14 h'], ['Engine mounts inspection', 'Next month']].map(([t, when]) => ({ t, when })),
      defects: [{ t: 'Port engine water pump leaking', sub: 'High, engine room', high: true }, { t: 'Rust on the generator exhaust elbow', sub: 'Normal, engine room' }, { t: 'Salon window leaks in heavy rain', sub: 'Low, in repair' }] };
    page = 'Sea Breeze'; log.clear(); log.add('Sea Breeze', 'The numbers come from the equipment, the tasks and the expenses of this boat.'); home();
  }
  $('mleave').onclick = () => go('Sea Breeze');
  $('mreset').onclick = start; start();
}

/* Lucky: a chat that hands the inbox to the email agent */
{
  const log = logger('klog'), groups = [['Action required', 'act', 'These need an answer or have a date.'], ['Job related', 'job', 'Internships and applications.'], ['Important, info only', 'info', 'Good to know. Nothing to do.'], ['News and low priority', 'news', 'They can wait.']];
  const mail = [
    [0, 'University', 'Professor', 'The due date of the project is tomorrow', 'Homework or a deadline'], [0, 'Personal', 'Dentist office', 'Action required: confirm your visit', 'Needs an answer'],
    [1, 'Personal', 'Recruiting team', 'Your application: next step', 'Follow up on an application'], [1, 'Personal', 'Job alerts', 'Data analyst internship in Miami', 'New opening'], [1, 'Personal', 'Job alerts', 'Automation internship, remote', 'New opening'],
    [2, 'University', 'Course page', 'Homework 4 was graded', 'Grade or announcement'], [2, 'Personal', 'Online store', 'Receipt for your keyboard', 'Receipt'],
    [3, 'University', 'Campus news', 'Events this week', 'General news'], [3, 'Personal', 'Newsletter', 'What’s new this month', 'General news'],
  ];
  const jobs = [
    ['LinkedIn', 'Automation intern', 'Logistics startup, Miami', '3 hours ago', 'Python, Apps Script'], ['LinkedIn', 'AI agents intern', 'Software company, remote', '5 hours ago', 'Python, Ollama'], ['LinkedIn', 'Junior web developer', 'Design agency, Fort Lauderdale', 'Yesterday', 'JavaScript, Next.js'],
    ['Handshake', 'Data analyst intern', 'Hospital network, Miami', '2 hours ago', 'Python, spreadsheets'], ['Handshake', 'Student developer', 'University lab, on campus', 'Yesterday', 'Python, JavaScript'],
    ['Indeed', 'Operations intern', 'Property company, Doral', '2 days ago', 'Spreadsheets, Apps Script'],
  ];
  let run = 0, busy = false, read = false, model = 'Llama 3.1';
  const chat = $('kchat'), wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms));
  const down = node => { if (innerWidth < 821) node.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); else chat.scrollTo({ top: node.offsetTop - 20, behavior: calm.matches ? 'auto' : 'smooth' }); };
  const say = (who, ...kids) => { const m = el('div', 'kmsg ' + who, el('span', 'kface', who === 'me' ? 'You' : 'L'), el('div', 'kbody', ...kids)); chat.append(m); down(m); return m; };
  const rows = list => el('ul', 'kmail', ...list.map(([g, box, from, subject, why], n) => { const li = el('li', groups[g][1], el('div', '', el('b', '', from), el('span', '', subject)), el('small', '', `${box}. ${why}.`)); li.style.animationDelay = n * 70 + 'ms'; return li; }));
  const of = g => mail.filter(m => m[0] === g);
  function chips() {
    const list = read ? ['What should I do first?', 'Find recent job posts', 'What can I ignore?', 'Answer the dentist'] : ['Review my inbox', 'Find recent job posts', 'What can you do?'];
    $('kchips').replaceChildren(...list.map(t => { const b = act(t, '', () => ask(t)); b.disabled = busy; return b; })); $('kreview').disabled = $('kjobs').disabled = $('ksend').disabled = busy;
  }
  async function think(steps) {
    const mine = run, box = el('ul', 'ksteps'), m = say('bot', box);
    for (const [who, what] of steps) { const li = el('li', '', what); box.append(li); log.add(who, what); down(m); await wait(750); if (mine !== run) return null; li.className = 'ok'; }
    return m;
  }
  async function review() {
    const m = await think([['Lucky', 'This is a job for Marian, the email agent.'], ['Marian', 'Opening the inbox. I only read.'], ['Marian', 'Reading the last 24 hours.'], ['Marian', 'Putting each email in its group.']]); if (!m) return;
    const open = el('div', 'kreport'), tabs = el('div', 'kgroups', ...groups.map(([name, cls], g) => { const b = act('', cls, () => show(b, of(g), groups[g][2])); b.append(el('strong', '', of(g).length), name); return b; })), all = act('See all 9 by group', 'plain', () => show(null, mail, 'All the emails, by group.'));
    const show = (b, list, text) => { [...tabs.children].forEach(x => x.setAttribute('aria-pressed', x === b)); open.replaceChildren(el('p', '', text), rows(list)); };
    m.querySelector('.kbody').replaceChildren(el('h4', '', 'Marian’s report, last 24 hours'), el('p', '', 'You got 9 emails and 2 need you. The project is due tomorrow, and the dentist is waiting for an answer.'), tabs, open, all);
    show(tabs.children[0], of(0), groups[0][2]); read = true; log.add('Marian', '9 emails in 4 groups. Nothing was sent or deleted.'); down(m);
  }
  async function posts() {
    const m = await think([['Lucky', 'This is a job for Laburo, the job agent.'], ['Laburo', 'Looking at LinkedIn, Handshake and Indeed.'], ['Laburo', 'Comparing each post with your skills.']]); if (!m) return;
    const list = el('ul', 'kmail kjobs'), sites = ['All', 'LinkedIn', 'Handshake', 'Indeed'], pick = el('div', 'kchips ksites');
    const card = ([site, title, place, when, match], n) => {
      const b = act('Prepare application', 'plain', async () => {
        if (busy) return; busy = true; chips(); const mine = run; say('me', el('p', '', `Prepare the application for ${title}.`));
        const d = await think([['Laburo', 'Reading the post.'], ['Laburo', 'Choosing what to show from your resume.']]); if (!d || mine !== run) return;
        d.querySelector('.kbody').replaceChildren(el('h4', '', title), el('p', '', `Draft ready. It starts with what matches the post: ${match}.`), el('ul', 'ksteps', ...['Resume attached', 'Contact details filled in', 'Short answer about why you want the job'].map(t => el('li', 'ok', t))), el('p', '', 'Read it before you send it. I don’t send anything for you.'));
        log.add('Laburo', 'The draft waits for a person to review it.'); down(d); busy = false; chips();
      });
      const li = el('li', 'job', el('div', '', el('b', '', title), el('span', '', place)), el('small', '', `${site}, ${when.toLowerCase()}. Matches ${match}.`), b); li.style.animationDelay = n * 70 + 'ms'; return li;
    };
    const show = site => { const some = jobs.filter(j => site === 'All' || j[0] === site); list.replaceChildren(...some.map(card)); [...pick.children].forEach((b, n) => b.setAttribute('aria-pressed', sites[n] === site)); };
    pick.append(...sites.map(x => act(x === 'All' ? `All ${jobs.length}` : `${x} ${jobs.filter(j => j[0] === x).length}`, '', () => show(x))));
    m.querySelector('.kbody').replaceChildren(el('h4', '', 'Recent posts'), el('p', '', 'I found 6 posts that match your skills. The newest one is from 2 hours ago.'), pick, list); show('All');
    log.add('Laburo', '6 sample posts from 3 sites.'); down(m);
  }
  const answer = {
    first: ['Start with the project, because it’s due tomorrow. Then confirm the visit with the dentist. The rest can wait.', () => rows(of(0))],
    jobs: ['There are 3. The recruiting team goes first, because it’s about an application you already sent.', () => rows(of(1))],
    info: ['2 emails, and there’s nothing to do. Homework 4 has a grade, and there’s a receipt.', () => rows(of(2))],
    skip: ['These 2. They’re general news.', () => rows(of(3))],
    send: ['I can’t do that. Marian only reads the email. It never sends or deletes anything.'],
    help: ['I give each job to the right agent. Marian reads and sorts the inbox. Laburo looks for job posts.'],
    none: ['This is a sample chat, so I only know about this inbox and a few job posts. Ask me what to do first, what you can ignore, or for recent job posts.'],
  };
  const kind = q => /laburo|posts?\b|opening|linkedin|handshake|indeed|apply/i.test(q) ? 'posts' : /review|check|read|summar|inbox|emails?$/i.test(q) ? 'review' : /answer|reply|send|delete|write|dentist/i.test(q) ? 'send' : /job|intern|recruit|work/i.test(q) ? 'jobs' : /ignore|wait|skip|news|low/i.test(q) ? 'skip' : /first|urgent|today|due|need|action|important thing/i.test(q) ? 'first' : /grade|receipt|homework|info/i.test(q) ? 'info' : /what can you|help|who are|hello|^hi\b/i.test(q) ? 'help' : 'none';
  async function ask(q) {
    q = q.trim(); if (!q || busy) return; busy = true; const mine = run; say('me', el('p', '', q)); chips();
    const k = kind(q);
    if (k === 'review' || (!read && ['first', 'jobs', 'info', 'skip'].includes(k))) await review();
    if (k === 'posts') await posts();
    if (k !== 'review' && k !== 'posts' && mine === run) {
      const m = say('bot', el('p', 'kdots', 'Thinking')); log.add(model, model === 'Gemini' ? 'Answering from the cloud.' : 'Answering from my own computer.'); await wait(800); if (mine !== run) return;
      m.querySelector('.kbody').replaceChildren(el('p', '', answer[k][0]), ...(answer[k][1] ? [answer[k][1]()] : [])); down(m);
    }
    if (mine === run) { busy = false; chips(); }
  }
  function start() { run++; busy = read = false; chat.replaceChildren(); log.clear(); log.add('Lucky', 'Ready. Marian is active.'); say('bot', el('p', '', 'Hi Tiago. Marian, the email agent, is ready. Do you want me to review your inbox?')); chat.scrollTop = 0; chips(); }
  $('kreview').onclick = () => ask('Review my inbox'); $('kjobs').onclick = () => ask('Find recent job posts'); $('kclear').onclick = start;
  $('kform').onsubmit = e => { e.preventDefault(); if (busy) return; const q = $('kask').value; $('kask').value = ''; ask(q); };
  document.querySelectorAll('[name=kmodel]').forEach(r => { r.onchange = () => { model = r.value; log.add('Model', model === 'Gemini' ? 'Now Gemini answers, in the cloud.' : 'Now Llama 3.1 answers, on my computer.'); }; });
  start();
}
}
