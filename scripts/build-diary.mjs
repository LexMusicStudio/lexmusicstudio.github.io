import { mkdir, readFile, writeFile } from "node:fs/promises";

const entries = JSON.parse(await readFile(new URL("./diary.json", import.meta.url)));
const copy = {
  en: { title: "Music Diary", intro: "Songs drawn from moments in everyday life, collected by date.", years: "Years", languages: "Language", back: "Back to home", home: "LMS2 home", top: "Back to top", social: "Xiaohongshu", listen: "Listen on NetEase Cloud Music", contact: "Contact", skip: "Skip to content" },
  "zh-Hans": { title: "音乐日记", intro: "从日常生活写出来的歌，按日记日期收录。", years: "年份", languages: "语言", back: "返回首页", home: "LMS2 首页", top: "返回顶部", social: "小红书", listen: "在网易云音乐收听", contact: "联系", skip: "跳到主要内容" },
  "zh-Hant": { title: "音樂日記", intro: "從日常生活寫出來的歌，按日記日期收錄。", years: "年份", languages: "語言", back: "返回首頁", home: "LMS2 首頁", top: "回到頁首", social: "小紅書", listen: "在網易雲音樂收聽", contact: "聯絡", skip: "跳至主要內容" },
};

export async function buildDiary({ root, origin, languages, escape }) {
  const grouped = new Map();
  const trackIds = new Set();
  for (const entry of [...entries].sort((a, b) => b.date.localeCompare(a.date))) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)
      || new Date(entry.date).toJSON()?.slice(0, 10) !== entry.date
      || !entry.title.trim() || !/^\d+$/.test(entry.id) || trackIds.has(entry.id)) {
      throw new Error(`Invalid Music Diary entry: ${entry.title}`);
    }
    trackIds.add(entry.id);
    const [year, month] = entry.date.split("-");
    if (!grouped.has(year)) grouped.set(year, new Map());
    const months = grouped.get(year);
    if (!months.has(month)) months.set(month, []);
    months.get(month).push(entry);
  }

  const routes = Object.entries(languages).map(([code, { prefix, name }]) => ({
    code, name, path: `${prefix}diary/`, relativeRoot: prefix ? "../../" : "../",
  }));
  for (const { code, path, relativeRoot } of routes) {
    const labels = copy[code];
    const url = `${origin}/${path}`;
    const yearLinks = [...grouped.keys()].map((year) => `<a href="#year-${year}">${year}</a>`).join(" · ");
    const sections = [...grouped].map(([year, months]) => {
      const monthSections = [...months].map(([month, tracks]) => {
        const monthLabel = new Intl.DateTimeFormat(code, { month: "long", timeZone: "UTC" })
          .format(new Date(`${year}-${month}-01T00:00:00Z`));
        const rows = tracks.map(({ date, title, id }) =>
          `          <li><a href="https://music.163.com/#/song?id=${id}" target="_blank" rel="noopener noreferrer"><span><time datetime="${date}">${date.slice(5).replace("-", ".")}</time> <span lang="zh">${escape(title)}</span></span><span>${labels.listen} ↗</span></a></li>`).join("\n");
        return `      <section class="album-tracklist">
        <h3>${monthLabel}</h3>
        <ul class="diary-tracks">
${rows}
        </ul>
      </section>`;
      }).join("\n");
      return `    <section aria-labelledby="year-${year}">
      <h2 id="year-${year}">${year}</h2>
${monthSections}
    </section>`;
    }).join("\n");
    const html = `<!doctype html>
<html lang="${code}">
<head>
  <!-- Generated from scripts/diary.json. -->
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${labels.title} | LMS2</title>
  <meta name="description" content="${labels.intro}">
  <link rel="canonical" href="${url}">
${routes.map((route) => `  <link rel="alternate" hreflang="${route.code}" href="${origin}/${route.path}">`).join("\n")}
  <link rel="icon" href="${relativeRoot}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${relativeRoot}style.css">
  <link rel="stylesheet" href="${relativeRoot}album.css">
  <script src="${relativeRoot}album-language.js" defer></script>
  <script src="${relativeRoot}analytics.js" defer></script>
</head>
<body>
  <a class="skip" href="#main">${labels.skip}</a>
  <header class="masthead album-masthead">
    <div class="wrap nav-row">
      <a class="wordmark" href="${relativeRoot}#diary" aria-label="${labels.back}">LMS<span>2</span></a>
      <nav class="album-languages" aria-label="${labels.languages}">
${routes.map((route) => `        <a href="${relativeRoot}${route.path}" hreflang="${route.code}" lang="${route.code}"${route.code === code ? ' aria-current="page"' : ""}>${route.name}</a>`).join("\n")}
      </nav>
    </div>
  </header>
  <main class="wrap album-page diary-archive" id="main">
    <h1>${labels.title}</h1>
    <p>${labels.intro}</p>
    <nav aria-label="${labels.years}">${yearLinks}</nav>
${sections}
  </main>
  <footer><div class="wrap footer-row">
    <a class="wordmark" href="${relativeRoot}" aria-label="${labels.home}">LMS<span>2</span></a>
    <p>© 2026 LMS2 · Lex Yang</p>
    <div class="footer-links">
      <a href="https://xhslink.cn/o/76zVu92qAet" target="_blank" rel="noopener noreferrer" data-copy="socialXiaohongshu">${labels.social}</a>
      <a href="${relativeRoot}studio.html#contact" data-copy="contactNav">${labels.contact}</a>
      <a class="back-top" href="#main" data-copy="backToTop">${labels.top}</a>
    </div>
  </div></footer>
</body>
</html>
`;
    const directory = new URL(path, root);
    await mkdir(directory, { recursive: true });
    await writeFile(new URL("index.html", directory), html);
  }
  return routes.map(({ path }) => "/" + path);
}
