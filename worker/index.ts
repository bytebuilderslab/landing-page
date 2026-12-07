// Cloudflare Worker in front of the static export (out/). Only "/" reaches this
// code (wrangler.jsonc run_worker_first): it sends visitors to /de or /en from
// Accept-Language, as the old getServerSideProps index page did. Everything
// else is served straight from the static assets.

type Language = "en" | "de";

// Same values as public/_headers, which covers every static asset response.
export const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  "Strict-Transport-Security": "max-age=31536000",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export function detectLanguage(acceptLanguageHeader: string | null): Language {
  if (!acceptLanguageHeader) return "en";

  const normalized = acceptLanguageHeader.toLowerCase();
  return normalized.startsWith("de") || normalized.includes(",de") ? "de" : "en";
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/") {
      const language = detectLanguage(request.headers.get("accept-language"));
      return new Response(null, {
        status: 307,
        headers: {
          ...SECURITY_HEADERS,
          Location: `/${language}`,
          Vary: "Accept-Language",
        },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
