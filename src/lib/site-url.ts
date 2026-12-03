// Absolute URLs for canonical, hreflang and sitemap entries. Google reports
// http://, www and apex variants of a page as duplicates unless each page names
// one absolute canonical URL, so every page and the sitemap build from here.
const DEFAULT_SITE_URL = "https://bytebuilderslab.com";

function normalizeSiteUrl(value: string | undefined): string {
  if (!value) return DEFAULT_SITE_URL;
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}
