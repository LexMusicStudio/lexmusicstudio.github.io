import { buildDiary } from "./build-diary.mjs";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const albums = JSON.parse(await readFile(new URL("./albums.json", import.meta.url)));
const manifest = JSON.parse(await readFile(new URL("assets/optimized/manifest.json", root)));
const origin = "https://lms2.asia";
const languages = {
  en: { prefix: "", name: "English", contact: "Contact", home: "Home", music: "Music", studio: "Studio", album: "Album", nav: "Main navigation", skip: "Skip to content", breadcrumb: "Breadcrumb", language: "Language", tracks: "Tracks", otherAlbums: "Other albums", headings: ["Creative question", "Story", "Sound"], art: "Album cover for", pending: "Listening link pending" },
  "zh-Hans": { prefix: "zh-hans/", name: "简体中文", contact: "联系", home: "首页", music: "音乐作品", studio: "工作室", album: "专辑", nav: "主导航", skip: "跳转到主要内容", breadcrumb: "页面位置", language: "语言", tracks: "曲目", otherAlbums: "其他专辑", headings: ["创作命题", "叙事概念", "音乐语言"], art: "专辑封面", pending: "收听链接待补" },
  "zh-Hant": { prefix: "zh-hant/", name: "繁體中文", contact: "聯絡", home: "首頁", music: "音樂作品", studio: "工作室", album: "專輯", nav: "主要導覽", skip: "跳至主要內容", breadcrumb: "頁面位置", language: "語言", tracks: "曲目", otherAlbums: "其他專輯", headings: ["創作命題", "敘事概念", "音樂語言"], art: "專輯封面", pending: "收聽連結待補" },
};
const route = (album, language) => `${languages[language].prefix}music/${album.slug}/`;
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const localeCodes = Object.keys(languages);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugs = new Set();
for (const album of albums) {
  // Track keys are permanent anchors. Reordering tracks only changes their position.
  const trackKeys = new Set(album.tracks.map(({ key }) => key));
  if (trackKeys.size !== album.tracks.length || !slugPattern.test(album.slug) || slugs.has(album.slug) || !album.title?.trim()
    || !manifest.images.some((image) => image.id === album.cover)
    || !album.tracks.length || album.tracks.some(({ key, title, neteaseId, language }) =>
      !/^track-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) || !title?.trim() || !localeCodes.includes(language) || (neteaseId !== null && !/^\d+$/.test(neteaseId)))) {
    throw new Error(`Invalid album, artwork or track information for ${album.slug}`);
  }
  slugs.add(album.slug);
  for (const language of localeCodes) {
    const copy = album.copy[language];
    if (!copy?.summary?.trim() || copy.sections?.length !== 3 || copy.sections.some((section) => !section.trim())) {
      throw new Error(`Missing or incomplete album copy for ${album.slug} (${language})`);
    }
  }
}

