import { mkdirSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const LOGIN = "Lakshya0257";
const OUT = new URL("../assets/", import.meta.url);

const PROJECTS = [
  { repo: "diffwise", blurb: "Watch any website and get the exact diff when something changes. Learns page noise and calls an LLM only when it matters." },
  { repo: "agent-sql-guard", blurb: "Give an AI agent SQL access without leaking anyone's data. Postgres row-level security does the filtering, not the prompt." },
  { repo: "Tool-Retriever", blurb: "Hand an agent only the tools it needs for the current step. Keyword, semantic and hybrid retrieval for any agent loop." },
  { repo: "claude-code-breakdown", blurb: "How Claude Code works inside: the context engine, parallel agents and hooks, taken apart piece by piece." },
  { repo: "RAGAgent-DocumentAI", blurb: "Upload, parse, index and query documents with RAG agents. Microservices on Docker and Kubernetes." },
  { repo: "LastMinute", blurb: "Emergency ambulance booking that routes a patient to the nearest equipped hospital, in real time." },
];

const THEMES = {
  dark: {
    bg: "#0d1117",
    panel: "#161b22",
    fg: "#e6edf3",
    muted: "#7d8590",
    border: "#30363d",
    accent: "#58a6ff",
    green: "#3fb950",
    red: "#f85149",
    amber: "#d29922",
    purple: "#bc8cff",
  },
  light: {
    bg: "#ffffff",
    panel: "#f6f8fa",
    fg: "#1f2328",
    muted: "#59636e",
    border: "#d1d9e0",
    accent: "#0969da",
    green: "#1a7f37",
    red: "#cf222e",
    amber: "#9a6700",
    purple: "#8250df",
  },
};

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

const token = process.env.GITHUB_TOKEN || execSync("gh auth token").toString().trim();

const graphql = async (query) => {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": "profile-render" },
    body: JSON.stringify({ query }),
  });
  const body = await response.json();
  if (body.errors) throw new Error(JSON.stringify(body.errors));
  return body.data;
};

const escape = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const number = (value) => new Intl.NumberFormat("en-US").format(value);

const wrap = (text, maxChars) => {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if ((line + " " + word).trim().length > maxChars) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
};

const tenure = (createdAt) => {
  const start = new Date(createdAt);
  const now = new Date();
  let months = (now.getUTCFullYear() - start.getUTCFullYear()) * 12 + (now.getUTCMonth() - start.getUTCMonth());
  if (now.getUTCDate() < start.getUTCDate()) months -= 1;
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return `${years} year${years === 1 ? "" : "s"}, ${rest} month${rest === 1 ? "" : "s"}`;
};

const load = async () => {
  const data = await graphql(`query {
    user(login: "${LOGIN}") {
      name
      location
      createdAt
      followers { totalCount }
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { contributionCount date } }
        }
      }
      repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100, isFork: false) {
        totalCount
        nodes {
          name
          stargazerCount
          primaryLanguage { name color }
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
        }
      }
    }
  }`);
  const user = data.user;
  const repos = user.repositories.nodes;
  const languageBytes = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages.edges) {
      const current = languageBytes.get(edge.node.name) ?? { size: 0, color: edge.node.color ?? "#8b949e" };
      current.size += edge.size;
      languageBytes.set(edge.node.name, current);
    }
  }
  const ignored = new Set(["HTML", "CSS", "Makefile", "Dockerfile", "Shell", "CMake", "Swift", "Kotlin", "Objective-C", "C"]);
  const languages = [...languageBytes.entries()]
    .filter(([name]) => !ignored.has(name))
    .sort((a, b) => b[1].size - a[1].size)
    .slice(0, 6);
  const languageTotal = languages.reduce((sum, [, value]) => sum + value.size, 0);
  const weeks = user.contributionsCollection.contributionCalendar.weeks.map((week) => ({
    start: week.contributionDays[0]?.date,
    total: week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0),
  }));
  return {
    name: user.name,
    location: user.location,
    createdAt: user.createdAt,
    followers: user.followers.totalCount,
    repoCount: user.repositories.totalCount,
    stars: repos.reduce((sum, repo) => sum + repo.stargazerCount, 0),
    contributions: user.contributionsCollection.contributionCalendar.totalContributions,
    weeks,
    languages: languages
      .map(([name, value]) => ({ name, color: value.color, share: value.size / languageTotal }))
      .filter((language) => language.share >= 0.01),
    repos: new Map(repos.map((repo) => [repo.name, repo])),
  };
};

