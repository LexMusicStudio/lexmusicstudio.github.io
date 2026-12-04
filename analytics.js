const gtmContainerId = "GTM-KD6RMH7L";
const baiduSiteId = "767e4381572965c03ffb73a61ac2af2d";

async function initializeAnalytics() {
  if (location.origin !== "https://lms2.asia") return null;

  try {
    const response = await fetch("/cdn-cgi/trace", {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return null;
    const country = (await response.text()).match(/^loc=([A-Z]{2})$/m)?.[1];
    if (!country || country === "XX") return null;

    const script = document.createElement("script");
    script.async = true;
    if (country === "CN") {
      window._hmt = window._hmt || [];
      script.src = `https://hm.baidu.com/hm.js?${baiduSiteId}`;
      document.head.append(script);
      return (event) => {
        const label = [event.site_language, event.platform, event.content_type, event.content_id]
          .filter(Boolean).join("|");
        window._hmt.push(["_trackEvent", "LMS2", event.event, label]);
      };
    }

    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmContainerId}`;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    document.head.append(script);
    return (event) => window.dataLayer.push(event);
  } catch {
    return null;
  }
}

const analytics = initializeAnalytics();

function trackAnalytics(name, parameters = {}) {
  const siteLanguage = document.documentElement.lang;
  void analytics.then((sendEvent) => {
    sendEvent?.({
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