async function writeAlbumPage(album, language, labels) {
  const cover = manifest.images.find((image) => image.id === album.cover);
  const copy = album.copy[language];
  const relativeRoot = "../".repeat(route(album, language).split("/").length - 1);
  const url = origin + "/" + route(album, language);
  const pageName = `${album.title} · ${labels.album} | LMS2`;
  const title = escape(pageName);
  const description = escape(copy.summary);
  const image = origin + "/" + cover.source;
  const alt = escape(language === "en" ? `${labels.art} ${album.title}` : `《${album.title}》${labels.art}`);
  const alternatives = localeCodes.map((code) =>
    `  <link rel="alternate" hreflang="${code}" href="${origin}/${route(album, code)}">`).join("\n");
  const languageNav = localeCodes.map((code) =>
    `        <a href="${relativeRoot}${route(album, code)}" hreflang="${code}" lang="${code}"${code === language ? ' aria-current="page"' : ""}>${languages[code].name}</a>`).join("\n");
  const sections = copy.sections.map((text, i) =>
    `          <section>
            <h2>${labels.headings[i]}</h2>
            <p>${escape(text)}</p>
          </section>`).join("\n");
  const otherAlbums = albums.filter(({ slug }) => slug !== album.slug).map((other) =>
    `        <li><a href="${relativeRoot}${route(other, language)}">${escape(other.title)}</a></li>`).join("\n");
  const tracks = album.tracks.map(({ key, title, neteaseId, language: trackLanguage }) => {
    const name = escape(title);
    return neteaseId
      ? `          <li id="${key}"><a lang="${trackLanguage}" href="https://music.163.com/#/song?id=${neteaseId}" target="_blank" rel="noopener noreferrer" data-copy="netease">${name}</a></li>`
      : `          <li id="${key}"><span lang="${trackLanguage}">${name}</span> <small class="album-track-pending">${labels.pending}</small></li>`;
  }).join("\n");
  const albumUrl = origin + "/" + route(album, "en");
  const albumId = albumUrl + "#album";
  const breadcrumbs = [
    { name: labels.home, item: origin + "/" },
    { name: labels.music, item: origin + "/#music" },
    { name: album.title, item: url },
  ];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url + "#webpage",
        url,
        name: pageName,
        description: copy.summary,
        inLanguage: language,
        isPartOf: { "@id": origin + "/#website" },
        mainEntity: { "@id": albumId },
        breadcrumb: { "@id": url + "#breadcrumb" },
      },
      {
        "@type": "MusicAlbum",
        "@id": albumId,
        name: album.title,
        url: albumUrl,
        image,
        byArtist: { "@id": origin + "/#lms2" },
        numTracks: album.tracks.length,
        track: {
          "@type": "ItemList",
          itemListElement: album.tracks.map(({ key, title }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "MusicRecording",
              "@id": albumUrl + "#" + key,
              name: title,
            },
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": url + "#breadcrumb",
        itemListElement: breadcrumbs.map((breadcrumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          ...breadcrumb,
        })),
      },
    ],
  };
  const jsonLd = JSON.stringify(structuredData, null, 2).replaceAll("<", "\\u003c");
  const html = `<!doctype html>
<html lang="${language}">
<head>
  <!-- Generated by scripts/build-albums.mjs. -->
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0e1116">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
${alternatives}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="LMS2">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:alt" content="${alt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">
  <meta name="twitter:image:alt" content="${alt}">
  <script type="application/ld+json">
${jsonLd}
  </script>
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
      <a class="wordmark" href="${relativeRoot}" aria-label="LMS2 · ${labels.home}">LMS<span>2</span></a>
      <nav aria-label="${labels.nav}">
        <a href="${relativeRoot}#music">${labels.music}</a>
        <a href="${relativeRoot}studio.html">${labels.studio}</a>
      </nav>
      <nav class="album-languages" aria-label="${labels.language}">
${languageNav}
      </nav>
    </div>
  </header>
  <main class="wrap album-page" id="main">
    <nav class="album-breadcrumb" aria-label="${labels.breadcrumb}">
      <ol>
        <li><a href="${relativeRoot}">${labels.home}</a></li>
        <li><a href="${relativeRoot}#music">${labels.music}</a></li>
        <li><span aria-current="page">${escape(album.title)}</span></li>
      </ol>
    </nav>
    <nav class="album-directory" aria-labelledby="other-albums-title">
      <h2 id="other-albums-title">${labels.otherAlbums}</h2>
      <ul>
${otherAlbums}
      </ul>
    </nav>
    <article class="album-overview" id="album">
      <img class="album-cover" src="${relativeRoot}${cover.src}"
        srcset="${cover.variants.map(({ path, width }) => `${relativeRoot}${path} ${width}w`).join(", ")}"
        sizes="(max-width: 580px) calc(100vw - 36px), (max-width: 720px) calc(100vw - 56px), min(36vw, 420px)"
        width="${cover.width}" height="${cover.height}" alt="${alt}" fetchpriority="high">
      <div class="album-copy">
        <h1>${escape(album.title)}</h1>
        <p class="album-summary">${description}</p>
${sections}
      </div>
    </article>
    <section class="album-tracklist" aria-labelledby="tracks-title">
      <h2 id="tracks-title">${labels.tracks}</h2>
      <ol>
${tracks}
      </ol>
    </section>
  </main>
  <footer><div class="wrap footer-row">
    <a class="wordmark" href="${relativeRoot}" aria-label="LMS2 · ${labels.home}">LMS<span>2</span></a>
    <p>© 2026 LMS2 · Lex Yang</p>
    <div class="footer-links">
      <a href="${relativeRoot}studio.html#contact">${labels.contact}</a>
      <a href="https://xhslink.cn/o/76zVu92qAet" target="_blank" rel="noopener noreferrer" data-copy="socialXiaohongshu">${language === "en" ? "Xiaohongshu" : language === "zh-Hans" ? "小红书" : "小紅書"}</a>
    </div>
  </div></footer>
</body>
</html>
`;
  const directory = new URL(route(album, language), root);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL("index.html", directory), html);
}

for (const album of albums) {
  for (const [language, labels] of Object.entries(languages)) {
    await writeAlbumPage(album, language, labels);
  }
}

const diaryPages = await buildDiary({ root, origin, languages, escape });
const pages = [...diaryPages, "/", "/studio.html", ...albums.flatMap((album) => localeCodes.map((code) => "/" + route(album, code)))];
const urls = pages.map((page) => `  <url><loc>${origin}${page}</loc></url>`).join("\n");
await writeFile(new URL("sitemap.xml", root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
