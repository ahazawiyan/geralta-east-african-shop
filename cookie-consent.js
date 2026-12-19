(() => {
  const consentKey = "gheralta-cookie-consent";
  const consentLifetimeMs = 180 * 24 * 60 * 60 * 1000;
  const banner = document.querySelector("#cookie-banner");
  const dialog = document.querySelector("#cookie-dialog");
  const analyticsToggle = document.querySelector("#analytics-consent");
  if (!dialog || !analyticsToggle) return;

  function readConsent() {
    try {
      const saved = JSON.parse(localStorage.getItem(consentKey) || "null");
      if (!saved || typeof saved.analytics !== "boolean" ||
          typeof saved.savedAt !== "number" || Date.now() - saved.savedAt > consentLifetimeMs) {
        localStorage.removeItem(consentKey);
        return null;
      }
      return saved;
    } catch {
      return null;
    }
  }

  function removeAnalyticsCookies() {
    const cookieNames = document.cookie.split(";").map(part => part.trim().split("=")[0]);
    const names = new Set(cookieNames.filter(name => name === "_ga" || name.startsWith("_ga_")));
    const expires = "expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; path=/; SameSite=Lax";
    names.forEach(name => {
      document.cookie = `${name}=; ${expires}`;
      const host = window.location.hostname.toLowerCase();
      if (host.endsWith("gheralta-brussels.be")) {
        document.cookie = `${name}=; ${expires}; domain=.gheralta-brussels.be`;
      }
    });
  }

  function loadAnalytics() {
    const measurementId = window.GHERALTA_GA4_ID;
    if (typeof measurementId !== "string" || !/^G-[A-Z0-9]+$/.test(measurementId) || window.gheraltaAnalyticsLoaded) return;

    window.gheraltaAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: `${window.location.origin}${window.location.pathname}`
    });
    window.gtag("event", "page_view", {
      page_location: `${window.location.origin}${window.location.pathname}`,
      page_title: document.title,
      page_path: window.location.pathname
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }

  function saveConsent(analytics) {
    localStorage.setItem(consentKey, JSON.stringify({ analytics, savedAt: Date.now() }));
    if (banner) banner.hidden = true;
    if (dialog.open) dialog.close();
    if (analytics) loadAnalytics();
    else {
      if (typeof window.gtag === "function") {
        window.gtag("consent", "update", { analytics_storage: "denied" });
      }
      removeAnalyticsCookies();
    }
  }

  const savedConsent = readConsent();
  if (!savedConsent && banner) banner.hidden = false;
  if (savedConsent?.analytics) loadAnalytics();

  document.querySelector("#cookie-accept")?.addEventListener("click", () => saveConsent(true));
  document.querySelector("#cookie-reject")?.addEventListener("click", () => saveConsent(false));
  document.querySelector("#cookie-dialog-reject")?.addEventListener("click", () => saveConsent(false));
  document.querySelector("#cookie-manage")?.addEventListener("click", () => {
    analyticsToggle.checked = readConsent()?.analytics === true;
    dialog.showModal();
  });
  document.querySelector("#cookie-settings-open")?.addEventListener("click", () => {
    analyticsToggle.checked = readConsent()?.analytics === true;
    dialog.showModal();
  });
  document.querySelector("#cookie-save")?.addEventListener("click", () => saveConsent(analyticsToggle.checked));
  if (window.location.hash === "#cookie-settings") {
    analyticsToggle.checked = savedConsent?.analytics === true;
    dialog.showModal();
  }
})();