const hero = (t, d) => {
  const pulse = "M0 70 H120 l22 -52 l26 92 l18 -60 l14 20 H300 l18 -36 l20 66 l14 -46 l12 16 H520";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="250" viewBox="0 0 1000 250" role="img" aria-label="${escape(d.name)}">
<style>
.name{font:800 64px ${SANS};fill:${t.fg};letter-spacing:-2.5px}
.diff{font:500 21px ${MONO}}
.del{fill:${t.red}}
.add{fill:${t.green}}
.meta{font:500 17px ${MONO};fill:${t.muted}}
.reveal{opacity:0;animation:fade .6s ease forwards}
.strike{transform-origin:0 0;transform:scaleX(0);animation:grow .5s ease forwards 1.3s}
.type{clip-path:inset(0 100% 0 0);animation:type 1.6s steps(44) forwards 1.9s}
.line{stroke-dasharray:1000;stroke-dashoffset:1000;animation:draw 3.4s ease-in-out infinite 0.4s}
.dot{offset-path:path('${pulse}');animation:ride 3.4s ease-in-out infinite 0.4s}
.cursor{animation:blink 1s steps(1) infinite}
@keyframes fade{to{opacity:1}}
@keyframes grow{to{transform:scaleX(1)}}
@keyframes type{to{clip-path:inset(0 0 0 0)}}
@keyframes draw{0%{stroke-dashoffset:1000}55%{stroke-dashoffset:0}100%{stroke-dashoffset:-1000}}
@keyframes ride{0%{offset-distance:0%;opacity:1}55%{offset-distance:100%;opacity:1}56%,100%{opacity:0}}
@keyframes blink{50%{opacity:0}}
</style>
<rect width="1000" height="250" fill="${t.bg}"/>
<text x="0" y="78" class="name reveal">${escape(d.name)}</text>
<g transform="translate(0 122)">
<g class="reveal" style="animation-delay:.6s"><text x="0" y="0" class="diff del">- writes code that works</text><rect class="strike" x="22" y="-7" width="262" height="2" fill="${t.red}"/></g>
<g style="animation-delay:1.6s" class="reveal"><text x="0" y="34" class="diff add type">+ builds systems that think, watch and ship</text></g>
</g>
<text x="0" y="214" class="meta reveal" style="animation-delay:3.4s">AI agents · LLM infra · backend systems · computer vision<tspan class="cursor" fill="${t.accent}"> _</tspan></text>
<g transform="translate(585 18) scale(0.76 1)">
<path d="${pulse}" fill="none" stroke="${t.border}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path class="line" pathLength="1000" d="${pulse}" fill="none" stroke="${t.accent}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
<circle class="dot" r="6" fill="${t.accent}"/>
</g>
</svg>`;
};

const terminal = (t, d) => {
  const art = [
    "X.......XXXXX.",
    "X.......X....X",
    "X.......X....X",
    "X.......XXXXX.",
    "X.......X....X",
    "X.......X....X",
    "XXXXXX..XXXXX.",
  ];
  const pixel = 15;
  const pixels = art.flatMap((line, row) =>
    [...line].map((cell, col) => (cell === "X" ? { x: col * (pixel + 3), y: row * (pixel + 3) } : null)).filter(Boolean),
  );
  const languages = d.languages.map((lang) => `${lang.name} ${Math.round(lang.share * 100)}%`).join(" · ");
  const rows = [
    ["", `${LOGIN.toLowerCase()}@github`, "title"],
    ["", "─".repeat(34), "rule"],
    ["name", d.name],
    ["location", d.location ?? "Earth"],
    ["focus", "AI agents · LLM infra · backend"],
    ["also", "computer vision · Rust · desktop apps"],
    ["languages", languages],
    ["repos", `${d.repoCount} public · ${number(d.stars)} ★ earned`],
    ["activity", `${number(d.contributions)} contributions this year`],
    ["uptime", `${tenure(d.createdAt)} on GitHub`],
  ];
  const rowY = (index) => 120 + index * 27;
  const palette = [t.red, t.amber, t.green, t.accent, t.purple, t.muted, t.fg];
  const height = rowY(rows.length) + 66;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${height}" viewBox="0 0 1000 ${height}" role="img" aria-label="whoami">
<style>
.mono{font:500 16px ${MONO}}
.k{fill:${t.accent};font-weight:700}
.v{fill:${t.fg}}
.title{fill:${t.green};font-weight:700}
.rule{fill:${t.border}}
.art{font:700 17px ${MONO};fill:${t.accent}}
.dim{fill:${t.muted}}
.prompt{clip-path:inset(0 100% 0 0);animation:type .9s steps(26) forwards .3s}
.row{opacity:0;animation:in .35s ease forwards}
.px{opacity:0;transform-box:fill-box;transform-origin:center;animation:pop .3s cubic-bezier(.3,1.6,.5,1) forwards}
@keyframes pop{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:scale(1)}}
.cursor{animation:blink 1s steps(1) infinite}
@keyframes type{to{clip-path:inset(0 0 0 0)}}
@keyframes in{from{opacity:0;transform:translateX(-6px)}to{opacity:1;transform:none}}
@keyframes blink{50%{opacity:0}}
</style>
<rect x="1" y="1" width="998" height="${height - 2}" rx="12" fill="${t.panel}" stroke="${t.border}" stroke-width="2"/>
<path d="M1 13a12 12 0 0 1 12-12h974a12 12 0 0 1 12 12v31H1z" fill="${t.bg}"/>
<line x1="1" y1="44" x2="999" y2="44" stroke="${t.border}" stroke-width="2"/>
<circle cx="26" cy="23" r="7" fill="${t.red}" opacity=".85"/><circle cx="50" cy="23" r="7" fill="${t.amber}" opacity=".85"/><circle cx="74" cy="23" r="7" fill="${t.green}" opacity=".85"/>
<text x="500" y="28" text-anchor="middle" class="mono dim">${LOGIN.toLowerCase()}@github: ~</text>
<text x="28" y="82" class="mono"><tspan class="prompt"><tspan fill="${t.green}">➜</tspan><tspan fill="${t.accent}"> ~ </tspan><tspan class="v">whoami --verbose</tspan></tspan></text>
<g transform="translate(34 ${rowY(1) - 8})">
${pixels.map((p, index) => `<rect class="px" x="${p.x}" y="${p.y}" width="${pixel}" height="${pixel}" rx="3" fill="${index % 7 === 3 ? t.green : t.accent}" style="animation-delay:${(0.9 + index * 0.035).toFixed(3)}s"/>`).join("")}
</g>
<g transform="translate(300 0)">
${rows
  .map(([key, value, kind], index) => {
    const delay = (1.4 + index * 0.16).toFixed(2);
    if (kind === "title") return `<text x="0" y="${rowY(index)}" class="mono title row" style="animation-delay:${delay}s">${escape(value)}</text>`;
    if (kind === "rule") return `<text x="0" y="${rowY(index)}" class="mono rule row" style="animation-delay:${delay}s">${escape(value)}</text>`;
    return `<text x="0" y="${rowY(index)}" class="mono row" style="animation-delay:${delay}s"><tspan class="k">${escape(key)}</tspan><tspan class="dim">: </tspan><tspan class="v">${escape(value)}</tspan></text>`;
  })
  .join("\n")}
<g class="row" style="animation-delay:${(1.4 + rows.length * 0.16).toFixed(2)}s">
${palette.map((color, index) => `<rect x="${index * 34}" y="${rowY(rows.length) - 2}" width="30" height="18" rx="3" fill="${color}"/>`).join("")}
</g>
</g>
<text x="28" y="${height - 22}" class="mono"><tspan fill="${t.green}">➜</tspan><tspan fill="${t.accent}"> ~ </tspan><tspan class="cursor" fill="${t.fg}">▋</tspan></text>
</svg>`;
};

