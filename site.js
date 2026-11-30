const releases = {
  mobius: {
    title: "The Möbius Dream",
    genre: "DEEP HOUSE · MINIMAL HOUSE · TECHNO",
    description: "An electronic project about dreams, mirrored selves, and loops. Alice offers one way in. A butterfly and a maze without walls ask where the dream begins and who is doing the dreaming.",
    tracks: ["Alice in the Loop", "Which Dreamed It?", "Once, a Butterfly", "A Maze Without Walls", "Strawberry Storm"],
  },
  universe: {
    title: "A Universe Within",
    genre: "CINEMATIC ELECTRONIC · MELODIC",
    description: "An introspective collection that traces the move from inner change to the possibility of a shared life. The Shape of Our Orbit imagines two people moving together while each keeps a world of their own.",
    tracks: ["Draw the Line", "A Shape of My Own", "The Unwritten Half", "Whole on Either Side", "My Own Gravity", "The Shape of Our Orbit"],
  },
  between: {
    title: "Between Worlds",
    genre: "CHINESE INSTRUMENTS · ELECTRONIC",
    description: "An instrumental project in which Chinese bamboo flute, violin, and progressive-rock guitar take turns carrying the melody. The Opening began with the image of a narrow passage that opens into another world.",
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
    document.querySelector("#dialog-genre").textContent = release.genre;
    document.querySelector("#dialog-title").textContent = release.title;
    document.querySelector("#dialog-description").textContent = release.description;
    tracks.replaceChildren(...release.tracks.map((name) => {
      const item = document.createElement("li");
      const title = document.createElement("span");
      title.textContent = name;
      const link = document.createElement("a");
      link.textContent = "Search YouTube";
      link.setAttribute("aria-label", "Search YouTube for LMS2 " + name);
      link.href = "https://www.youtube.com/results?search_query=" + encodeURIComponent("LMS2 " + name);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      item.append(title, link);
      return item;
    }));
    dialog.showModal();
  });
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => trigger?.focus());
