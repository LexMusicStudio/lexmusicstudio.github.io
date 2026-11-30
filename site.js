const releases = {
  mobius: {
    title: "The Möbius Dream",
    description: "An electronic project about dreams, mirrored selves, and loops. Alice offers one way in. A butterfly and a maze without walls ask where the dream begins and who is doing the dreaming.",
    translatedDescription: [
      "這個電子音樂企劃圍繞夢境、鏡中的自己與循環。愛麗絲帶你走進其中，一隻蝴蝶和一座沒有牆的迷宮，讓人想問夢從何處開始，又是誰在做夢。",
      "这个电子音乐企划围绕梦境、镜中的自己与循环。爱丽丝带你走进其中，一只蝴蝶和一座没有墙的迷宫，让人想问梦从何处开始，又是谁在做梦。",
    ],
    tracks: ["Alice in the Loop", "Which Dreamed It?", "Once, a Butterfly", "A Maze Without Walls", "Strawberry Storm"],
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
    tracks: ["隙 · The Opening", "鏡", "同簷下", "天明之前", "夢有餘", "渡聲"],
  },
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
    document.querySelector("#dialog-description").textContent = localized(release.description, ...release.translatedDescription);
    tracks.replaceChildren(...release.tracks.map((name) => {
      const item = document.createElement("li");
      item.textContent = name;
      return item;
    }));
    dialog.showModal();
  });
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => trigger?.focus());
