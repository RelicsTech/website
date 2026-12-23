{
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const INVITE = 'https://discord.gg/GBMChN9PAj';

/* ---------- content ---------- */
const COLORS = { mika: '#b4574b', juno: '#4f7d5b', Nova: '#2c6f8a', Rey: '#80589c', you: '#5b6475' };
const PROS = ['Nova', 'Rey'];
const avatar = who => who === 'RelicBot' ? '<i class="av bot"></i>' : `<i class="av" style="background:${COLORS[who]}">${who[0].toUpperCase()}</i>`;
// attr: data-a / data-b = second in which the message appears / disappears in the scene
const msg = (who, body, { attr = '', used = '', only = false } = {}) => `<div class="msg${only ? ' only' : ''}" ${attr}>
  ${used ? `<small class="used">${used}</small>` : ''}${avatar(who)}
  <div><span class="who${PROS.includes(who) ? ' pro' : ''}">${who}</span>${who === 'RelicBot' ? '<span class="app">APP</span>' : ''}<small>4:12 PM</small>${body}</div></div>`;
const at = name => `<span class="at">@${name}</span>`;
const embed = (title, body) => `<div class="embed"><h4>${title}</h4>${body}</div>`;
const KINDS = { build: '🔨 Build Help', upgrade: '⬆️ Upgrade Help', laptop: '💻 Laptop Help', prebuilt: '🖥️ Prebuilt Help' };
const BUILD_Q = ['When are you planning to purchase your PC parts?', "What's your total budget, and which country are you purchasing from?", 'What will you primarily use the PC for, and at which resolution?', "Do you have any preferences regarding the build's appearance or design?", 'Should peripherals be included in your budget?', 'Which connectivity options are required?'];
const FORMS = {
  build: ['PC Build Questionnaire', BUILD_Q],
  upgrade: ['Upgrade Help Questions', ['When do you intend to buy the parts?', 'What is your country and budget for the upgrade?', 'Which parts do you want to upgrade?', 'What are your aims for the upgrade?', 'What parts are in your current build?']],
  laptop: ['💻 Laptop Recommendation Form', ['When are you planning to purchase your laptop?', "What's your maximum budget, and which country are you buying from?", 'What software, workloads, or games do you intend to use?', 'Do you have any preferences regarding screen size, weight or design?', 'How long should the battery last during typical use?']],
  prebuilt: ['Prebuilt PC Questionnaire', BUILD_Q],
};
const form = kind => embed(FORMS[kind][0], `Please provide answers to all questions in one message.<ol>${FORMS[kind][1].map(q => `<li>${q}</li>`).join('')}</ol>`);
const kindButtons = tag => `<div class="btns">${Object.entries(KINDS).map(([k, label], i) => `<${tag} data-kind="${k}"${tag === 'button' ? ' type="button"' : ''} class="${i % 2 ? '' : 'pri'}">${label}</${tag}>`).join('')}</div>`;
const ONLY_YOU = '<small>Only you can see this</small>';

/* ---------- the scene ---------- */
const row = (name, attr = '') => `<p class="ch" ${attr}>${name}</p>`;
const pane = (id, title, a, b, body, foot) => `<div class="pane" id="${id}" data-a="${a}" ${b ? `data-b="${b}"` : ''}><b>${title}</b><div class="log"><div>${body}</div></div>${foot || `<div class="fake"><span>Message #${title}</span></div>`}</div>`;
const GENERAL = msg('juno', '<p>Is it normal that I open the side panel just to look at it?</p>') + msg('Nova', '<p>That is most of the hobby, yes</p>') + msg('mika', '<p>What is thermal paste even for?</p>') + msg('Rey', '<p>It fills the tiny gaps between CPU and cooler. A pea-sized drop is enough.</p>') + msg('mika', '<p>So not the whole tube. Good to know</p>')
  + msg('Rey', '<p>Morning! What is everyone building this week?</p>') + msg('juno', '<p>Finally moving my PC off the carpet</p>')
  + msg('Rey', '<p>Your fans say thank you</p>') + msg('mika', '<p>Hi, I want to build my first PC. Where do I ask?</p>')
  + msg('Nova', '<p>Welcome! Head to <span class="at"># pc-building</span> and run /getstarted there.</p>');

const PEOPLE = `<h3>Specialist</h3>${PROS.map(n => `<p class="pro">${avatar(n)}${n}</p>`).join('')}<h3>Member</h3>${['mika', 'juno'].map(n => `<p>${avatar(n)}${n}</p>`).join('')}<h3>Bot</h3><p>${avatar('RelicBot')}RelicBot</p>`;
$('#crew').innerHTML = `<div>${PEOPLE}</div>`;

$('#win .z').innerHTML = `
<div id="rail"><i></i><i></i><i></i><i></i></div>
<div id="side"><b>Relics - Tech Support</b><div>
  ${row('👋┊welcome', 'id="c-top"')}${row('📢┊announcements')}${row('🎁┊giveaways')}${row('📜┊rules')}
  <h3>General</h3>${row('😊┊general', 'data-on="0-5.2 29-99"')}${row('🖥️┊tech-general')}${row('📷┊media')}${row('⚙️┊bot-commands')}
  <h3>Support Request</h3>${row('⚡┊quick-help')}${row('🎫┊tech-support')}${row('💽┊pc-building', 'id="c-build" data-on="5.2-23.6"')}${row('⌨️┊peripherals')}${row('⭐┊ratings')}
  <h3>🎟 Tickets</h3>${row('🟢tech-support-juno', 'id="c-ticket" data-b="29" data-on="23.6-29"')}
</div></div>
${pane('p-general', '😊┊general', 0, 0, GENERAL)}
${pane('p-build', '💽┊pc-building', 5.2, 23.6,
  msg('Rey', '<p>Measure your desk before you pick a case. Trust me on this one.</p>') + msg('juno', '<p>That case from last week arrived, it looks amazing</p>') + msg('Rey', '<p>Send a picture when the cables are done!</p>')
  + msg('RelicBot', `<p>What kind of help are you looking for today?</p>${kindButtons('span')}${ONLY_YOU}`, { attr: 'id="m-ask" data-a="8.3" data-b="10.5"', only: true })
  + msg('RelicBot', `<p>✅ Your questionnaire is posted! The team is notified as soon as you answer it in this channel.</p>${ONLY_YOU}`, { attr: 'data-a="10.5"', only: true })
  + msg('RelicBot', `<p>Please fill out the following. Build Staff will be notified as soon as you answer: ${at('mika')}</p>${form('build')}`, { attr: 'id="m-form" data-a="10.8"' })
  + msg('mika', '<p>1. This weekend\n2. 1,200 €, Germany\n3. Gaming at 1440p\n4. Small and quiet, please\n5. No, only the PC\n6. Wi-Fi</p>', { attr: 'id="m-answer" data-a="14.6"' })
  + msg('Nova', `<p>Hey ${at('mika')}, got it. 1,200 € is a good budget for 1440p.\nI'll put a parts list together for you.</p>`, { attr: 'id="m-reply" data-a="19.8"' }),
  `<div class="fake" id="f-build"><div id="pop" class="menu"><div><img src="logo.png" alt=""><strong>/getstarted</strong><span>Request assistance from our team.</span></div></div><b id="typed"></b><span id="hint">Message #💽┊pc-building</span></div>`)}
