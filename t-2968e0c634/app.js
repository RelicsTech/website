// The page around the city: choose a problem, narrow it down, try the fixes, keep a note for the specialists.
import * as city from './city.js?v=1';
const $ = (s, el = document) => el.querySelector(s), page = $('#page'), root = document.documentElement, canvas = $('#city'), signs = $('#signs');
const GUIDES = 'https://relicstech.site/guides/', SERVER = 'https://discord.gg/GBMChN9PAj';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// name, guide, fault shown in the city, overview place, place of every step, steps inside the case, step each "what do you see" row leads to
const PROBLEMS = {
  power: ['It won’t turn on', 'pc-wont-turn-on', 'power', 'power', ['power', 'cable', 'all', 'ram', 'port', 'battery'], [1, 2, 3, 5], [0, 2, 'black', 1]],
  black: ['The fans spin, the screen stays black', 'no-display-black-screen', 'black', 'screen', ['screen', 'port', 'gpu', 'ram', 'leds', 'battery'], [2, 3, 5], [0, 'gpu/4', 3, 2]],
  restart: ['It restarts by itself', 'pc-restarts-randomly', 'restart', 'power', ['cool', 'screen', 'screen', 'cable', 'battery', 'ram'], [3], [0, 1, 4, 2]],
  blue: ['I get blue screens', 'blue-screen-bsod', 'blue', 'screen', ['screen', 'screen', 'screen', 'screen', 'ram', 'gpu'], [], [1, 4, 5, 4]],
  games: ['Games stutter or run slowly', 'games-stutter-low-fps', 'games', 'gpu', ['port', 'cool', 'gpu', 'screen', 'ram', 'screen'], [], [0, 1, 5, 5]],
  slow: ['Windows is slow', 'windows-11-running-slow', 'slow', 'all', ['screen', 'screen', 'drive', 'drive', 'screen', 'power'], [], [1, 3, 1, 4]],
  gpu: ['The graphics card is not found', 'gpu-not-detected', 'gpu', 'gpu', ['screen', 'gpu', 'cable', 'port', 'gpu', 'battery', 'gpu'], [1, 2, 6], [1, 4, 4, 2]],
  hot: ['It gets too hot', 'high-cpu-temperature', 'hot', 'cool', ['cool', 'cool', 'cool', 'cool', 'fans', 'battery'], [1, 2, 3], [2, 1, 4]],
  loud: ['The fans are too loud', 'loud-pc-fans', 'loud', 'fans', ['fans', 'cool', 'cool', 'battery', 'gpu', 'cool'], [1, 4, 5], [2, 3, 4, 0]],
  drive: ['A drive does not show up', 'ssd-not-showing', 'drive', 'drive', ['battery', 'drive', 'screen', 'screen', 'screen', 'drive'], [1], [1, 3, 4, 'note']],
  wifi: ['Wi-Fi is slow or keeps dropping', 'wifi-slow-or-dropping', 'wifi', 'ports', ['ports', 'ports', 'ports', 'screen', 'screen', 'ports', 'screen'], [], [1, 3, 2, 4]],
  build: ['I want to build or upgrade a PC', 'pc-build-checklist', 'build', 'site', ['all', 'cool', 'ram', 'power', 'gpu', 'drive'], [], null],
};
const GROUPS = [['It won’t start properly', 'power', 'black', 'restart'], ['It crashes or is slow', 'blue', 'games', 'slow', 'gpu'], ['It is hot or loud', 'hot', 'loud'], ['Something is missing', 'drive', 'wifi'], ['New parts', 'build']];
const PART = {
  cool: ['The processor does the thinking, and it gets hot doing it. The tower on top carries that heat away.', 'hot', 'loud', 'restart'],
  ram: ['Memory holds everything your PC is working on right now. A stick that sits badly stops the whole city.', 'black', 'blue', 'power'],
  gpu: ['The graphics card draws every picture you see. It is big, hungry for power and hangs in one slot.', 'games', 'gpu', 'black'],
  power: ['The power supply feeds every other part. If it fails, all the lights go out.', 'power', 'restart'],
  drive: ['Your files and Windows live here. A full or worn drive slows everything down.', 'drive', 'slow'],
  ports: ['Everything that comes from outside arrives here: network, Wi-Fi, USB and sound.', 'wifi'],
  screen: ['The monitor only shows what it gets. Many black screens are just a cable in the wrong port.', 'black', 'blue', 'slow'],
  site: ['Room for something new. Check that the parts fit together before you order them.', 'build'],
};
const MORE = [[/testing RAM|Test the RAM/, 'check-ram-for-errors', 'How to test RAM'], [/clean (GPU )?(driver )?install|Clean-install|driver install/i, 'clean-gpu-driver-install', 'How to clean-install the driver'], [/high CPU temperatures/, 'high-cpu-temperature', 'How to fix high temperatures']];
const ASK = [['When do you want to buy?', 'Within the next 7 days'], ['Budget and country', '1,200 €, Germany'], ['What will you use it for, and at which resolution?', 'Games at 1440p'], ['Looks, size or parts you already own', 'Small and quiet, I have an SSD'], ['Do you need Wi-Fi, a monitor, a keyboard?', 'Wi-Fi, no monitor']];
const WARN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8M6.6 6.6a8 8 0 1 0 10.8 0"/></svg>';

