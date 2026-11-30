const releases = {
  mobius: {
    title: "The Möbius Dream",
    description: "An electronic project about dreams, mirrored selves, and loops. Alice offers one way in. A butterfly and a maze without walls ask where the dream begins and who is doing the dreaming.",
    translatedDescription: [
      "這個電子音樂企劃圍繞夢境、鏡中的自己與循環。愛麗絲帶你走進其中，一隻蝴蝶和一座沒有牆的迷宮，讓人想問夢從何處開始，又是誰在做夢。",
      "这个电子音乐企划围绕梦境、镜中的自己与循环。爱丽丝带你走进其中，一只蝴蝶和一座没有墙的迷宫，让人想问梦从何处开始，又是谁在做梦。",
    ],
    tracks: ["Alice in the Loop", "A Maze Without Walls", "Strawberry Storm", "Once, a Butterfly", "Which Dreamed It?"],
  },
  universe: {
    title: "A Universe Within",
    description: "An introspective collection that traces the move from inner change to the possibility of a shared life. The Shape of Our Orbit imagines two people moving together while each keeps a world of their own.",
    translatedDescription: [
      "這組作品從內在的改變出發，探索與另一個人共度生活的可能。The Shape of Our Orbit 想像兩人如何一起前行，同時各自保有自己的世界。",
      "这组作品从内在的改变出发，探索与另一个人共度生活的可能。The Shape of Our Orbit 想象两人如何一起前行，同时各自保有自己的世界。",
    ],
    tracks: ["Draw the Line", "A Shape of My Own", "The Unwritten Half", "Whole on Either Side", "My Own Gravity", "The Shape of Our Orbit"],
  },
  between: {
    title: "Between Worlds",
    description: "An instrumental project in which Chinese bamboo flute, violin, and progressive-rock guitar take turns carrying the melody. The Opening began with the image of a narrow passage that opens into another world.",
    translatedDescription: [
      "在這個器樂企劃裡，竹笛、小提琴和前衛搖滾吉他輪流帶出旋律。〈隙〉源於一道狹窄通道通往另一個世界的畫面。",
      "在这个器乐企划里，竹笛、小提琴和前卫摇滚吉他轮流带出旋律。《隙》源于一道狭窄通道通往另一个世界的画面。",
    ],
    tracks: ["隙 · The Opening", "渡聲", "同簷下", "天明之前", "夢有餘", "內在之鏡"],
  },
  days: {
    title: "The Days Between Us",
    tracks: ["The First Afternoon", "Wild Little Detours", "A Place for Two", "When the Credits Roll", "Out of Step"],
  },
  encounter: {
    title: "途中相遇",
    tracks: ["山的另一边", "未知的下一页", "重新开始", "途中相遇", "幸福的形状"],
  },
};

const neteaseTrackIds = {
  "The First Afternoon": "3455013563",
  "Wild Little Detours": "3455567043",
  "A Place for Two": "3455837758",
  "When the Credits Roll": "3455990098",
  "Out of Step": "3456080688",
  "山的另一边": "3464401783",
  "未知的下一页": "3464416059",
  "重新开始": "3464417366",
  "途中相遇": "3464416670",
  "幸福的形状": "3464419169",
  "Alice in the Loop": "3467495918",
  "A Maze Without Walls": "3467500679",
  "Strawberry Storm": "3466612850",
  "Once, a Butterfly": "3467505925",
  "Which Dreamed It?": "3467505337",
  "Draw the Line": "3454357389",
  "A Shape of My Own": "3454366760",
  "The Unwritten Half": "3454368276",
  "Whole on Either Side": "3454370685",
  "My Own Gravity": "3454517888",
  "The Shape of Our Orbit": "3454589581",
  "隙 · The Opening": "3459385313",
  "內在之鏡": "3456923254",
  "同簷下": "3458468236",
  "天明之前": "3457276704",
  "夢有餘": "3458059709",
  "渡聲": "3459391428"
};

const dialog = document.querySelector("#release-dialog");
const tracks = document.querySelector("#dialog-tracks");
let trigger;

document.querySelectorAll("[data-release]").forEach((button) => {
  button.addEventListener("click", () => {
    const release = releases[button.dataset.release];
    trigger = button;
    document.querySelector("#dialog-genre").textContent = button.closest("article").querySelector(".release-type").textContent;
    document.querySelector("#dialog-title").textContent = release.title;
    document.querySelector("#dialog-description").textContent = release.translatedDescription
      ? localized(release.description, ...release.translatedDescription)
      : button.closest("article").querySelector("h3 + p").textContent;
    tracks.replaceChildren(...release.tracks.map((name) => {
      const item = document.createElement("li");
      item.textContent = name;
      if (neteaseTrackIds[name]) {
        const link = document.createElement("a");
        link.href = "https://music.163.com/#/song?id=" + neteaseTrackIds[name];
        link.textContent = localized("NetEase Cloud Music", ...translations.netease);
        link.setAttribute("aria-label", link.textContent + " · " + name);
        item.append(link);
      }
      return item;
    }));
    dialog.showModal();
  });
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => trigger?.focus());

const qishuiButton = document.querySelector("#qishui-button");
const qishuiHint = document.querySelector("#qishui-hint");

qishuiButton.addEventListener("click", () => {
  qishuiHint.hidden = !qishuiHint.hidden;
  qishuiButton.setAttribute("aria-expanded", String(!qishuiHint.hidden));
});
