// The production storefront and PHP API share the Hostinger domain.
// GitHub Pages remains a static preview and intentionally has no payment API.
(() => {
  // Analytics loads only after a visitor opts in through the cookie controls.
  window.GHERALTA_GA4_ID = "G-VBZQ9BNXVE";

  const hostname = window.location.hostname.toLowerCase();
  const localDevelopmentApi = hostname === "127.0.0.1"
    ? "http://127.0.0.1:8080"
    : "http://localhost:8080";
  const localApiBaseUrl = window.location.port === "8000"
    ? localDevelopmentApi
    : window.location.origin;
  window.GHERALTA_API_BASE_URL = hostname === "gheralta-brussels.be"
    ? window.location.origin
    : hostname === "127.0.0.1" || hostname === "localhost"
      ? localApiBaseUrl
        : "";
})();