let guides, live = false, three = null;
const log = {};   // per problem: { seen, order, tried: { step: 'no' | 'skip' | 'yes' }, extra }
const entry = id => log[id] ||= { seen: '', order: guides[PROBLEMS[id][1]].steps.map((_, i) => i), tried: {}, extra: {} };
const rows = ids => `<ul class="rows">${ids.map(id => `<li><a href="#${id}">${PROBLEMS[id][0]}</a></li>`).join('')}</ul>`;
const foot = `<p class="foot">Everything you enter stays on this page and is gone when you close it. No cookies, no tracking. The page is hosted on GitHub Pages, which may log IP addresses (<a href="https://relicstech.site/#privacy">privacy</a>). Not affiliated with Discord.</p>`;

const PAGES = {
  home: () => [`<h1 tabindex="-1">Your PC is a city. Something is stuck.</h1>`, `<p class="big">What does it do? We take you to the part that is most likely behind it, and you try the fixes one by one.</p>${GROUPS.map(([name, ...ids]) => `<h3>${name}</h3>${rows(ids)}`).join('')}<p>You can also tap a building. The same fixes to read at your own pace: <a href="${GUIDES}">all written guides</a>.</p>${foot}`, 'all', null],
  part: id => [`<a class="back" href="#">All problems</a><h2 tabindex="-1">${city.PARTS[id][0]}</h2>`, `<p class="big">${PART[id][0]}</p><h3>${id === 'site' ? 'Plan it' : 'Problems that often start here'}</h3>${rows(PART[id].slice(1))}`, id, null],
  problem: id => {
    const [name, guide, f, spot, , , jump] = PROBLEMS[id], { causes } = guides[guide];
    if (id === 'build') return [`<a class="back" href="#">All problems</a><h2 tabindex="-1">Plan your new PC</h2>`, `<p class="big">Six checks before you order anything, then a short list of questions our build team needs from you.</p><div class="acts"><a class="btn main" href="#build/0">Start the checks</a><a class="btn" href="#build/note">To the questions</a></div>`, spot, f];
    return [`<a class="back" href="#">All problems</a><h2 tabindex="-1">${name}</h2>`, `<p class="big">What do you see exactly? The usual cause is underneath.</p><ul class="rows">${causes.map(([see, why], i) => `<li><button type="button" data-see="${i}"><span>${esc(see)}<small>${esc(why)}</small></span></button></li>`).join('')}<li><button type="button" data-see="-1">Something else, or not sure</button></li></ul>`, spot, f];
  },
  step: (id, at) => {
    const [name, guide, f, , spots, inside] = PROBLEMS[id], e = entry(id), n = e.order[at], [head, body] = guides[guide].steps[n], build = id === 'build', more = MORE.find(m => m[0].test(body) && m[1] !== guide);
    const turn = at && spots[e.order[at - 1]] === spots[n] ? (at % 2 ? 26 : -20) : 0;
    return [`<a class="back" href="#${id}">${build ? 'Plan your new PC' : name}</a><h2 tabindex="-1">${esc(head)}</h2>`, `<div class="trail" role="img" aria-label="Step ${at + 1} of ${e.order.length}">${e.order.map((s, i) => `<i class="${i === at ? 'now' : e.tried[s] === 'skip' ? 'skip' : e.tried[s] ? 'did' : ''}"></i>`).join('')}<span>${at + 1} of ${e.order.length}</span></div>
${inside.includes(n) ? `<p class="safe">${WARN}<span>Shut down and unplug the PC first. Never open the power supply. On a laptop, ask us before you open it.</span></p>` : ''}<p class="big">${esc(body)}</p>${more ? `<p><a href="${GUIDES}${more[1]}/">${more[2]}</a></p>` : ''}
<div class="acts">${build ? '<button type="button" class="btn main" data-did="no">Checked</button><button type="button" class="btn" data-did="skip">Not sure</button>' : '<button type="button" class="btn main" data-did="yes">That fixed it</button><button type="button" class="btn" data-did="no">Still broken</button>'}</div>${build ? '' : '<button type="button" class="link" data-did="skip">I can’t do this one, skip it</button>'}`, spots[n], f, turn];
  },
  fixed: id => [`<h2 tabindex="-1">The lights are back on.</h2>`, `<p class="big">Nice work. Watch it for a few days. If the problem comes back, start with the step that helped: ${esc(guides[PROBLEMS[id][1]].steps[+Object.keys(entry(id).tried).find(s => entry(id).tried[s] === 'yes') || 0][0].toLowerCase())}.</p><div class="acts"><a class="btn main" href="#">Back to the city</a><a class="btn" href="${GUIDES}${PROBLEMS[id][1]}/">Read the full guide</a></div>`, 'all', 'fixed'],
  note: id => {
    const build = id === 'build', e = entry(id), fields = build ? ASK : [['Windows version', 'Windows 11'], ['Your PC or its parts', 'Ryzen 5 7600, RTX 4060, 16 GB RAM'], ['When did it start?', 'Yesterday, after an update']];
    return [`<a class="back" href="#${id}">${build ? 'Plan your new PC' : PROBLEMS[id][0]}</a><h2 tabindex="-1">${build ? 'What our build team needs' : 'Time for a second pair of eyes'}</h2>`, `<p class="big">${build ? 'Fill in what you know. The list writes itself below.' : e.seen && guides[PROBLEMS[id][1]].causes[3]?.[0] === 'Shows as RAW' && e.seen === 'Shows as RAW' ? 'Do not format the drive if it holds data. Ask us first.' : 'You have done the groundwork. This note tells a specialist what you already tried, so nobody asks you twice.'}</p>
${fields.map(([q, p], i) => `<label for="f${i}">${q}</label><input id="f${i}" data-field="${i}" type="text" maxlength="160" autocomplete="off" placeholder="${p}" value="${esc(e.extra[i] || '')}">`).join('')}
<label for="note">Your note</label><textarea id="note" spellcheck="false"></textarea>
<div class="acts"><button type="button" class="btn main" id="copy">Copy the note</button><a class="btn" href="${SERVER}" target="_blank" rel="noopener">Open our server</a></div><p id="said" role="status">Our specialists help for free on Discord. Run <b>/getstarted</b> in the ${build ? '<b>pc-building</b>' : '<b>quick-help</b>'} channel there and paste the note as your answer.</p>`, build ? 'site' : 'all', PROBLEMS[id][2]];
  },
};
function noteText(id) {
  const e = entry(id), steps = guides[PROBLEMS[id][1]].steps, did = k => e.order.filter(s => e.tried[s] === k).map(s => `- ${steps[s][0]}`), val = (i, q) => `${q} ${e.extra[i]?.trim() || '-'}`;
  if (id === 'build') return [...ASK.map(([q], i) => val(i, q.endsWith('?') ? q : q + ':')), ...(did('skip').length ? ['', 'Not sure about:', ...did('skip')] : [])].join('\n');
  return [`Problem: ${PROBLEMS[id][0]}`, ...(e.seen ? [`What I see: ${e.seen}`] : []), val(2, 'Started:'), val(0, 'Windows:'), val(1, 'PC:'), '', 'Already tried, did not help:', ...(did('no').length ? did('no') : ['- nothing yet']), ...(did('skip').length ? ['', 'Could not do:', ...did('skip')] : [])].join('\n');
}

