{
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const page = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
const INVITE = 'https://discord.gg/GBMChN9PAj', BOT = 'Relictility';

/* ---------- people and messages ---------- */
const PEOPLE = {
  Benoopi: ['benoopi.webp', 'founder'], WeeeWooo: ['weeewooo.webp', 'staff'], Lili: ['lili.webp', 'cm'], Rey: ['rey.svg', 'pro'], otto: ['otto.svg', 'pro'],
  mika: ['mika.svg'], juno: ['juno.svg'], lumi: ['lumi.svg'], pixl: ['pixl.svg'], you: ['you.svg'], [BOT]: ['relictility.webp'], Tickety: ['../em/makeaticket.webp'],
};
const avatar = who => `<img class="av" src="av/${PEOPLE[who][0]}" alt="">`;
const em = name => `<img class="em" src="em/${name}.webp" alt=":${name}:">`;
const react = (...list) => `<div class="re">${list.map(([name, n]) => `<span>${em(name)}${n}</span>`).join('')}</div>`;
// attr: data-a / data-b = second in which the message appears / disappears during the flight
const msg = (who, body, { attr = '', used = '', only = false } = {}) => `<div class="msg${only ? ' only' : ''}" ${attr}>
  ${used ? `<small class="used">${used}</small>` : ''}${avatar(who)}
  <div><span class="who ${PEOPLE[who][1] || ''}">${who}</span>${who === BOT || who === 'Tickety' ? '<span class="tag">APP</span>' : ''}<small>4:12 PM</small>${body}</div></div>`;
const at = name => `<span class="at">@${name}</span>`;
const embed = (title, body) => `<div class="embed"><h4>${title}</h4>${body}</div>`;
const invite = `<div class="invite"><img src="av/relics.webp" alt=""><span><strong>Relics Tech Support</strong>More than 600 members</span><a class="btn" href="${INVITE}" rel="noopener">Join</a></div>`;
// The help channels with the questionnaires of the real bot (some questions shortened): button, form title, questions.
const PC_Q = ['When are you planning to purchase your PC parts?', "What's your total budget, and which country are you purchasing from?", 'What will you primarily use the PC for, and at which resolution?', "Do you have any preferences regarding the build's appearance or design?", 'Should peripherals be included in your budget?', 'Which connectivity options are required?'];
const ISSUE = 'Please answer these questions', TRIED = 'What troubleshooting steps have you already attempted?', BUDGET = "What's your budget, country and local currency? Any preferred retailers?";
const HELP = {
  'quick-help': { staff: 'Tech-Support Staff', ask: 'Click the category of tech support you need, and our team will be pinged once you have answered the questions!', forms: [
    ['🛠️ Tech Support', 'Tech Support', ['Please describe your issue', 'How have you tried to fix your issue?', 'What OS do you use?']],
    ['🖥️ Hardware', ISSUE, ['What hardware are you experiencing issues with?', 'Please describe the issue in as much detail as possible.', TRIED]],
    ['💿 Software', ISSUE, ['What operating system and software are you using?', 'Please describe the issue, including any error messages.', TRIED]],
    ['🌐 Networking', ISSUE, ['Are you using a wired or wireless connection?', 'Please describe your networking issue and whether it affects multiple devices.', TRIED]],
    ['💥 Crashes & Freezing', ISSUE, ['What are your system specifications and operating system?', 'When do the crashes occur, and are there any error messages or stop codes?', TRIED]],
    ['🔌 PC Not Booting', ISSUE, ['What are your system specifications?', 'What happens when you attempt to turn on your PC?', 'Have you recently made any hardware or software changes, and what troubleshooting steps have you attempted?']],
    ['❓ Other', ISSUE, ['What device and operating system are you using?', 'Please describe your issue in as much detail as possible.', TRIED]],
  ] },
  'pc-building': { staff: 'Build Staff', ask: 'What kind of help are you looking for today?', forms: [
    ['🔨 Build Help', 'PC Build Questionnaire', PC_Q],
    ['⬆️ Upgrade Help', 'Upgrade Help Questions', ['When do you intend to buy the parts?', 'What is your country and budget for the upgrade?', 'Which parts do you want to upgrade?', 'What are your aims for the upgrade?', 'What parts are in your current build?']],
    ['💻 Laptop Help', '💻 Laptop Recommendation Form', ['When are you planning to purchase your laptop?', "What's your maximum budget, and which country are you buying from?", 'What software, workloads, or games do you intend to use?', 'Do you have any preferences regarding screen size, weight or design?', 'How long should the battery last during typical use?']],
    ['🖥️ Prebuilt Help', 'Prebuilt PC Questionnaire', ['When are you planning to buy?', "What's your total budget and country?", 'If you are in the US or Canada, can you shop at a nearby Micro Center or Canada Computers?', 'What will you use the PC for, and at what resolution?']],
    ['💬 Other..', 'Please answer these questions', ['What do you want to buy?', 'When do you want to buy?', 'What is your budget? (use local currency)']],
  ] },
  peripherals: { staff: 'Peripheral Staff', ask: 'What kind of help are you looking for today?', forms: [
    ['Mouse', 'Mouse Recommendation Questionnaire', [BUDGET, 'Grip style: palm, claw, fingertip or hybrid?', "What's your hand length and width?", 'What mice have you used before? What did you like or dislike?', 'Any preferences for weight, wired or wireless, shape or buttons?']],
    ['Controller', 'Controller Preference Questionnaire', ['What is your budget for the controller?', 'Which platform will you use this controller on?', 'What type of games do you usually play?', 'Which connection type do you want?', 'What features do you desire?']],
    ['Monitor', 'Monitor Recommendation Questionnaire', ['What CPU, GPU and RAM do you have?', BUDGET, 'Competitive or casual gaming, content creation, productivity or media?', 'Which resolution and refresh rate?', 'What size and aspect ratio do you want? Flat or curved?', 'Panel type: IPS, VA, TN, OLED or no preference?']],
    ['Keyboard', 'Keyboard Recommendation Questionnaire', [BUDGET, 'Full-size, TKL, 75%, 65%, 60% or other? ANSI or ISO?', 'Switches: linear, tactile, clicky, magnetic or no preference?', 'Any preferred colours or theme? Is RGB important?', 'Would you build it yourself, or do you prefer a prebuilt?', 'Wired, wireless or both?']],
    ['Chair', 'Chair Recommendation Questionnaire', ['What are your height and weight?', BUDGET, 'Gaming, office work or everyday use? How many hours a day do you sit?', 'Do you sit cross-legged, tuck your legs under you or change positions often?', 'Any discomfort or support needs, such as lower back or neck pain?']],
    ['Audio', 'Audio Recommendation Questionnaire', [BUDGET, 'Headphones, gaming headset, IEMs or earbuds?', 'Competitive or casual gaming, music, office work or commuting?', 'Open-back or closed-back?', 'Wired, wireless or both?', 'What will you connect it to?']],
    ['Other..', 'Which device do you need?', ['Budget (local currency)', 'Other preferences']],
  ] },
};
const form = ([, name, questions]) => embed(name, `Please provide answers to all questions in one message.<ol>${questions.map(q => `<li>${q}</li>`).join('')}</ol>`);
const choices = (list, tag) => `<div class="btns">${list.map(([label], i) => `<${tag}${tag === 'button' ? ` type="button" data-form="${i}"` : ''} class="${i % 2 ? '' : 'pri'}">${label}</${tag}>`).join('')}</div>`;
const posted = '✅ Your questionnaire is posted! The team is notified as soon as you answer it in this channel.';
const fill = (staff, who) => `Please fill out the following. ${staff} will be notified as soon as you answer: ${at(who)}`;
const runButton = '<div class="btns"><button type="button" class="pri" data-run="/getstarted">Run /getstarted</button></div>';
const runNote = msg(BOT, `<p>Run the command <b>/getstarted</b> to start the process!</p>${runButton}`);
const ONLY_YOU = '<small>Only you can see this</small>';

/* ---------- channels ---------- */
const GENERAL = msg('juno', '<p>Is it normal that I open the side panel just to look at it?</p>') + msg('WeeeWooo', `<p>That is most of the hobby, yes ${em('obv')}</p>`)
  + msg('lumi', '<p>What is thermal paste even for?</p>') + msg('Rey', '<p>It fills the tiny gaps between CPU and cooler. A pea-sized drop is enough.</p>') + msg('lumi', `<p>So not the whole tube ${em('why')}</p>`)
  + msg('pixl', '<p>Finally moved my PC off the carpet</p>') + msg('Rey', `<p>Your fans say thank you</p>${react(['alright', 4], ['this', 2])}`)
  + msg('mika', '<p>Hi, I want to build my first PC. Where do I ask?</p>') + msg('Lili', `<p>Welcome! Head to <span class="at"># pc-building</span> and run /getstarted there ${em('cool')}</p>`);
const BOOKS = {   // key in handbooks.json, headline, what it covers; chapters are added when the file arrives and shown as threads
  'handbook-specialist': { key: 'specialist', name: '📘 Specialist Handbook', about: 'Tickets, troubleshooting, PC building and tags. Everything a specialist needs, plus ranks.' },
  'handbook-moderator': { key: 'moderator', name: '🛡️ Moderation Handbook', about: 'The punishment workflow, cases and notes, automod, permissions and escalation.' },
  'staff-policies': { key: 'policies', name: '📋 Staff Policies', about: 'The rules every staff member agrees to.' },
};
const locked = about => ({ about, closed: true, rows: () => msg(BOT, `<p>This one only exists in the real server:</p>${invite}`) });
const ROOMS = {
  welcome: { icon: '👋', closed: true, about: 'This is a small copy of our server. Pick a channel, or read the handbooks.', rows: () => msg(BOT, `<p>The real one is here:</p>${invite}`) },
  announcements: { icon: '📢', closed: true, about: 'News about the server.', rows: () => msg('Lili', `<p>The real announcements are in the server. See you there!</p>${invite}`) },
  rules: { icon: '📜', ...locked('Read these first.') },
  general: { icon: '😊', cat: 'General', about: 'Everything that is not a support question.', rows: () => GENERAL },
  media: { icon: '📷', ...locked('Pictures of setups, builds and everything else.') },
  'bot-commands': { icon: '⚙️', about: 'Type a slash in the message box to see the commands.', rows: () => msg('lumi', '<p>What can the bot do here?</p>') + msg('otto', `<p>Type a slash and have a look. /getstarted works in the help channels ${em('cool')}</p>`) },
  'handbook-specialist': { icon: '📘', cat: 'Handbooks' },
  'handbook-moderator': { icon: '🛡️' },
  'staff-policies': { icon: '📋' },
  'quick-help': { icon: '⚡', cat: 'Support Request', about: 'The quick way to get help, right here in the chat.', rows: () => msg('juno', '<p>1. My mic is silent in every app\n2. Restarted twice, checked the cable\n3. Windows 11</p>') + msg('WeeeWooo', '<p>Open the sound settings and check which input device is selected. Windows likes to switch it after an update.</p>') + msg('juno', `<p>It was set to my webcam. Fixed!</p>${react(['stonks', 2], ['alright', 1])}`) + runNote },
  'tech-support': { icon: '🎫', closed: true, about: 'Nobody writes in here. Create a ticket and you get your own channel with the team.', rows: () => msg('Tickety', `${embed('Tech Support/Troubleshooting', '<p>Open One Of These Tickets If You Wish To Talk To One of Our Server-Hired Tech Specialists For Trouble Shooting, Tech Support Etc...</p>')}<div class="btns"><button type="button" id="create">🎫 Create Ticket</button></div>`) },
  'pc-building': { icon: '💽', about: 'New builds and upgrades, planned around your budget.', rows: () => runNote },
  peripherals: { icon: '⌨️', about: 'Keyboards, mice, headsets, monitors and chairs.', rows: () => msg('pixl', '<p>Small desk, big hands. Which mouse?</p>') + msg('otto', '<p>Run /getstarted and pick Mouse. With your grip and your budget I can give you two to choose from.</p>') + runNote },
  ratings: { icon: '⭐', ...locked('What members say about the help they got.') },
};
// Your own ticket is a room as well, it only shows up in the list once it exists.
const TICKET = { name: '🟢tech-support-you', about: 'Your own channel. In the real server only you and the team can see it.', rows: () => ticketRows };
let ticketRows = '';
const title = id => id === 'ticket' ? TICKET.name : `${ROOMS[id].icon}┊${id}`;
const parts = html => html.split(/(?=<h3>)/).filter(p => p.trim());   // one chat message per heading
const thread = (id, i, tag, extra = '') => { const c = BOOKS[id].chapters[i], n = parts(c.html).length; return `<${tag} class="thread"${tag === 'button' ? ` type="button" data-room="${id}" data-thread="${i}"` : ''}><b>${extra}${c.title}</b><span>${c.intro}</span><small>${n} message${n > 1 ? 's' : ''} ›</small></${tag}>`; };
const bookHead = (id, tag) => { const { name, about, chapters = [] } = BOOKS[id]; return msg('Benoopi', `<div class="md"><h2>${name}</h2><p class="lead">${about}</p>${chapters.length > 1 ? `<div class="threads">${chapters.map((c, i) => thread(id, i, tag)).join('')}</div>` : ''}</div>`); };
const more = html => `<div class="msg more"><div class="md">${html}</div></div>`;
const threadList = (id, tag) => BOOKS[id].chapters.map((c, i) => `<${tag} class="ch th"${tag === 'button' ? ` type="button" data-room="${id}" data-thread="${i}"` : ''}>${c.title}</${tag}>`).join('');
const NOPE = '<div class="foot nope"><span>You do not have permission to send messages in this channel.</span></div>';

// Shared by the flight and the usable copy.
const rail = `<div class="rail"><img src="av/relics.webp" alt="">${[1, 2, 3, 4, 5].map(i => `<img src="av/s${i}.svg" alt="">`).join('')}</div>`;
const channels = row => Object.keys(ROOMS).map(id => (ROOMS[id].cat ? `<h3 class="cat">${ROOMS[id].cat}</h3>` : '') + row(id)).join('');
const people = `<div class="people">${[['Founder', 'Benoopi'], ['Head of Staff', 'WeeeWooo'], ['Community Manager', 'Lili'], ['Specialist', 'Rey', 'otto'], ['Member', 'mika', 'juno', 'lumi', 'pixl'], ['Bot', BOT]].map(([role, ...names]) => `<h3 class="cat">${role}</h3>${names.map(n => `<p class="${PEOPLE[n][1] || ''}">${avatar(n)}${n}</p>`).join('')}`).join('')}</div>`;

/* ---------- the flight ---------- */
const T = 33, LAND = 32.4;
const ON = { general: '0-5.2 29-30', 'pc-building': '5.2-23.6', 'handbook-specialist': '30-99' };
const pane = (id, name, a, b, body, { foot, up } = {}) => `<div class="pane" id="${id}" data-a="${a}" ${b ? `data-b="${b}"` : ''}><b class="bar"><svg class="mn" viewBox="0 0 24 24"><path d="M20 12H5M11 5.5 4.5 12l6.5 6.5"/></svg><span class="nm">${name}</span></b><div class="log${up ? ' up' : ''}"><div>${body}</div></div>${foot || `<div class="foot"><span>Message #${name}</span></div>`}</div>`;
$('#win .app').innerHTML = `${rail}<div class="side"><b>Relics - Tech Support</b><div class="list">
${channels(id => `<p class="ch" id="c-${id}" ${ON[id] ? `data-on="${ON[id]}"` : ''}>${title(id)}</p>${id === 'handbook-specialist' ? '<div class="ths" data-a="30"></div>' : ''}${id === 'staff-policies' ? '<div data-b="29"><h3 class="cat">🎟 Tickets</h3><p class="ch" id="c-ticket" data-on="23.6-29">🟢tech-support-juno</p></div>' : ''}`)}</div></div>
${pane('p-general', title('general'), 0, 0, GENERAL)}
${pane('p-build', title('pc-building'), 5.2, 23.6,
  msg('Rey', '<p>Measure your desk before you pick a case. Trust me on this one.</p>') + msg('pixl', `<p>That case from last week arrived, it looks amazing</p>${react(['stonks', 3])}`) + msg('Rey', '<p>Send a picture when the cables are done!</p>')
  + msg(BOT, `<p>${HELP['pc-building'].ask}</p>${choices(HELP['pc-building'].forms.slice(0, 4), 'span')}${ONLY_YOU}`, { attr: 'id="m-ask" data-a="8.3" data-b="10.5"', only: true })
  + msg(BOT, `<p>${posted}</p>${ONLY_YOU}`, { attr: 'data-a="10.5"', only: true })
  + msg(BOT, `<p>${fill('Build Staff', 'mika')}</p>${form(HELP['pc-building'].forms[0])}`, { attr: 'id="m-form" data-a="10.8"' })
  + msg('mika', '<p>1. This weekend\n2. 1,200 €, Germany\n3. Gaming at 1440p\n4. Small and quiet, please\n5. No, only the PC\n6. Wi-Fi</p>', { attr: 'id="m-answer" data-a="14.6"' })
  + msg('WeeeWooo', `<p>Hey ${at('mika')}, got it. 1,200 € is a good budget for 1440p.\nI'll put a parts list together for you ${em('alright')}</p>`, { attr: 'id="m-reply" data-a="19.8"' }),
  { foot: `<div class="foot" id="f-build"><div id="pop" class="menu"><div><img src="av/relictility.webp" alt=""><strong>/getstarted</strong><span>Request assistance from our team.</span></div></div><b id="typed"></b><span id="hint">Message #${title('pc-building')}</span></div>` })}
