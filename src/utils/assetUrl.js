/**
 * Resolves public/ asset paths so they work both locally ("/") and on GitHub Pages ("/davidedits/").
 */
export function assetUrl(path) {
  const base = import.meta.env.BASE_URL || '/';
  return `${base}${path.replace(/^\/+/, '')}`;
}