// ----- showing a page and flying there -----
let where = { kind: 'home' };
function room() {   // the part of the screen the city has for itself
  const v = $('#view'), r = v?.getBoundingClientRect();
  if (r?.height) return { x: 0, y: Math.max(40, r.top + scrollY - 6), w: innerWidth, h: r.height + 26 };
  const x = Math.min($('#page').offsetWidth + 30, innerWidth * .6); return { x, y: 40, w: innerWidth - x - 20, h: innerHeight - 70 };
}
function read() {
  const [id, at] = location.hash.slice(1).split('/');
  if (id === 'part' && PART[at]) return { kind: 'part', id: at };
  if (!Object.hasOwn(PROBLEMS, id)) return { kind: 'home' };
  if (at === 'note' || at === 'fixed') return { kind: at, id };
  return at !== undefined && entry(id).order[+at] !== undefined ? { kind: 'step', id, at: +at } : { kind: 'problem', id };
}
function show(first) {
  where = read(); const [top, body, spot, f, turn] = PAGES[where.kind](where.id, where.at);
  page.className = where.kind; page.innerHTML = where.kind === 'home' ? `${top}<div id="view"></div><div class="sheet">${body}</div>` : `<div id="view"></div><div class="sheet">${top}${body}</div>`;
  if (where.kind === 'note') $('#note').value = noteText(where.id);
  root.classList.toggle('night', f === 'power'); $('meta[name=theme-color]').content = f === 'power' ? '#46304f' : '#ff9d86';
  scrollTo(0, 0); if (!first) $('h1, h2', page).focus({ preventScroll: true });
  if (live) { city.room(room()); f === 'fixed' ? city.celebrate() : city.fault(f); city.fly(spot, turn); }
}
const go = hash => { if (location.hash === '#' + hash) show(); else location.hash = hash; };
addEventListener('hashchange', () => show());
page.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const { id, at } = where;
  if (b.dataset.see) {
    const i = +b.dataset.see, p = PROBLEMS[id], to = i < 0 ? 0 : p[6][i], all = guides[p[1]].steps.map((_, n) => n);
    log[id] = { ...entry(id), seen: i < 0 ? '' : guides[p[1]].causes[i][0], tried: {}, order: all };
    if (to === 'note') return go(`${id}/note`);
    if (typeof to === 'string') { const [other, n] = to.split('/'); log[other] = null; const o = entry(other); if (n) o.order = [+n, ...o.order.filter(s => s !== +n)]; return go(n ? `${other}/0` : other); }
    entry(id).order = [to, ...all.filter(n => n !== to)]; return go(`${id}/0`);
  }
  if (b.dataset.did) {
    const e2 = entry(id); e2.tried[e2.order[at]] = b.dataset.did;
    return go(b.dataset.did === 'yes' ? `${id}/fixed` : at + 1 < e2.order.length ? `${id}/${at + 1}` : `${id}/note`);
  }
  if (b.id === 'copy') { const n = $('#note'); try { await navigator.clipboard.writeText(n.value); } catch { n.select(); document.execCommand('copy'); } b.textContent = 'Copied'; setTimeout(() => { if (b.isConnected) b.textContent = 'Copy the note'; }, 2200); }
});
page.addEventListener('input', e => { const i = e.target.dataset.field; if (i === undefined) return; entry(where.id).extra[i] = e.target.value; $('#note').value = noteText(where.id); });

