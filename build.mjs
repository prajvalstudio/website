/* Builds every page of prajvalstudio.com from apps.json. Run: node build.mjs
   No packages to install. README.md explains how to add an app. */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = dirname(fileURLToPath(import.meta.url)), MAIL = 'support@prajvalstudio.com', SITE = 'https://prajvalstudio.com';
const read = f => readFileSync(join(ROOT, f), 'utf8');
const has = f => existsSync(join(ROOT, f));
/* a new address whenever the styles change, so nobody sees an old copy */
const fresh = f => `${f}?v=${createHash('md5').update(read(f)).digest('hex').slice(0, 8)}`;
const STATUS = {
  soon: ['Coming soon', 'Coming soon to Android'], 'testing-soon': ['Test opening soon', 'Test opening soon on Android'],
  testing: ['In private testing', 'In private testing on Google Play'], live: ['On Google Play', 'Out now on Google Play']
};
const all = JSON.parse(read('apps.json')).apps, apps = all.filter(a => !a.hidden);

/* ---------- catch mistakes in apps.json before they reach the site ---------- */
const problems = [];
apps.forEach(a => {
  const bad = m => problems.push(`${a.name || a.slug || 'An app'}: ${m}`);
  for (const k of ['slug', 'name', 'kind', 'status', 'icon', 'line', 'package']) if (!a[k]) bad(`"${k}" is missing`);
  if (a.slug && !/^[a-z0-9-]+$/.test(a.slug)) bad('"slug" can only have small letters, numbers and dashes');
  if (!['tool', 'game'].includes(a.kind)) bad('"kind" must be tool or game');
  if (!STATUS[a.status]) bad(`"status" must be one of ${Object.keys(STATUS).join(', ')}`);
  for (const f of [a.icon, a.screen, a.share, ...(a.screenshots || []).map(s => s[0])]) if (f && !has(f)) bad(`the picture ${f} does not exist`);
  for (const [, f] of a.pages || []) if (!has(`src/pages/${a.slug}/${f}`)) bad(`write src/pages/${a.slug}/${f} first`);
  if (/^testing/.test(a.status) && !a.test) bad('needs a "test" section for its tester page');
});
if (problems.length) { console.error('Nothing was built. Please fix apps.json:\n  ' + problems.join('\n  ')); process.exit(1); }

/* ---------- shared parts ---------- */
const esc = s => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const mail = subject => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}`;
const play = a => `https://play.google.com/store/apps/details?id=${a.package}`;
const cta = a => a.status === 'live' ? [play(a), 'Get it on Google Play'] : a.test ? [`/${a.slug}/test.html`, 'Become a tester'] : [mail(a.name), `Ask about ${a.name}`];

function page(file, { title, description, share = '/assets/prajval-studio-logo.png', shareTitle = title, shareText = description, body, scripts = [] }) {
  const out = `<!DOCTYPE html>
<html lang="en">
<head>
<!-- Built by build.mjs. Change apps.json or src/, then run: node build.mjs -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>${description ? `
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(shareTitle)}">
<meta property="og:description" content="${esc(shareText)}">
<meta property="og:image" content="${SITE}${share}">` : ''}
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anek+Latin:wdth,wght@75..125,100..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${fresh('/assets/site.css')}">
</head>
<body>
${body.trim()}
${scripts.map(s => `<script defer src="${fresh(s)}"></script>\n`).join('')}</body>
</html>
`;
  mkdirSync(dirname(join(ROOT, file)), { recursive: true }); writeFileSync(join(ROOT, file), out); built.push(file);
}
const built = [];

const header = (here = '') => `<a class="skip" href="#main">Skip to content</a>
<header class="top wrap">
  <a class="logo" href="/"><img src="/assets/prajval-studio-mark.png" alt="" width="34" height="34">Prajval Studio</a>
  <nav aria-label="Main">
    <a href="/#apps">Apps</a>
    <a href="/about.html"${here === 'about' ? ' aria-current="page"' : ''}>Developer</a>
    <a href="#contact">Contact</a>
  </nav>
</header>`;