const pulseChart = (t, d) => {
  const width = 1000;
  const height = 230;
  const left = 0;
  const right = width;
  const base = 168;
  const amplitude = 110;
  const weeks = d.weeks;
  const max = Math.max(1, ...weeks.map((week) => week.total));
  const step = (right - left) / weeks.length;
  let path = `M${left} ${base}`;
  weeks.forEach((week, index) => {
    const x = left + index * step;
    const h = (week.total / max) * amplitude;
    if (h < 2) {
      path += ` H${(x + step).toFixed(1)}`;
      return;
    }
    path += ` H${(x + step * 0.25).toFixed(1)} L${(x + step * 0.42).toFixed(1)} ${(base - h).toFixed(1)} L${(x + step * 0.58).toFixed(1)} ${(base + h * 0.28).toFixed(1)} L${(x + step * 0.72).toFixed(1)} ${base} H${(x + step).toFixed(1)}`;
  });
  const peakIndex = weeks.reduce((best, week, index) => (week.total > weeks[best].total ? index : best), 0);
  const peak = weeks[peakIndex];
  const peakX = left + peakIndex * step + step * 0.42;
  const peakY = base - (peak.total / max) * amplitude;
  const monthLabels = [];
  let lastMonth = "";
  weeks.forEach((week, index) => {
    const month = new Date(`${week.start}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    if (month !== lastMonth && index > 0 && left + index * step < width - 40) monthLabels.push({ x: left + index * step, month });
    lastMonth = month;
  });
  const peakLabel = new Date(`${peak.start}T00:00:00Z`).toLocaleString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const labelRight = peakX > width - 260;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${number(d.contributions)} contributions in the last year">
<style>
.big{font:800 34px ${SANS};fill:${t.fg};letter-spacing:-1px}
.small{font:500 15px ${MONO};fill:${t.muted}}
.month{font:500 12px ${MONO};fill:${t.muted}}
.line{stroke-dasharray:1000;stroke-dashoffset:1000;animation:draw 2.6s ease-out forwards .2s}
.peak{opacity:0;animation:in .5s ease forwards 2.4s}
.ring{transform-origin:${peakX.toFixed(1)}px ${peakY.toFixed(1)}px;animation:ping 2s ease-out infinite 2.8s;opacity:0}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes in{to{opacity:1}}
@keyframes ping{0%{transform:scale(.6);opacity:.7}100%{transform:scale(2.4);opacity:0}}
</style>
<rect width="${width}" height="${height}" fill="${t.bg}"/>
<text x="0" y="34" class="big">${number(d.contributions)} <tspan class="small" style="font-size:16px">contributions in the last year, one heartbeat per week</tspan></text>
<line x1="0" y1="${base}" x2="${width}" y2="${base}" stroke="${t.border}" stroke-width="1.5"/>
<path class="line" pathLength="1000" d="${path}" fill="none" stroke="${t.green}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<g class="peak">
<circle cx="${peakX.toFixed(1)}" cy="${peakY.toFixed(1)}" r="5.5" fill="${t.green}"/>
<circle class="ring" cx="${peakX.toFixed(1)}" cy="${peakY.toFixed(1)}" r="7" fill="none" stroke="${t.green}" stroke-width="2"/>
<text x="${(labelRight ? peakX - 14 : peakX + 14).toFixed(1)}" y="${(peakY + 5).toFixed(1)}" text-anchor="${labelRight ? "end" : "start"}" class="small" style="fill:${t.fg}">busiest week · ${number(peak.total)} · ${escape(peakLabel)}</text>
</g>
${monthLabels.map((label) => `<text x="${label.x.toFixed(1)}" y="${base + 40}" class="month">${label.month}</text>`).join("")}
</svg>`;
};

const card = (t, project, repo) => {
  const language = repo?.primaryLanguage?.name ?? "Code";
  const color = repo?.primaryLanguage?.color ?? t.muted;
  const stars = repo?.stargazerCount ?? 0;
  const lines = wrap(project.blurb, 58).slice(0, 3);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="170" viewBox="0 0 480 170" role="img" aria-label="${escape(project.repo)}">
<style>
.title{font:700 20px ${SANS};fill:${t.accent}}
.body{font:400 14.5px ${SANS};fill:${t.muted}}
.meta{font:500 13px ${MONO};fill:${t.muted}}
.arrow{font:600 18px ${SANS};fill:${t.muted};animation:nudge 2.4s ease-in-out infinite}
@keyframes nudge{0%,70%,100%{transform:none}80%{transform:translate(3px,-3px)}}
</style>
<rect x="1" y="1" width="478" height="168" rx="12" fill="${t.panel}" stroke="${t.border}" stroke-width="2"/>
<text x="24" y="42" class="title">${escape(project.repo)}</text>
<text x="452" y="42" text-anchor="end" class="arrow">↗</text>
${lines.map((line, index) => `<text x="24" y="${72 + index * 21}" class="body">${escape(line)}</text>`).join("")}
<circle cx="30" cy="146" r="6" fill="${color}"/>
<text x="44" y="151" class="meta">${escape(language)}</text>
${stars > 0 ? `<text x="456" y="151" text-anchor="end" class="meta">★ ${number(stars)}</text>` : ""}
</svg>`;
};

const heading = (t, path, caption) => `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="56" viewBox="0 0 1000 56" role="img" aria-label="${escape(caption)}">
<style>
.p{font:700 22px ${MONO}}
.c{font:400 15px ${MONO};fill:${t.muted}}
.cursor{animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
</style>
<rect width="1000" height="56" fill="${t.bg}"/>
<text x="0" y="30" class="p"><tspan fill="${t.green}">➜</tspan><tspan fill="${t.accent}"> ${escape(path)}</tspan><tspan class="cursor" fill="${t.fg}"> ▋</tspan></text>
<text x="0" y="52" class="c">${escape(caption)}</text>
</svg>`;

const main = async () => {
  const data = await load();
  mkdirSync(OUT, { recursive: true });
  const write = (name, svg) => writeFileSync(new URL(name, OUT), svg);
  for (const [mode, theme] of Object.entries(THEMES)) {
    write(`hero-${mode}.svg`, hero(theme, data));
    write(`whoami-${mode}.svg`, terminal(theme, data));
    write(`pulse-${mode}.svg`, pulseChart(theme, data));
    write(`h-projects-${mode}.svg`, heading(theme, "~/projects", "things I've built and shipped"));
    write(`h-pulse-${mode}.svg`, heading(theme, "~/pulse", "how the last year actually went"));
    for (const project of PROJECTS) write(`card-${project.repo}-${mode}.svg`, card(theme, project, data.repos.get(project.repo)));
  }
  console.log(`rendered for ${data.name}: ${data.contributions} contributions, ${data.repoCount} repos, ${data.stars} stars`);
};

await main();