// ----- signs, touching and turning the city -----
const sign = {}; for (const [id, [name]] of Object.entries(city.PARTS)) { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.textContent = name; b.onclick = () => go('part/' + id); signs.append(b); sign[id] = b; }
function draw() {
  const on = where.kind === 'home' && !city.flying() && scrollY < 60; signs.classList.toggle('on', on); if (!on) return;
  const r = room(), put = [];
  for (const id in sign) {
    const b = sign[id], [x, y, front] = city.place(id), w = b.offsetWidth, h = b.offsetHeight, X = Math.min(innerWidth - w - 8, Math.max(r.x + 6, x - w / 2)), Y = y - h - 8;
    const free = front && Y > r.y - 30 && Y < r.y + r.h && !put.some(([a, c, d]) => X < a + d + 6 && X + w + 6 > a && Math.abs(Y - c) < h + 6); if (free) put.push([X, Y, w]);
    b.style.visibility = free ? '' : 'hidden'; b.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px)`;
  }
}
let held = null;
canvas.addEventListener('pointerdown', e => { held = [e.clientX, e.clientY, 0]; });
addEventListener('pointermove', e => {
  if (!live) return;
  if (held) { const dx = e.clientX - held[0], dy = e.clientY - held[1]; held[2] += Math.abs(dx) + Math.abs(dy); held[0] = e.clientX; held[1] = e.clientY; if (held[2] > 6) { canvas.classList.add('held'); city.look(dx * .28, e.pointerType === 'mouse' ? dy * .2 : 0, true); } return; }
  if (e.target === canvas && e.pointerType === 'mouse') { const id = city.hit(e.clientX, e.clientY); canvas.classList.toggle('over', !!id); for (const k in sign) sign[k].classList.toggle('lit', k === id); }
});
const drop = e => { if (!held) return; const tap = held[2] < 7 && e.type === 'pointerup'; held = null; canvas.classList.remove('held'); city.look(0, 0, false); if (tap && e.target === canvas) { const id = city.hit(e.clientX, e.clientY); if (id) go('part/' + id); } };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

// ----- start -----
try { guides = await (await fetch('guides.json?v=1')).json(); } catch { page.innerHTML = `<h1>The fixes did not load.</h1><p class="big">Check your connection and <a href="">reload the page</a>, or read <a href="${GUIDES}">our written guides</a>.</p>`; throw new Error('guides missing'); }
show(true); await document.fonts.load('800 40px Gabarito').catch(() => {});
three = city.start(canvas, { calm: matchMedia('(prefers-reduced-motion: reduce)').matches, draw }); live = !!three;
if (live) { show(true); requestAnimationFrame(() => canvas.classList.add('on')); } else root.classList.add('flat');
let width = innerWidth, height = innerHeight;
addEventListener('resize', () => { if (!live || (innerWidth === width && Math.abs(innerHeight - height) < 130)) return; width = innerWidth; height = innerHeight; three.resize(); city.room(room()); const [, , spot, , turn] = PAGES[where.kind](where.id, where.at); city.fly(spot, turn); });   // a phone's browser bar changes the height a little: ignore that
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); live = false; canvas.classList.remove('on'); root.classList.add('flat'); });