const footer = ({ h = 'Questions or feedback?', p = "Found a bug, have an idea, or need help with an app? Send a message and you'll hear back from the developer.", button = `<a class="btn" href="mailto:${MAIL}">${MAIL}</a>` } = {}) => `<footer class="foot wrap" id="contact">
  <div class="write">
    <div><h2>${h}</h2><p>${p}</p></div>
    <div class="actions">${button}</div>
  </div>
  <div class="foot-cols">
${apps.map(a => `    <div><b><a href="/${a.slug}/">${a.name}</a></b><ul>
${a.test && a.status !== 'live' ? `      <li><a href="/${a.slug}/test.html">Become a tester</a></li>\n` : ''}${(a.pages || []).map(([t, f]) => `      <li><a href="/${a.slug}/${f}">${t}</a></li>`).join('\n')}
      <li><a href="${mail(a.name)}">Support</a></li></ul></div>`).join('\n')}
    <div><b>Prajval Studio</b><ul>
      <li><a href="/">Home</a></li>
      <li><a href="/about.html">Developer</a></li></ul></div>
  </div>
  <small>© 2026 Prajval Studio</small>
</footer>`;

/* a phone showing the app's own screenshot */
const shows = a => a.screen;
const phone = (a, cls = '', alt = '') => shows(a) ? `<div class="phone ${cls}${a.wide ? ' wide' : ''}"><img src="${a.screen}" alt="${esc(alt)}"></div>` : '';
const appHead = (a, sub, tag = 'p') => `<div class="app-name"><img src="${a.icon}" alt="" width="64" height="64"><div><${tag} class="name">${a.name}</${tag}><p class="soft">${sub}</p></div></div>`;

