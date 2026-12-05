for (const link of document.querySelectorAll(".album-languages a")) {
  link.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    try {
      localStorage.setItem("lms2-language", link.hreflang);
    } catch {
      // The selected URL still determines the language.
    }
  });
}

if (location.protocol === "file:") {
  for (const link of document.querySelectorAll("a[href^='../']")) {
    const url = new URL(link.href);
    if (!url.pathname.endsWith("/")) continue;
    url.pathname += "index.html";
    link.href = url.href;
  }
}
