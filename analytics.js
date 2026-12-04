const gtmContainerId = "GTM-KD6RMH7L";

async function initializeAnalytics() {
  if (location.origin !== "https://lms2.asia") return null;

  try {
    const response = await fetch("/cdn-cgi/trace", {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;
    const country = (await response.text()).match(/^loc=([A-Z]{2})$/m)?.[1];
    // CN is reserved for a future mainland analytics provider.
    if (!country || country === "CN" || country === "XX") return null;

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmContainerId}`;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    document.head.append(script);
    return window.dataLayer;
  } catch {
    return null;
  }
}

const analytics = initializeAnalytics();

function trackAnalytics(name, parameters = {}) {
  const siteLanguage = document.documentElement.lang;
  void analytics.then((dataLayer) => {
    dataLayer?.push({
      event: name,
      platform: parameters.platform ?? null,
      content_type: parameters.content_type ?? null,
      content_id: parameters.content_id ?? null,
      site_language: siteLanguage,
    });
  });
}

const outboundPlatforms = new Map([
  ["socialXiaohongshu", "xiaohongshu"],
  ["netease", "netease"],
  ["qq", "qq_music"],
  ["neteaseExternal", "netease"],
]);

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[target='_blank']");
  const platform = outboundPlatforms.get(link?.dataset.copy);
  if (platform) trackAnalytics("outbound_platform_click", { platform });
});
