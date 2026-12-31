export type LegalDocumentResponse = {
  documentType: string;
  version: string;
  effectiveAt: string;
  contentHtml: string;
  title: string;
};

function apiRoot(): string {
  const base = import.meta.env.VITE_API_URL || 'https://api.gatherrgo.com';
  return String(base).replace(/\/$/, '');
}

export async function fetchLegalDocument(type: 'privacy' | 'terms'): Promise<LegalDocumentResponse> {
  const res = await fetch(`${apiRoot()}/legal/${type}`);
  if (!res.ok) {
    throw new Error(`Failed to load ${type} (${res.status})`);
  }
  return res.json();
}

/**
 * For the build-time loaders. A failure stops the build, so a page is never deployed without its
 * text. ALLOW_NO_BLOGS=1 (local work without the API) leaves the text out.
 */
export async function loadLegalDocument(type: 'privacy' | 'terms') {
  try {
    const doc = await fetchLegalDocument(type);
    // The document starts with its own <h1>, and the page already has one.
    return { ...doc, contentHtml: doc.contentHtml.replace(/<(\/?)h1\b/gi, '<$1h2') };
  } catch (error) {
    if (process.env.ALLOW_NO_BLOGS === '1') return null;
    throw error;
  }
}

/** Shown in UTC, so the pre-rendered page and every visitor's browser agree. */
export function formatEffective(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
