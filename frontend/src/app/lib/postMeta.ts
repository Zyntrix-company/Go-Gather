/** Fits a blog post's title and excerpt to what search results show: 60 and 120–160 characters. */

const cut = (text: string, max: number) =>
  text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s,;:–—-]+$/, '')}…`;

const ENTITIES: Record<string, string> = { amp: '&', nbsp: ' ', quot: '"', '#39': "'", lt: '<', gt: '>' };

const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|nbsp|quot|#39|lt|gt);/g, (_, name) => ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim();

export function postTitle(title: string) {
  const suffix = ' – GatherrGo';
  const max = 60 - suffix.length;
  // "Goa Trip Cost for Friends: Real Budget Breakdown…" and "… Without Chaos (Step-by-Step Guide)"
  const short = title.length <= max ? title : title.split(/: | \(/)[0];
  // No room for the name: better a whole title than a cut one.
  return short.length > max && short.length <= 60 ? short : cut(short, max) + suffix;
}

export function postDescription(excerpt: string, content: string) {
  const text = plainText(excerpt);
  if (text.length >= 120 && text.length <= 160) return text;
  if (text.length > 160) return cut(text, 159);
  // Too short: the excerpt is usually the start of the post, so continue from there.
  const body = plainText(content);
  return cut(body.startsWith(text) ? body : `${text} ${body}`, 159);
}