/* ---------- home ---------- */
const testing = apps.filter(a => a.status === 'testing'), front = apps.filter(a => shows(a) && !a.wide).slice(0, 3), kinds = new Set(apps.map(a => a.kind));
page('index.html', {
  title: 'Prajval Studio: simple apps and games for Android',
  description: `Prajval Studio makes simple apps and games for Android. Home of ${apps.map(a => a.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
  shareTitle: 'Prajval Studio', shareText: 'Simple apps and games for Android, by Prajval Bolegave, an independent developer from India.', scripts: kinds.size > 1 ? ['/assets/site.js'] : [],
  body: `${header()}
<main id="main">
<section class="hero wrap">
  <div>
    <h1>Simple apps and games for Android</h1>
    <p class="lead">Prajval Studio is a one-person studio from India. Each app has one clear purpose and only the features that help.</p>
    <div class="actions"><a class="btn" href="#apps">See the apps</a><a class="link" href="/about.html">About the developer</a></div>
  </div>
  <div class="phones" aria-hidden="true">${front.map(a => phone(a)).join('')}</div>
</section>

<section class="wrap block" id="apps">
  <div class="head">
    <h2>Apps</h2>${kinds.size > 1 ? `
    <div class="filter" role="group" aria-label="Show">
      <button type="button" aria-pressed="true" data-show="all">All</button>
      <button type="button" aria-pressed="false" data-show="tool">Tools</button>
      <button type="button" aria-pressed="false" data-show="game">Games</button>
    </div>` : ''}
  </div>${testing.length ? `
  <p class="sub">${testing.length === apps.length ? 'Every app here is' : 'Some apps are'} in private testing before launch. Open one to become a tester.</p>` : ''}
  <ul class="cards">
${apps.map(a => `    <li data-kind="${a.kind}"><a class="card" href="/${a.slug}/">
      <img class="icon" src="${a.icon}" alt="" width="60" height="60">
      <h3>${a.name}</h3>
      <p class="status">${STATUS[a.status][0]}</p>
      <p>${a.line}</p>
    </a></li>`).join('\n')}
  </ul>
</section>

<section class="wrap block made-by">
  <h2>Made by one developer</h2>
  <div>
    <p class="lead">I'm Prajval Bolegave. I design, build and support every app here, so your feedback comes straight to me and shapes what I build next.</p>
    <a class="link" href="/about.html">More about me</a>
  </div>
</section>
</main>
${footer()}`
});

/* ---------- one page per app ---------- */
const intro = (a, text) => `<section class="hero wrap${shows(a) ? '' : ' plain'}">
  <div>
    ${text}
  </div>
  ${phone(a, 'one', `${a.name} running on a phone`)}
</section>`;
const shots = a => a.screenshots?.length ? `<div class="shots${a.wide ? ' wide' : ''}">
${a.screenshots.map(([s, alt]) => `    <img src="${s}" alt="${esc(alt)}" width="${a.wide ? 960 : 540}" height="${a.wide ? 540 : 960}" loading="lazy">`).join('\n')}
  </div>` : '';
apps.forEach(a => {
  const [u, t] = cta(a);
  page(`${a.slug}/index.html`, {
    title: `${a.name} - Prajval Studio`, description: a.line, share: a.share, shareTitle: a.name,
    body: `${header()}
<main id="main">
${intro(a, `${appHead(a, STATUS[a.status][1], 'h1')}
    <p class="lead">${a.line}</p>
    <div class="actions"><a class="btn" href="${u}">${t}</a><a class="link" href="${mail(a.name)}">Get support</a></div>`)}

<section class="wrap block">
  <ul class="three">
${(a.features || []).map(([h, d]) => `    <li><h2>${h}</h2><p>${d}</p></li>`).join('\n')}
  </ul>
  ${shots(a)}
</section>
</main>
${footer({ h: `Questions about ${a.name}?`, button: `<a class="btn" href="${mail(a.name)}">${MAIL}</a>` })}`
  });
});

/* ---------- tester pages ---------- */
apps.filter(a => a.test).forEach(a => {
  const t = a.test, noun = a.kind === 'game' ? 'game' : 'app';
  page(`${a.slug}/test.html`, {
    title: `Test ${a.name} - Prajval Studio`, description: t.description, share: a.share, shareTitle: `Help test ${a.name}`, shareText: t.shareText,
    body: `${header()}
<main id="main">
${intro(a, `${appHead(a, t.badge)}
    <h1 class="mid">${t.headline}</h1>
    <p class="lead">${t.lead}</p>
    <div class="actions"><a class="btn" href="#join">See the three steps</a><a class="link" href="#what">${a.kind === 'game' ? "What's the game?" : 'What does it do?'}</a></div>`)}

<section class="wrap block" id="join">
  <h2>Three steps, about two minutes</h2>
  <p class="sub">You need an Android phone and the Google account you use for the Play Store.</p>
  <ol class="steps">
    <li><div><h3>Join the testers group</h3><p>Google only lets invited accounts into the test. Joining the <b>Testers Community</b> Google Group is how your account gets invited, so you don't need to send us anything. Sign in with the Gmail your phone's Play Store uses and tap <b>Join group</b>.</p><a class="btn" href="https://groups.google.com/g/testers-community" rel="noopener">Join the Google Group</a></div><p class="note">Testers Community is a free group of Android developers and testers who help each other's apps reach launch. Only its managers can post, so you won't get chatter. You can leave any time.</p></li>
    <li><div><h3>Accept the invitation</h3><p>${t.accept}</p><a class="btn" href="https://play.google.com/apps/testing/${a.package}" rel="noopener">Open the testing page</a></div><p class="note">${t.acceptHelp}</p></li>
    <li><div><h3>Install it and keep it for 14 days</h3><p>Install ${a.name} from Google Play like any other app. Please <b>keep it installed for at least 14 days</b>: Google counts testers who stay, and that's what unlocks the public launch. ${t.play}</p><a class="btn" href="${play(a)}" rel="noopener">Get it on Google Play</a></div></li>
  </ol>
</section>

<section class="wrap block" id="what">
  <h2>${t.title}</h2>
  <p class="sub">${t.intro}</p>
  ${shots(a)}
  <div class="three">
${t.points.map(([h, d]) => `    <div><h3>${h}</h3><p>${d}</p></div>`).join('\n')}
  </div>
</section>

<section class="wrap block">
  <h2>Good to know</h2>
  <div class="faq">
${[['Does it cost anything?', t.cost],
      ['Why do I have to join a Google Group?', `Google Play only shows a test app to accounts it has been told about. Our test is open to members of the Testers Community group, so joining it is all it takes. We never see the group's member list or your email address. See the <a href="/${a.slug}/privacy.html">privacy policy</a>.`],
      a.kind === 'game' ? ['Do I have to play every day?', 'No. What matters most is keeping the game installed for 14 days. Play whenever you feel like it. Every bit of feedback helps.']
        : ['Do I have to use it every day?', 'No. What matters most is keeping the app installed for 14 days. Use it whenever you need it. Every bit of feedback helps.'],
      ['How do I send feedback or report a bug?', `Email <a href="${mail(a.name + ' feedback')}">${MAIL}</a>, or use the private feedback option on the ${noun}'s Play Store page. Screenshots are very welcome.`],
      a.kind === 'game' ? ['Will my progress carry over to the public version?', 'Yes. The public release is an update to the same app, so your save stays on your phone.']
        : ['Will my documents carry over to the public version?', 'Yes. The public release is an update to the same app, so your documents stay on your phone.'],
      ['Can I leave the test?', 'Any time: open the testing page and tap <b>Leave the program</b>, or just uninstall the ' + noun + '. Leaving the Google Group also takes you out of the test.']
    ].map(([q, d]) => `    <details><summary>${q}</summary><p>${d}</p></details>`).join('\n')}
  </div>
</section>
</main>
${footer({ h: 'Stuck on a step?', p: "Send a message and you'll hear back from the developer.", button: `<a class="btn" href="${mail(a.name + ' test')}">${MAIL}</a>` })}`
  });
});

/* ---------- policies and other plain pages, from src/pages/<app>/ ---------- */
/* a hidden app gets them too, because Google asks for its policy before the app is shown here */
all.forEach(a => (a.pages || []).forEach(([, f]) => {
  const s = read(`src/pages/${a.slug}/${f}`), pick = r => (s.match(r) || [])[1] || '';
  const title = pick(/<title>(.*?)<\/title>/), h1 = pick(/<h1>(.*?)<\/h1>/), sub = pick(/<p class="muted">([\s\S]*?)<\/p>/), toc = [];
  const text = s.slice(s.indexOf('</p>', s.indexOf('class="muted"')) + 4).trim().replace(/<h2([^>]*)>(.*?)<\/h2>/g, (_, at, t) => {
    let id = (at.match(/id="(.*?)"/) || [])[1] || t.toLowerCase().replace(/&\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (id === 'contact') id = 'contact-us';
    toc.push(`<a href="#${id}">${t}</a>`); return `<h2 id="${id}">${t}</h2>`;
  });
  page(`${a.slug}/${f}`, { title, body: `${header()}
<main id="main">
<div class="policy-head wrap"><h1>${h1}</h1><p>${sub}</p></div>
<div class="policy wrap">
  <nav class="contents" aria-label="On this page"><b>On this page</b>
    ${toc.join('\n    ')}
  </nav>
  <article class="prose">
${text}
  </article>
</div>
</main>
${footer()}` });
}));

/* ---------- developer page: src/about.mjs holds the words ---------- */
const about = (await import('./src/about.mjs')).default;
page('about.html', { ...about.meta, body: about.body({ apps, header, footer }) });

console.log(`Built ${built.length} pages for ${apps.length} apps:\n  ${built.join('\n  ')}`);