${pane('p-ticket', '🟢tech-support-juno', 23.6, 29,
  msg('juno', '<p>PC turns on, fans spin, but the screen stays black</p>') + msg('WeeeWooo', '<p>Did you change anything lately?</p>') + msg('juno', `<p>New RAM yesterday ${em('shrug')}</p>`)
  + msg('WeeeWooo', '<p>Take one stick out and put the other in the second slot from the CPU.</p>')
  + msg('juno', `<p>IT BOOTS. Thank you!!</p>${react(['stonks', 2], ['cool', 1])}`, { attr: 'data-a="24.6"' })
  + msg(BOT, embed('Ticket Close Request', `<p>${at('WeeeWooo')} has requested to close this ticket.\nWould you like to <b>confirm</b> or <b>cancel</b> the closure request?\n\n<b>Reason:</b> Solved</p>`) + '<div class="btns"><span id="b-close">🔒 Close</span><span>Cancel</span></div>', { attr: 'id="m-close" data-a="25.6"' }))}
${pane('p-book', title('handbook-specialist'), 30, 0, bookHead('handbook-specialist', 'span'), { foot: NOPE, up: true })}
${people}`;
$('#card .z').innerHTML = msg(BOT, `<p>${at('Build / Upgrade Team')}</p>${embed('🔨 New PC Build Request', `<p>${at('mika')} is looking for PC build advice.\n\n<b>💬 Answer</b>\n<u>Jump to their answer</u> · <u>Questionnaire</u></p>`)}`);

// Camera stops: second, element to look at, units visible across [wide, tall] screens, tilt x / y / z
const SHOTS = [
  [0, 'hero', null, 12, -29, 4],
  [.6, 'hero', null, 12, -29, 4],
  [3, '#c-rules', [680, 430], 7, 24, -1.5],
  [5, '#c-pc-building', [620, 400], 3, 19, 0],
  [7.2, '#f-build', [860, 480], 9, -15, 1],
  [9.6, '#m-ask', [840, 460], 5, -9, 0],
  [11.8, '#m-form h4', [860, 460], 4, 9, 0],
  [13.8, '#m-form li:last-child', [860, 460], 2, 3, 0],
  [15.8, '#m-answer', [840, 460], 4, -11, 0],
  [18.4, '#card', [1040, 560], 8, -23, 2],
  [21, '#m-reply', [860, 460], 4, 9, 0],
  [23.3, '#c-ticket', [620, 400], 3, 22, -1],
  [26, '#m-close .embed', [880, 470], 6, -11, 1],
  [28.2, '#m-close .btns', [820, 450], 4, -5, 0],
  [30, '#c-handbook-specialist', [900, 460], 3, 13, 0],
  [LAND, 'land', null, 0, 0, 0],
  [T, 'land', null, 0, 0, 0],
];
// The same stops for phones: second, element, scale, centre x (of a 390 wide phone), tilt x / y / z, screen height of the element (0 top, 1 = 1.7 widths down)
const PHONE = [
  [0, 'hero', .8, 195, 10, -25, 5], [.6, 'hero', .8, 195, 10, -25, 5],
  [2.6, '#c-bot-commands', .84, 195, 8, 20, -2.5, .47],
  [5, '#c-pc-building', .93, 195, 4, 14, -1, .68],
  [7.2, '#f-build', .96, 195, 9, -17, 1.5, .7],
  [9.6, '#m-ask .btns', .95, 195, 6, -10, .5, .6],
  [11.8, '#m-form h4', .92, 195, 5, 11, -.5, .28],
  [13.8, '#m-form li:last-child', .94, 195, 3, 4, 0, .66],
  [15.8, '#m-answer', .95, 195, 5, -13, 1, .56],
  [18.4, '#card', .84, 195, 9, -24, 3, .42],
  [21, '#m-reply', .96, 195, 5, 12, -1, .62],
  [23.3, '#c-ticket', .93, 195, 4, 16, -1.5, .54],
  [26, '#m-close .embed', .93, 195, 7, -13, 1.5, .5],
  [28.2, '#m-close .btns', .97, 195, 5, -6, 0, .64],
  [30, '#c-handbook-specialist', .92, 195, 4, 13, -.5, .52],
  [LAND, 'land', 1, 195, 0, 0, 0], [T, 'land', 1, 195, 0, 0, 0],
];
const DRAWER = [[1.5, 5.2], [22, 23.5], [29.2, 30]];
const drawerAt = t => Math.max(...DRAWER.map(([a, b]) => ease((t - a) / .42) * (1 - ease((t - b - .14) / .42))));
const CLICKS = [[5.2, '#c-pc-building'], [10.2, '#m-ask .btns span'], [23.5, '#c-ticket'], [28.6, '#b-close'], [30, '#c-handbook-specialist']];
const CHAPTERS = [[.8, 'pick-a-channel', 4.8], [5.6, 'run-one-command', 9.4], [10.6, 'answer-the-bot', 12.2], [16.2, 'the-team-gets-pinged', 18.4], [22, 'solved-and-closed', 27.6]];

const stage = $('#stage'), sway = $('#sway'), world = $('#world'), win = $('#win'), card = $('#card'), tour = $('#tour'), live = $('#live');
const hero = $('#hero'), head = $('header'), brand = $$('header > :not(.btn)'), bar = $('#bar'), caption = $('#caption'), play = $('#play');
const typed = $('#typed'), hint = $('#hint'), pop = $('#pop'), mouse = $('#mouse'), ring = $('#ring');
const timed = $$('[data-a],[data-b]', win).map(el => ({ el, a: +(el.dataset.a || 0), b: +(el.dataset.b || 1e3) }));
const lit = $$('[data-on]', win).map(el => ({ el, spans: el.dataset.on.split(' ').map(s => s.split('-').map(Number)) }));
const logs = $$('.log > div', win).map(el => ({ el, rows: timed.filter(i => i.a && el.contains(i.el)) })).filter(l => l.rows.length);
const buttons = CLICKS.filter(c => /b-close|span/.test(c[1])).map(([t, sel]) => ({ t, el: $(sel, win) }));
const put = (el, key, v) => { if (el['_' + key] !== v) { el['_' + key] = v; el.style[key] = v; } };

let low = false, phone = false;
const app = $('#win .app'), body = $('#win .z'), status = $('.status');
function scene(t, settled) {
  if (phone) {   // near the landing the phone frame dissolves into the real screen
    const d = drawerAt(t), e = 1 - ease((t - 31) / 1.3);
    put(app, 'transform', `translateX(${(-50 * (1 - d)).toFixed(2)}%)`);
    put(status, 'height', (42 * e).toFixed(1) + 'px'); put(body, 'borderRadius', (44 * e).toFixed(1) + 'px');
  }
  for (const i of timed) { const off = t < i.a || t >= i.b; if (i.el.hidden !== off) i.el.hidden = off; }
  for (const i of lit) { const on = i.spans.some(([a, b]) => t >= a && t < b); if (i.on !== on) i.el.classList.toggle('on', i.on = on); }
  for (const log of logs) {   // a new message pushes the older ones up
    const last = log.rows.filter(i => t >= i.a && t < i.b).pop(), p = last && !settled && !low ? ease((t - last.a) / .35) : 1;
    put(log.el, 'transform', p < 1 ? `translateY(${((1 - p) * last.el.offsetHeight / log.el.offsetHeight * 100).toFixed(2)}%)` : 'none');
    for (const i of log.rows) put(i.el, 'opacity', i === last ? p.toFixed(2) : '1');
  }
  const text = t < 8.1 ? '/getstarted'.slice(0, Math.floor(clamp((t - 6.1) / 1.3) * 11)) : '';
  if (typed.textContent !== text) typed.textContent = text;
  if (hint.hidden !== !!text) hint.hidden = !!text;
  if (pop.hidden === !!text) pop.hidden = !text;
  for (const b of buttons) { const hit = t >= b.t && t < b.t + .45; if (b.hit !== hit) b.el.classList.toggle('hit', b.hit = hit); }
}

/* ---------- camera ---------- */
let vw, vh, u, keys = [], marks = [], K = 1, cardAt;
function measure() {
  vw = stage.clientWidth; vh = stage.clientHeight;
  phone = vw <= 760 && vh > vw;   // held sideways a phone gets the desktop version
  page.classList.toggle('phone', phone);
  if (!phone) for (const [el, k] of [[app, 'transform'], [status, 'height'], [body, 'borderRadius']]) put(el, k, '');
  page.classList.toggle('slim', vw < 1100); page.classList.toggle('low', low);
}
function build() {
  measure();
  setFilm(phone && !calm.matches && !rendering && !filmBroken);
  if (film) { tour.style.height = ''; return; }
  const dpr = devicePixelRatio || 1, tall = phone || vw < vh, k = tall ? 1 : 0, shots = phone ? PHONE : SHOTS;
  // The window is exactly as large as the screen: landing on it at scale 1 hides the swap.
  const W = vw, H = Math.max(vh, 620);
  const size = s => phone ? s[2] : s[1] === 'land' ? 1 : s[1] === 'hero' ? (tall ? vw / (W * 1.23) : Math.min(vw / (W * 1.58), vh / (H * 1.25))) : Math.min(vw / s[2][k], vh / (s[2][k] * (k ? 1.2 : .5)));
  // Painted once at size u and only moved after that. The pixel budget keeps the picture small enough for the graphics memory of old phones.
  const budget = (phone ? 4.2e6 : 14e6) * (low ? .5 : 1);
  u = Math.max(.5, Math.min(2.4, Math.max(...shots.map(size)), Math.sqrt(budget / (W * H * dpr * dpr))));
  const cz = $('.z', card);
  body.style.width = W + 'px'; body.style.height = H + 'px'; body.style.zoom = cz.style.zoom = u;
  world.style.transform = 'none'; for (const a of sway.getAnimations()) a.cancel(); idle = null;
  // Safari and Chrome report boxes inside a zoomed element in different units, so measure against the window itself.
  const rel = el => { const o = body.getBoundingClientRect(), f = W / o.width, r = el.getBoundingClientRect(); return { l: (r.left - o.left) * f, t: (r.top - o.top) * f, w: r.width * f, h: r.height * f }; };
  cardAt = { x: (phone ? (W - 346) / 2 : 470) * u, y: H * .33 * u };
  const area = Math.min(vh, vw * 1.7);
  keys = phone ? PHONE.map(([t, sel, z, cx, rx, ry, rz, sy]) => {
    let x = cx * W / 390, y = H / 2, d = 0, py = vh / 2;
    if (sel === 'hero') py = hero.offsetTop + hero.offsetHeight + 40 + z * H * .49;
    else if (sel === '#card') { y = cardAt.y / u + 105; d = 130; py = sy * area; }
    else if (sel === 'land') y = vh / 2;
    else { scene(t, true); const r = rel($(sel, win)); y = r.t + r.h / 2; py = sy * area; }
    return [t, x * u, y * u, d * u, Math.log(z / u), rx, ry, rz, (sel === 'hero' ? .53 : .5) * vw, py];
  }) : SHOTS.map(s => {
    const [t, sel, w, rx, ry, rz] = s, z = size(s);
    let x, y, d = 0, sx = .5, sy = .44;
    if (sel === 'land') { x = vw / 2; y = vh / 2; sy = .5; }
    else if (sel === 'hero') { x = W / 2; y = H / 2; sx = tall ? .54 : .755; sy = tall ? Math.max(.78, (hero.offsetTop + hero.offsetHeight + 28 + z * H * .53) / vh) : .5; }
    else if (sel === '#card') { x = cardAt.x / u + 220; y = cardAt.y / u + 105; d = 130; }
    else {
      scene(t, true);
      const el = $(sel, win), r = rel(el), row = el.closest('.msg') || el.closest('.foot'), m = row ? rel(row) : r;
      x = m.l + Math.min(m.w, row ? w[k] * .95 : m.w) / 2; y = r.t + r.h / 2;   // chat is read from the left, so wide rows are framed from there
    }
    return [t, x * u, y * u, d * u, Math.log(z / u), rx, ry, rz, sx * vw, sy * vh];
  });
  marks = (phone ? [[1.4, '#p-general .mn'], ...CLICKS.slice(0, 2), [21.9, '#p-build .mn'], CLICKS[2], CLICKS[3], [29.1, '#p-general .mn'], CLICKS[4]] : CLICKS).map(([t, sel]) => { scene(t - .01, true); const r = rel($(sel, win)); return { t, x: (r.l + Math.min(r.w, 190) / 2) * u, y: (r.t + r.h / 2) * u }; });
  const most = 1400 / dpr, D = (phone ? 1.12 : 1.5) * H * u, A = (phone ? 1.5 : tall ? 1.74 : 2.2) * H * u, dw = Math.min(D, most), aw = Math.min(A, most), disc = $('#disc').style, arc = $('#arc').style;
  disc.width = disc.height = dw + 'px'; disc.transform = `translate3d(${.6 * W * u - D / 2}px,${.53 * H * u - D / 2}px,${-420 * u}px) scale(${D / dw})`;
  arc.width = arc.height = aw + 'px'; arc.borderWidth = aw * .023 + 'px'; arc.transform = `translate3d(${.57 * W * u - A / 2}px,${.5 * H * u - A / 2}px,${-640 * u}px) scale(${A / aw})`;
  mouse.style.width = (phone ? 30 : 24) * u + 'px'; mouse.style.height = (phone ? 30 : 28) * u + 'px'; mouse.style.margin = phone ? `${-13 * u}px 0 0 ${-11 * u}px` : '';
  ring.style.width = ring.style.height = 46 * u + 'px'; ring.style.borderWidth = 3 * u + 'px';
  K = vh * .27;
  tour.style.height = T * K + vh + 'px';
}
// Monotone cubic between the stops: the camera never stops dead and never overshoots.
function camera(t) {
  let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], h = b[0] - a[0], p = clamp((t - a[0]) / h);
  const slope = (j, c) => (keys[j + 1][c] - keys[j][c]) / (keys[j + 1][0] - keys[j][0]);
  const tan = (j, c) => { if (!j || j === keys.length - 1) return 0; const l = slope(j - 1, c), r = slope(j, c); return l * r <= 0 ? 0 : 2 * l * r / (l + r); };
  const [, x, y, z, ls, rx, ry, rz, sx, sy] = a.map((v, c) => c ? (1 + 2 * p) * (1 - p) ** 2 * v + p * (1 - p) ** 2 * h * tan(i, c) + p * p * (3 - 2 * p) * b[c] + p * p * (p - 1) * h * tan(i + 1, c) : t), s = Math.exp(ls).toFixed(5);
  return `translate3d(${sx.toFixed(2)}px,${sy.toFixed(2)}px,0px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale3d(${s},${s},${s}) translate3d(${(-x).toFixed(2)}px,${(-y).toFixed(2)}px,${(-z).toFixed(2)}px)`;
}
const cardStyle = t => ({ opacity: (ease((t - 16.6) / .8) * (1 - ease((t - 19.5) / .6))).toFixed(3), transform: `translate3d(${cardAt.x}px,${cardAt.y}px,${((40 + 90 * ease((t - 16.6) / 1.2)) * u).toFixed(1)}px)` });

$('#chapters').innerHTML = CHAPTERS.map(c => `<button type="button" aria-label="${c[1].replaceAll('-', ' ')}"><i></i></button>`).join('');
const fills = $$('#chapters i');
function draw(t, flying) {
  if (!film) pose(t, flying);
  overlay(t);
}
function pose(t, flying) {
  scene(t);
  if (!flying) { world.style.transform = camera(t); Object.assign(card.style, cardStyle(t)); }
  const lead = phone ? .4 : 1.1, m = marks.find(k => t > k.t - lead && t < k.t + .5);   // a finger only shows up to tap
  put(mouse, 'opacity', m ? Math.min(ease((t - m.t + lead) / .3), 1 - ease((t - m.t - .3) / .2)).toFixed(2) : '0');
  put(ring, 'opacity', m && t > m.t ? (1 - ease((t - m.t) / .45)).toFixed(2) : '0');
  if (m) {
    const away = phone ? .25 * (1 - ease((t - m.t + .4) / .35)) : 1 - ease((t - m.t + 1.1) / .95), r = .3 + ease((t - m.t) / .45);
    mouse.style.transform = `translate3d(${m.x + away * 120 * u - 4 * u}px,${m.y + away * 100 * u - 2 * u}px,${2 * u}px)`;
    ring.style.transform = `translate3d(${m.x - 23 * u * r}px,${m.y - 23 * u * r}px,${u}px) scale(${r})`;
  }
}
function overlay(t) {
  const h = 1 - ease((t - .25) / 1.1), o = ease((t - .9) / .8) * (1 - ease((t - 29.2) / 1)), e = phone ? h : 1 - ease((t - 29.2) / 1);   // on phones the Join button would cover the chat
  put(hero, 'opacity', h.toFixed(3)); put(hero, 'visibility', h ? 'visible' : 'hidden');
  for (const el of brand) put(el, 'opacity', h.toFixed(3));
  put(bar, 'opacity', o.toFixed(3)); put(bar, 'visibility', o ? 'visible' : 'hidden');
  put(head, 'opacity', e.toFixed(3)); put(head, 'visibility', e ? 'visible' : 'hidden');
  let at = 0;
  CHAPTERS.forEach((c, i) => { const end = CHAPTERS[i + 1]?.[0] ?? 29.2; if (t >= c[0]) at = i; put(fills[i], 'transform', `scaleX(${clamp((t - c[0]) / (end - c[0])).toFixed(3)})`); });
  if (caption.textContent !== CHAPTERS[at][1]) caption.textContent = CHAPTERS[at][1];
}

/* ---------- time: scrolling moves it; the play button hands the camera to the graphics chip ---------- */
let t = 0, last = 0, dirty = true, inside = false, stale = false, flight = null, idle = null;
const span = () => T * K, target = () => clamp(scrollY / span()) * T;
const still = v => CHAPTERS.reduce((r, c) => v >= c[0] ? c[2] : r, v > 29.2 ? T : 0);
const icon = on => { play.setAttribute('aria-label', on ? 'Pause the tour' : 'Play the tour'); $('path', play).setAttribute('d', on ? 'M6 4.5h4.2v15H6zm7.8 0H18v15h-4.2z' : 'M7 4.5v15l12-7.5z'); };
const flightTime = () => film ? Math.min(LAND, film.movie.currentTime) : Math.min(LAND, flight.from + (flight.cam.currentTime || 0) / 1000);
/* Phones play the flight as a film (build/film.py records it from this very page): no 3D work, so it stays smooth on old devices. */
const rendering = location.hash === '#render', watch = $('#watch');
let film = null, filmBroken = false;
function setFilm(on) {
  if (on === !!film) return;
  page.classList.toggle('film', on);
  if (!on) { film.box.remove(); film = null; return; }
  const box = document.createElement('div'); box.id = 'film'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<video id="loop" src="phone-hero.mp4?v=4" poster="phone-hero.webp?v=4" autoplay loop muted playsinline></video><video id="movie" src="phone-tour.mp4?v=4" muted playsinline preload="auto"></video>';
  sway.after(box);
  const loop = $('#loop'), movie = $('#movie'); loop.muted = movie.muted = true;
  film = { box, loop, movie };
  if (t > .3) { movie.currentTime = Math.min(t, LAND); box.classList.add('go'); }
  movie.onplaying = () => { watch.textContent = WATCH; box.classList.add('go'); setTimeout(() => flight && loop.pause(), 400); };
  movie.onpause = () => { if (movie.paused && !movie.ended) stop(); };   // the browser pauses films in background tabs; the event comes late, the film may be running again
  movie.onerror = () => { filmBroken = true; const flying = !!flight; flight = null; watch.textContent = WATCH; build(); draw(t); if (flying) takeOff(); };
}
const WATCH = watch.textContent;
function takeOff() {
  if (film) {
    const { movie } = film; flight = {}; icon(true);
    if (Math.abs(movie.currentTime - t) > .1) movie.currentTime = t;
    movie.play().catch(e => { if (e.name === 'NotAllowedError') stop(); });
    setTimeout(() => { if (film && flight && movie.currentTime < .05) watch.textContent = 'Loading…'; }, 500);
    return;
  }
  const from = Math.min(t, LAND - .1), n = Math.max(2, Math.ceil((LAND - from) * 12)), steps = Array.from({ length: n + 1 }, (_, i) => from + (LAND - from) * i / n);
  const opt = { duration: (LAND - from) * 1000, fill: 'forwards', easing: 'linear' };
  flight = { from, cam: world.animate(steps.map(s => ({ transform: camera(s) })), opt), card: card.animate(steps.map(cardStyle), opt) };
  icon(true);
}
function stop(keepScroll) {
  if (!flight) return;
  if (film) { t = flightTime(); flight = null; film.movie.pause(); icon(false); return draw(t); }
  t = flightTime(); const f = flight; flight = null;
  draw(t); f.cam.cancel(); f.card.cancel(); icon(false);
  if (!keepScroll) scrollTo(0, t / T * span());
}
function breathe(on) {   // the slow sway of the hero, also run by the graphics chip
  if (film) { if (on) film.loop.play().catch(() => {}); return; }
  if (on && !idle && !calm.matches && !low) idle = sway.animate([{ transform: 'rotateX(-.5deg) rotateY(-1.3deg)' }, { transform: 'rotateX(.5deg) rotateY(1.3deg)' }], { duration: 5200, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
  if (!on && idle) { const now = getComputedStyle(sway).transform; idle.cancel(); idle = null; sway.animate([{ transform: now }, { transform: 'none' }], { duration: 700, easing: 'ease-out' }); }
}
// A device that cannot keep up loses the extras at once. Halving the painted area waits for the next start, a rebuild in mid-flight would freeze the picture.
let gaps = [];
function watchSpeed(dt) {
  if (low || document.hidden) return;
  gaps.push(dt); if (gaps.length < 50) return;
  const mid = gaps.sort((a, b) => a - b)[25]; gaps = [];
  if (mid > .03) { low = stale = true; page.classList.add('low'); }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = (now - last) / 1000; last = now;
  if (inside || rendering) return;
  if (film) { if (flight) { t = flightTime(); draw(t); if (t > LAND - .04 || film.movie.ended) enter(); } return; }
  if (flight) { t = flightTime(); draw(t, true); if (t >= LAND) return enter(); return watchSpeed(dt); }
  const g = calm.matches ? still(target()) : target();
  if (g === t && !dirty) { gaps = []; return; }
  t = calm.matches || Math.abs(g - t) < .002 ? g : t + (g - t) * (1 - Math.exp(-Math.min(.12, dt) * 8));
  dirty = false; breathe(t < .3); draw(t);
  if (t > T - .35) return enter();
  watchSpeed(dt);
}
function rebuild() {
  if (inside) { measure(); drawer(live.classList.contains('open')); stale = true; return; }
  const flying = !!flight; stop(true); build(); draw(t);
  if (flying) takeOff(); else { scrollTo(0, t / T * span()); breathe(t < .3); dirty = true; }
}

/* ---------- landing: the usable copy takes the place of the window ---------- */
function enter() {
  if (inside) return;
  if (!room) open('handbook-specialist');
  breathe(false); stop(true); t = T; draw(t); inside = true;
  scrollTo(0, span());
  live.inert = false; page.classList.add('in');
  // Leftover momentum of the scroll that brought us here must not move the chat.
  live.style.pointerEvents = 'none';
  setTimeout(() => { live.style.pointerEvents = ''; if (inside) sway.hidden = true; }, 600);
}
function leave() {
  sway.hidden = false; live.inert = true; live.classList.remove('open'); page.classList.remove('in');
  inside = false; t = 0; if (film) { film.movie.currentTime = 0; film.box.classList.remove('go'); }
  if (stale) { stale = false; build(); }
  scrollTo(0, 0); draw(0); dirty = true; breathe(true); $('#watch').focus({ preventScroll: true });
}
const go = v => { stop(true); if (film) { t = film.movie.currentTime = v + .05; film.box.classList.add('go'); return draw(t); } scrollTo(0, (v + .05) / T * span()); };
const start = () => { if (calm.matches) return go(CHAPTERS[0][0]); breathe(false); if (stale) { stale = false; build(); draw(t); } takeOff(); };
$('#watch').onclick = start;
$('#skip').onclick = () => { stop(true); enter(); };
play.onclick = () => flight ? stop() : start();
$('#chapters').onclick = e => {
  const i = $$('#chapters button').indexOf(e.target.closest('button')); if (i < 0) return;
  if (!flight) return go(CHAPTERS[i][0]);
  stop(true); t = CHAPTERS[i][0]; draw(t); takeOff();
};
// Scrolling takes over from the play button. The film on phones cannot be scrolled, there a swipe up starts it.
let touchY = 0;
const push = down => { if (!film) stop(); else if (down && !flight && t < .3) start(); };
addEventListener('wheel', e => push(e.deltaY > 0), { passive: true });
addEventListener('touchstart', e => { touchY = e.touches[0].clientY; }, { passive: true });
addEventListener('touchmove', e => push(touchY - e.touches[0].clientY > 40), { passive: true });
addEventListener('keydown', e => { if (/^(Arrow|Page|Home|End|Escape)/.test(e.key)) stop(); });

/* ---------- the usable copy ---------- */
live.innerHTML = `${rail}<div class="side"><b>Relics - Tech Support</b><nav class="list" aria-label="Channels">${channels(id => `<button type="button" class="ch" data-room="${id}">${title(id)}</button>${BOOKS[id] ? `<div class="ths" data-of="${id}" hidden></div>` : ''}${id === 'staff-policies' ? `<div id="mine" hidden><h3 class="cat">🎟 Tickets</h3><button type="button" class="ch" data-room="ticket">${TICKET.name}</button></div>` : ''}`)}</nav>
<p id="note">The handbooks are the real ones. The other chats are made up, and nothing you type here is sent anywhere. No cookies, no tracking. GitHub Pages hosts this site and may log IP addresses (<a href="https://relicstech.site/#privacy">privacy</a>). Not affiliated with Discord.</p></div>
<div class="pane"><div class="bar"><button id="menu" type="button" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5.5 4.5 12l6.5 6.5"/></svg></button><h2 class="nm" id="name"></h2>
<div class="act"><button class="btn ghost" id="again" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 3.5v5h5"/></svg><span>Replay</span></button><a class="btn" href="${INVITE}" rel="noopener">Join</a></div></div>
<div class="log" id="log" tabindex="-1"><div id="rows" aria-live="polite"></div></div><div id="foot"></div></div>${people}`;
const log = $('#log'), rows = $('#rows'), foot = $('#foot');
let room, inThread = false, visit = 0, books;
const loadBooks = () => books ||= fetch('handbooks.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(file => {
  for (const [id, b] of Object.entries(BOOKS)) {
    b.chapters = file[b.key];
    if (b.chapters.length > 1) $(`[data-of="${id}"]`, live).innerHTML = threadList(id, 'button');
  }
  $('.ths', win).innerHTML = threadList('handbook-specialist', 'p');
  $('#p-book .log > div').innerHTML = bookHead('handbook-specialist', 'span');
}).catch(e => { books = null; throw e; });
const COMPOSER = '<form class="foot" autocomplete="off"><div id="cmds" class="menu" hidden></div><label for="say" class="sr">Message</label><input id="say" type="text" maxlength="300" enterkeyhint="send"><button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5 21 12 4 19.5 6.5 13H13v-2H6.5z"/></svg></button></form>';
// On phones the channel list and the chat are two full screens, only the visible one can be used.
function drawer(on) {
  live.classList.toggle('open', on);
  for (const el of [$('.rail', live), $('.side', live)]) el.inert = phone && !on;
  $('.pane', live).inert = phone && on;
}
async function open(id, chapter) {
  room = id; inThread = chapter !== undefined; const mine = ++visit, book = BOOKS[id];
  $('#name').textContent = title(id); drawer(false);
  log.classList.toggle('up', !!book); foot.innerHTML = book || ROOMS[id]?.closed ? NOPE : COMPOSER;
  const mark = () => {
    for (const b of $$('.ch', live)) { const on = b.dataset.room === id && b.dataset.thread === chapter; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); }
    for (const l of $$('.ths', live)) l.hidden = l.dataset.of !== id;
  };
  mark();
  if (!book) {
    const r = id === 'ticket' ? TICKET : ROOMS[id], say = $('#say'); answering = false; seen = false;
    if (say) say.placeholder = id === 'ticket' ? 'Message your ticket' : `Message #${id}, or type /`;
    rows.innerHTML = `<div class="top"><b>${id === 'welcome' ? 'You made it in' : `Welcome to #${id === 'ticket' ? 'tech-support-you' : id}`}</b><p>${r.about}</p></div>${r.rows()}`;
    log.scrollTop = log.scrollHeight; return;
  }
  if (chapter === undefined) rows.innerHTML = bookHead(id, 'button');
  log.scrollTop = 0;
  try {
    await loadBooks(); if (mine !== visit) return;
    mark();
    const list = book.chapters;
    if (chapter === undefined) { rows.innerHTML = bookHead(id, 'button') + (list.length > 1 ? '' : parts(list[0].html).map(more).join('')); return; }
    const c = list[chapter], next = +chapter + 1;
    $('#name').innerHTML = `<button type="button" class="crumb" data-room="${id}" aria-label="Back to ${id}">${title(id)}</button><span class="sep">›</span>${c.title}`;
    rows.innerHTML = msg('Benoopi', `<div class="md"><h2>${c.title}</h2><p class="lead">${c.intro}</p></div>`) + parts(c.html).map(more).join('') + (list[next] ? more(thread(id, next, 'button', 'Next: ')) : '');
    log.focus({ preventScroll: true });
  } catch { if (mine === visit) rows.insertAdjacentHTML('beforeend', msg(BOT, `<p>The handbook could not be loaded.</p><div class="btns"><button type="button" class="pri" data-room="${id}">Try again</button></div>`)); }
}
function add(html) {
  rows.insertAdjacentHTML('beforeend', html);
  const el = rows.lastElementChild; el.classList.add('fresh');
  log.scrollTo({ top: log.scrollHeight, behavior: calm.matches ? 'auto' : 'smooth' });
  return el;
}
function bot(body, opt) {
  const mine = visit, wait = add(msg(BOT, '<p class="dots"><i></i><i></i><i></i></p>', opt));
  setTimeout(() => { if (mine !== visit) return; wait.remove(); add(msg(BOT, body, opt)); }, 900);
}
let answering = false, seen = false;   // is a questionnaire open in this channel, and did the bot already point to /getstarted
function run(text) {
  $('#cmds').hidden = true; $('#say').value = '';
  const help = HELP[room];
  if (/^\/getstarted\b/i.test(text)) {
    const used = 'you used /getstarted';
    if (help) return bot(`<p>${help.ask}</p>${choices(help.forms, 'button')}${ONLY_YOU}`, { only: true, used });
    const [a, b, c] = Object.keys(HELP).map(id => `<button type="button" class="at" data-room="${id}"># ${id}</button>`);
    return bot(`<p>❌ This command can only be used in ${a}, ${b} or ${c}. Please head there to request assistance.</p>${ONLY_YOU}`, { only: true, used });
  }
  if (/^\/join\b/i.test(text)) return bot(`<p>Here is your invite:</p>${invite}`, { used: 'you used /join' });
  $('p', add(msg('you', '<p></p>'))).textContent = text;
  if (text[0] === '/') return bot('<p>I only know /getstarted and /join here. The real server has many more.</p>');
  if (answering) { answering = false; return bot(`<p>This is the moment ${help.staff} gets pinged. This page is only a copy, so ask in the real server and a specialist will answer:</p>${invite}`); }
  if (help && !seen) { seen = true; return bot(`<p>Hey, looks like you haven't gotten support in this channel before! Just to let you know, please use the <b>/getstarted</b> command in order to begin your process of getting help!</p>${runButton}`); }
  bot(`<p>Nobody reads along on this page. Ask that in the server and a specialist will see it:</p>${invite}`);
}
function questionnaire(i) {
  const mine = visit, help = HELP[room], picked = help.forms[i];
  add(msg(BOT, `<p>${posted}</p>${ONLY_YOU}`, { only: true }));
  setTimeout(() => { if (mine !== visit) return; answering = true; add(msg(BOT, `<p>${fill(help.staff, 'you')}</p>${form(picked)}`)); $('#say').placeholder = 'Answer the questions here'; }, 700);
}
const TICKET_Q = HELP['quick-help'].forms[0][2];
const ask = document.createElement('dialog'); ask.id = 'ask';
ask.innerHTML = `<form method="dialog"><h2>Tech Support</h2><p>This stays on this page. In the real server it goes to the team.</p>${TICKET_Q.map((q, i) => `<label for="q${i}">${q}</label>${i < 2 ? `<textarea id="q${i}" rows="2" maxlength="300"></textarea>` : `<input id="q${i}" type="text" maxlength="60" autocomplete="off">`}`).join('')}<div class="btns"><button type="submit" value="no" formnovalidate>Cancel</button><button type="submit" value="yes" class="pri">Submit</button></div></form>`;
$('#after').append(ask);
ask.addEventListener('close', () => {
  if (ask.returnValue !== 'yes') return;
  const safe = v => { const d = document.createElement('div'); d.textContent = v.trim() || '–'; return d.innerHTML; };
  ticketRows = msg('Tickety', `<p>${at('you')}</p>${embed('Ticket Created', '<p>Thanks for opening a tech support ticket.\n\nOur support team will review your issue and respond as soon as a Specialist becomes available.\n\n<b>Please note that response times may take up to 24 hours, depending on staff availability and the number of active tickets.</b></p>')}${embed('Your answers', TICKET_Q.map((q, i) => `<p><b>${i + 1}. ${q}</b>\n${safe($('#q' + i).value)}</p>`).join(''))}<div class="btns"><button type="button" id="close">🔒 Close</button></div>`)
    + msg(BOT, `<p>In the real server a specialist takes over from here. Open your ticket there:</p>${invite}`);
  $('#mine').hidden = false; ask.returnValue = ''; $('form', ask).reset(); open('ticket');
});
const COMMANDS = [['/getstarted', 'Request assistance from our team.'], ['/join', 'Get the invite to the server.']];
live.addEventListener('input', e => {
  const v = e.target.value, hits = v[0] === '/' ? COMMANDS.filter(c => c[0].startsWith(v.toLowerCase())) : [], cmds = $('#cmds');
  cmds.hidden = !hits.length;
  cmds.innerHTML = hits.map(c => `<button type="button" data-run="${c[0]}"><img src="av/relictility.webp" alt=""><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join('');
});
live.addEventListener('submit', e => { e.preventDefault(); const v = $('#say').value.trim(); if (v) run($('#cmds').hidden ? v : $('#cmds button').dataset.run); });
live.addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('#cmds')) $('#cmds').hidden = true; drawer(false); } });
live.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'menu') return inThread ? open(room) : drawer(true);
  if (b.id === 'again') return leave();
  if (b.dataset.room) open(b.dataset.room, b.dataset.thread);
  if (b.dataset.run) run(b.dataset.run);
  if (b.dataset.form) { for (const x of $$('button', b.parentNode)) x.disabled = true; questionnaire(+b.dataset.form); }
  if (b.id === 'create') ticketRows ? open('ticket') : ask.showModal();   // one open ticket per person, like in the server
  if (b.id === 'close') { ticketRows = ''; $('#mine').hidden = true; open('tech-support'); }
});

/* ---------- start ---------- */
let w0 = 0, h0 = 0;
build(); w0 = vw; h0 = vh; t = film ? 0 : calm.matches ? still(target()) : target(); draw(t); breathe(t < .3);
new ResizeObserver(() => { if (stage.clientWidth === w0 && stage.clientHeight === h0) return; w0 = stage.clientWidth; h0 = stage.clientHeight; if (w0) rebuild(); }).observe(stage);
document.fonts?.ready.then(rebuild);
(window.requestIdleCallback || (f => setTimeout(f, 600)))(() => room || open('handbook-specialist'));
requestAnimationFrame(frame);
if (rendering) {   // for build/film.py: one exact picture per call
  page.classList.add('render');
  window.frameAt = (at, turn = 0) => { for (const a of sway.getAnimations()) a.cancel(); sway.style.transform = `rotateX(${.5 * turn}deg) rotateY(${1.3 * turn}deg)`; t = at; pose(at); };
}
}