${pane('p-ticket', '🟢tech-support-juno', 23.6, 29,
  msg('juno', '<p>PC turns on, fans spin, but the screen stays black</p>') + msg('Nova', '<p>Did you change anything lately?</p>') + msg('juno', '<p>New RAM yesterday</p>')
  + msg('Nova', '<p>Take one stick out and put the other in the second slot from the CPU.</p>')
  + msg('juno', '<p>IT BOOTS. Thank you!!</p>', { attr: 'data-a="24.6"' })
  + msg('RelicBot', embed('Ticket Close Request', `<p>${at('Nova')} has requested to close this ticket.\nWould you like to <b>confirm</b> or <b>cancel</b> the closure request?\n\n<b>Reason:</b> Solved</p>`) + '<div class="btns"><span id="b-close">🔒 Close</span><span>Cancel</span></div>', { attr: 'id="m-close" data-a="25.6"' }))}
<div id="people" class="people">${PEOPLE}</div>
<div id="ring"></div><svg id="mouse" viewBox="0 0 24 28"><path d="M4 2v20l5.2-4.6 3.3 7.6 3.6-1.6-3.3-7.4H20z"/></svg>`;
$('#card .z').innerHTML = msg('RelicBot', `<p>${at('Build / Upgrade Team')}</p>${embed('🔨 New PC Build Request', `<p>${at('mika')} is looking for PC build advice.\n\n<b>💬 Answer</b>\n<u>Jump to their answer</u> · <u>Questionnaire</u></p>`)}`);

const T = 32;
// Camera stops: second, element to look at, units visible across [wide, tall] screens, tilt x / y / z, place on screen [wide, tall]
const SHOTS = [
  [0, '#win', [1960, 900], 12, -29, 4, [[.755, .5], [.54, .78]]],
  [.6, '#win', [1960, 900], 12, -29, 4, [[.755, .5], [.54, .78]]],
  [3, '#c-top', [660, 430], 7, 25, -1.5],
  [5, '#c-build', [600, 400], 3, 19, 0],
  [7.2, '#f-build', [860, 500], 9, -15, 1],
  [9.6, '#m-ask', [820, 470], 5, -9, 0],
  [11.8, '#m-form h4', [860, 470], 4, 9, 0],
  [13.8, '#m-form li:last-child', [860, 470], 2, 3, 0],
  [15.8, '#m-answer', [820, 470], 4, -11, 0],
  [18.4, '#card', [1000, 560], 8, -23, 2],
  [21, '#m-reply', [840, 470], 4, 9, 0],
  [23.3, '#c-ticket', [600, 400], 3, 22, -1],
  [26, '#m-close .embed', [860, 480], 6, -11, 1],
  [28.2, '#m-close .btns', [800, 460], 4, -5, 0],
  [31, '#p-general', 'cover', 0, 0, 0],
  [32, '#p-general', 'cover', 0, 0, 0],
];
const CLICKS = [[5.2, '#c-build'], [10.2, '#m-ask .btns span'], [23.5, '#c-ticket'], [28.6, '#b-close']];
const CHAPTERS = [[.8, 'pick-a-channel', 4.8], [5.6, 'run-one-command', 9.4], [10.6, 'answer-the-bot', 12.2], [16.2, 'the-team-gets-pinged', 18.4], [22, 'solved-and-closed', 27.6]];

const stage = $('#stage'), world = $('#world'), win = $('#win'), card = $('#card'), tour = $('#tour');
const timed = $$('[data-a],[data-b]', win).map(el => ({ el, a: +(el.dataset.a || 0), b: +(el.dataset.b || 1e3) }));
const lit = $$('[data-on]', win).map(el => ({ el, spans: el.dataset.on.split(' ').map(s => s.split('-').map(Number)) }));
const logs = $$('.log > div', win).map(el => ({ el, rows: timed.filter(i => i.a && el.contains(i.el)) }));
const hero = $('#hero'), typed = $('#typed'), hint = $('#hint'), pop = $('#pop'), mouse = $('#mouse'), ring = $('#ring');
const put = (el, key, v) => { if (el['_' + key] !== v) { el['_' + key] = v; el.style[key] = v; } };

function scene(t, settled) {
  for (const i of timed) { const off = t < i.a || t >= i.b; if (i.el.hidden !== off) i.el.hidden = off; }
  for (const i of lit) i.el.classList.toggle('on', i.spans.some(([a, b]) => t >= a && t < b));
  for (const log of logs) {   // a new message pushes the older ones up
    const last = log.rows.filter(i => t >= i.a && t < i.b).pop(), p = last && !settled ? ease((t - last.a) / .35) : 1;
    put(log.el, 'transform', p < 1 ? `translateY(${((1 - p) * last.el.offsetHeight / log.el.offsetHeight * 100).toFixed(2)}%)` : 'none');
    for (const i of log.rows) put(i.el, 'opacity', i === last ? p.toFixed(2) : '1');
  }
  const n = t < 8.1 ? Math.floor(clamp((t - 6.1) / 1.3) * 11) : 0, text = '/getstarted'.slice(0, n);
  if (typed.textContent !== text) typed.textContent = text;
  hint.hidden = n > 0; pop.hidden = !n;
  for (const [at, sel] of CLICKS) if (sel.includes('b-close') || sel.includes('span')) $(sel, win).classList.toggle('hit', t >= at && t < at + .45);
}

/* ---------- camera ---------- */
let vw, vh, u, keys = [], marks = [], K, cardAt;
function build() {
  vw = stage.clientWidth; vh = stage.clientHeight;
  const tall = vw / vh < 1 || vw <= 760, k = tall ? 1 : 0;
  document.documentElement.classList.toggle('tall', tall);
  const W = tall ? 730 : 1240, H = tall ? 940 : 780;
  const size = w => w === 'cover' ? Math.max(vw / (tall ? 438 : W), vh / H) * 1.01 : Math.min(vw / w[k], vh / (w[k] * (k ? 1.2 : .5)));
  // Lay the window out at the size of the closest shot, so the camera only ever shrinks it and text stays sharp.
  u = clamp(Math.max(...SHOTS.map(s => size(s[2]))), .6, 2.4);
  for (const el of $$('.z', world)) el.style.zoom = u;
  world.style.transform = card.style.transform = 'none';
  const rel = el => { const o = win.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }; };
  cardAt = tall ? { x: 262 * u, y: 330 * u } : { x: 505 * u, y: 250 * u };
  keys = SHOTS.map(([t, sel, w, rx, ry, rz, spot]) => {
    scene(t, true);
    let p = rel(w === 'cover' && !tall ? win : $(sel, world)), z = 0;
    if (sel === '#card') { p.x += cardAt.x; p.y += cardAt.y; z = 130 * u; }
    let [sx, sy] = spot ? spot[k] : w === 'cover' ? [.5, .5] : [.5, .44];
    if (spot && k) sy = Math.max(sy, (hero.offsetTop + hero.offsetHeight + 28 + size(w) * H * .53) / vh);   // below the hero text on small phones
    return [t, p.x, p.y, z, Math.log(size(w) / u), rx, ry, rz, sx * vw, sy * vh];
  });
  marks = CLICKS.map(([t, sel]) => { scene(t, true); const p = rel($(sel, win)); return { t, x: p.x / (W * u) * 100, y: p.y / (H * u) * 100 }; });
  const disc = $('#disc').style, arc = $('#arc').style;
  const most = 2000 / devicePixelRatio, dw = Math.min(1196 * u, most), aw = Math.min(1728 * u, most);   // caps the layer size on phones
  disc.width = disc.height = dw + 'px';
  disc.transform = `translate3d(${(k ? -150 : 130) * u}px,${(k ? -60 : -190) * u}px,${-420 * u}px) scale(${1196 * u / dw})`;
  arc.width = arc.height = aw + 'px'; arc.borderWidth = aw * .0234 + 'px';
  arc.transform = `translate3d(${(k ? -420 : -170) * u}px,${(k ? -330 : -480) * u}px,${-640 * u}px) scale(${1728 * u / aw})`;
  K = vh * .27;
  tour.style.height = T * K + vh + 'px';
}
// Monotone cubic between the stops: the camera never stops dead and never overshoots.
function camera(t) {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], h = b[0] - a[0], p = clamp((t - a[0]) / h);
  const slope = (j, c) => (keys[j + 1][c] - keys[j][c]) / (keys[j + 1][0] - keys[j][0]);
  const tan = (j, c) => { if (!j || j === keys.length - 1) return 0; const l = slope(j - 1, c), r = slope(j, c); return l * r <= 0 ? 0 : 2 * l * r / (l + r); };
  return a.map((v, c) => c ? (1 + 2 * p) * (1 - p) ** 2 * v + p * (1 - p) ** 2 * h * tan(i, c) + p * p * (3 - 2 * p) * b[c] + p * p * (p - 1) * h * tan(i + 1, c) : t);
}

const head = $('header'), brand = $$('header > :not(.btn)'), bar = $('#bar'), caption = $('#caption'), play = $('#play');
$('#chapters').innerHTML = CHAPTERS.map(c => `<button type="button" aria-label="${c[1].replaceAll('-', ' ')}"><i></i></button>`).join('');
const fills = $$('#chapters i');

function draw(t, now) {
  scene(t);
  const [, x, y, z, ls, rx, ry, rz, sx, sy] = camera(t), s = Math.exp(ls);
  const sway = calm.matches ? 0 : Math.sin(now / 1900) * (1 - ease((t - 29) / 1.5)) * 1.1;
  world.style.transform = `translate3d(${sx}px,${sy}px,0) rotateX(${rx + sway * .5}deg) rotateY(${ry + sway}deg) rotateZ(${rz}deg) scale3d(${s},${s},${s}) translate3d(${-x}px,${-y}px,${-z}px)`;
  const c = ease((t - 16.6) / .8) * (1 - ease((t - 19.5) / .6));
  put(card, 'opacity', c.toFixed(3)); put(card, 'visibility', c ? 'visible' : 'hidden');
  card.style.transform = `translate3d(${cardAt.x}px,${cardAt.y}px,${(40 + 90 * ease((t - 16.6) / 1.2)) * u}px)`;
  let m = marks.find(k => t > k.t - 1.1 && t < k.t + .5);
  put(mouse, 'opacity', m ? Math.min(ease((t - m.t + 1.1) / .3), 1 - ease((t - m.t - .3) / .2)).toFixed(2) : '0');
  put(ring, 'opacity', m && t > m.t ? (1 - ease((t - m.t) / .45)).toFixed(2) : '0');
  if (m) {
    const away = 1 - ease((t - m.t + 1.1) / .95);
    mouse.style.left = m.x + away * 11 + '%'; mouse.style.top = m.y + away * 13 + '%';
    ring.style.left = m.x + '%'; ring.style.top = m.y + '%'; ring.style.transform = `scale(${.3 + ease((t - m.t) / .45)})`;
  }
  const h = 1 - ease((t - .25) / 1.1), o = ease((t - .9) / .8) * (1 - ease((t - 29.6) / 1));
  put(hero, 'opacity', h.toFixed(3)); put(hero, 'visibility', h ? 'visible' : 'hidden'); put(hero, 'transform', `translateX(${((h - 1) * 60).toFixed(1)}px)`);
  put(bar, 'opacity', o.toFixed(3)); put(bar, 'visibility', o ? 'visible' : 'hidden');
  for (const el of brand) put(el, 'opacity', h.toFixed(3));
  const e = 1 - ease((t - 29.6) / 1); put(head, 'opacity', e.toFixed(3)); put(head, 'visibility', e ? 'visible' : 'hidden');
  let now_ = 0;
  CHAPTERS.forEach((c, i) => { const end = CHAPTERS[i + 1]?.[0] ?? 29.6; if (t >= c[0]) now_ = i; put(fills[i], 'transform', `scaleX(${clamp((t - c[0]) / (end - c[0])).toFixed(3)})`); });
  if (caption.textContent !== CHAPTERS[now_][1]) caption.textContent = CHAPTERS[now_][1];
}

let t = 0, playing = false, last = 0, seen = true, dirty = true;
const top0 = () => tour.offsetTop, target = () => clamp((scrollY - top0()) / K, 0, T);
const still = v => CHAPTERS.reduce((r, c) => v >= c[0] ? c[2] : r, v > 29.6 ? T : 0);
function setPlay(on) {
  playing = on;
  play.setAttribute('aria-label', on ? 'Pause the tour' : 'Play the tour');
  $('path', play).setAttribute('d', on ? 'M6 4.5h4.2v15H6zm7.8 0H18v15h-4.2z' : 'M7 4.5v15l12-7.5z');
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.12, (now - last) / 1000); last = now;
  if (!seen && !playing) return;
  if (playing) {
    t = Math.min(T, t + dt); scrollTo(0, top0() + t * K);
    if (t >= T) setPlay(false);
  } else if (calm.matches) { const g = still(target()); if (g === t && !dirty) return; t = g; }
  else { const g = target(); t = Math.abs(g - t) < .002 ? g : t + (g - t) * (1 - Math.exp(-dt * 8)); }
  dirty = false; draw(t, now);
}
const start = () => { if (calm.matches) return go(CHAPTERS[0][0]); if (t >= 29) { t = 0; } setPlay(true); };
const go = v => { setPlay(false); scrollTo({ top: top0() + (v + .05) * K, behavior: 'instant' }); };
$('#watch').onclick = start;
play.onclick = () => playing ? setPlay(false) : start();
$('#chapters').onclick = e => { const i = $$('#chapters button').indexOf(e.target.closest('button')); if (i < 0) return; const was = playing; go(CHAPTERS[i][0]); if (was) { t = CHAPTERS[i][0]; setPlay(true); } };
for (const type of ['wheel', 'touchmove']) addEventListener(type, () => playing && setPlay(false), { passive: true });
addEventListener('keydown', e => { if (playing && /^(Arrow|Page|Home|End|Escape)/.test(e.key)) setPlay(false); });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(stage);

function rebuild() { const at = target() || t; const inside = scrollY < top0() + T * (K || 1); build(); if (inside && at) scrollTo(0, top0() + at * K); dirty = true; }
let w0 = 0, h0 = 0;
new ResizeObserver(() => { if (stage.clientWidth === w0 && stage.clientHeight === h0) return; w0 = stage.clientWidth; h0 = stage.clientHeight; w0 && rebuild(); }).observe(stage);
build(); w0 = vw; h0 = vh; t = target();
document.fonts?.ready.then(rebuild);
requestAnimationFrame(frame);

/* ---------- the usable server ---------- */
const invite = `<div class="invite"><img src="logo.png" alt=""><span><strong>Relics Tech Support</strong>More than 600 members</span><a class="btn" href="${INVITE}" rel="noopener">Join</a></div>`;
const ROOMS = {
  welcome: ['👋', 'This is a small copy of our server: pick a channel, or type a slash in the message box.', msg('RelicBot', `<p>The real one is here:</p>${invite}`)],
  'quick-help': ['⚡', 'For questions that fit in one line.', msg('mika', '<p>Is a 650 W power supply enough for a mid-range card?</p>') + msg('Rey', '<p>Usually yes. Send me the exact card and CPU and I will check it.</p>')],
  'tech-support': ['🎫', 'Something is broken? Open a ticket and you get your own channel with the team.', msg('juno', '<p>PC turns on, fans spin, but the screen stays black</p>') + msg('Nova', '<p>Did you change anything lately?</p>') + msg('juno', '<p>New RAM yesterday</p>') + msg('Nova', '<p>That is a good clue. Take one stick out and try again.</p>')],
  'pc-building': ['💽', 'New builds and upgrades, planned around your budget.', msg('RelicBot', `<p>Run the command <b>/getstarted</b> to start the process!</p><div class="btns"><button type="button" class="pri" data-run="/getstarted">Run /getstarted</button></div>`)],
  peripherals: ['⌨️', 'Keyboards, mice, headsets and monitors.', msg('mika', '<p>Small desk, big hands. Which mouse?</p>') + msg('Rey', '<p>Tell me your grip and your budget and I will give you two to choose from.</p>')],
};
const list = $('#list'), log = $('#log'), say = $('#say'), cmds = $('#cmds');
list.innerHTML = Object.entries(ROOMS).map(([id, r], i) => `${i === 1 ? '<h3>Support Request</h3>' : ''}<button type="button" class="ch" data-room="${id}">${r[0]}┊${id}</button>`).join('');
let room, visit = 0;
function open(id, move) {
  room = id; visit++;
  for (const b of $$('button', list)) { const on = b.dataset.room === id; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }
  const [icon, about, rows] = ROOMS[id];
  $('#name').textContent = `${icon}┊${id}`; say.placeholder = `Message #${id}, or type /`;
  log.innerHTML = `<div class="top"><b>${id === 'welcome' ? 'You made it in' : `Welcome to #${id}`}</b><p>${about}</p></div>${rows}`;
  if (move) $('#server').scrollIntoView();
}
function add(html) {
  log.insertAdjacentHTML('beforeend', html);
  const el = log.lastElementChild; el.classList.add('fresh');
  el.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  return el;
}
function bot(body, opt) {
  const mine = visit, wait = add(msg('RelicBot', '<p class="dots"><i></i><i></i><i></i></p>', opt));
  setTimeout(() => { if (mine !== visit) return; wait.remove(); add(msg('RelicBot', body, opt)); }, 900);
}
function run(text) {
  cmds.hidden = true; say.value = '';
  if (/^\/getstarted\b/i.test(text)) return bot(`<p>What kind of help are you looking for today?</p>${kindButtons('button')}${ONLY_YOU}`, { only: true, used: 'you used /getstarted' });
  if (/^\/join\b/i.test(text)) return bot(`<p>Here is your invite:</p>${invite}`, { used: 'you used /join' });
  $('p', add(msg('you', '<p></p>'))).textContent = text;
  bot(text[0] === '/' ? '<p>I only know /getstarted and /join here. The real server has many more.</p>' : `<p>Nobody reads along on this page. Ask that in the server and a specialist will see it:</p>${invite}`);
}
const COMMANDS = [['/getstarted', 'Request assistance from our team.'], ['/join', 'Get the invite to the server.']];
cmds.className = 'menu';
say.oninput = () => {
  const hits = say.value[0] === '/' ? COMMANDS.filter(c => c[0].startsWith(say.value.toLowerCase())) : [];
  cmds.hidden = !hits.length;
  cmds.innerHTML = hits.map(c => `<button type="button" data-run="${c[0]}"><img src="logo.png" alt=""><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join('');
};
$('#box').onsubmit = e => { e.preventDefault(); const v = say.value.trim(); if (!v) return; run(cmds.hidden ? v : $('button', cmds).dataset.run); };
say.onkeydown = e => { if (e.key === 'Escape') cmds.hidden = true; };
$('#server').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.room) open(b.dataset.room, true);
  if (b.dataset.run) run(b.dataset.run);
  if (b.dataset.kind) { for (const x of $$('button', b.parentNode)) x.disabled = true; bot(`<p>These are the questions. Answer them in the server and the team gets pinged:</p>${form(b.dataset.kind)}${invite}`); }
};
open('welcome');
}
