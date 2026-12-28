/* The words on the developer page. */
const path = [
  ['July 2025 to now', 'Software Developer, Hero MotoCorp', 'Part of the Digital and Information Technology team in Bengaluru, building web and mobile software and working across cloud and DevOps.', 'React.js, React Native, Microsoft Azure, DevOps'],
  ['2026 to now', 'Founder and developer, Prajval Studio', 'Designing, building and shipping small, focused mobile apps end to end.', 'Android, product, AdMob'],
  ['2023 to 2025', 'M.Tech in Computer Science, IIT Bombay', 'Graduate study with a focus on machine learning and natural language processing. All-India Rank 67 in GATE CSE 2023.'],
  ['2018 to 2022', 'B.Tech in Computer Engineering, VIIT Pune', 'Vishwakarma Institute of Information Technology. Algorithms, programming in C++, and a CGPA of 8.75.']
];
const skills = [['Frontend and mobile', 'React.js, React Native, web development'], ['Cloud and DevOps', 'Microsoft Azure, DevOps'], ['AI and ML', 'Machine learning, NLP'], ['Languages and backend', 'C++, Python, Django']];
const repos = [['Text-summarization', 'Text-summarization', 'NLP project on automatic text summarization.'], ['Question-pair-similarity', 'Question-pair-similarity', 'NLP project on detecting similar question pairs.'], ['sequence-labelling', 'sequence-labelling', 'NLP project on sequence labelling.'], ['Farmer-Buyer-Connection-Platform', 'Farmer-Buyer-Platform', 'A platform connecting farmers directly with buyers.'], ['Annotation', 'Annotation', 'A data annotation project.'], ['recipeshare', 'recipeshare', 'A web app for sharing recipes.']];
const LINKEDIN = 'https://www.linkedin.com/in/prajvalbolegave/', GITHUB = 'https://github.com/prajval2000';

export default {
  meta: { title: 'Prajval Bolegave, Software Developer', description: 'Prajval Bolegave: Software Developer at Hero MotoCorp, M.Tech CSE from IIT Bombay, GATE CSE 2023 AIR 67, and founder of Prajval Studio.' },
  body: ({ apps, header, footer }) => `${header('about')}
<main id="main">
<section class="hero wrap plain">
  <div>
    <h1>Prajval Bolegave</h1>
    <p class="lead">Software developer at Hero MotoCorp in Bengaluru, and the maker of Prajval Studio. Originally from Latur, Maharashtra.</p>
    <p class="print-only">support@prajvalstudio.com, linkedin.com/in/prajvalbolegave, github.com/prajval2000</p>
    <div class="actions"><a class="btn" href="${LINKEDIN}" target="_blank" rel="noopener">Connect on LinkedIn</a><a class="link" href="${GITHUB}" target="_blank" rel="noopener">GitHub</a><button class="link" type="button" onclick="window.print()">Save as PDF résumé</button></div>
  </div>
</section>

<section class="wrap block" id="experience">
  <h2>Experience and education</h2>
  <ol class="rows path">
${path.map(([w, t, d, s]) => `    <li><p class="when">${w}</p><div><h3>${t}</h3><p>${d}</p>${s ? `<p class="with">${s}</p>` : ''}</div></li>`).join('\n')}
  </ol>
</section>

<section class="wrap block" id="skills">
  <h2>Skills</h2>
  <ul class="rows">
${skills.map(([a, b]) => `    <li><p class="when">${a}</p><p class="with">${b}</p></li>`).join('\n')}
  </ul>
</section>

<section class="wrap block" id="projects">
  <h2>Projects</h2>
  <ul class="projects">
${apps.map(a => `    <li><a href="/${a.slug}/"><img src="${a.icon}" alt="" width="44" height="44"><span><b>${a.name}</b>${a.line}</span></a></li>`).join('\n')}
${repos.map(([u, n, d]) => `    <li><a href="${GITHUB}/${u}" target="_blank" rel="noopener"><span><b>${n}</b>${d}</span></a></li>`).join('\n')}
  </ul>
</section>
</main>
${footer({ h: "Let's build something", p: 'Open to conversations about software, apps and interesting problems.', button: `<a class="btn" href="${LINKEDIN}" target="_blank" rel="noopener">Message on LinkedIn</a>` })}`
};
