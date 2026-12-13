import type { TimelineDay } from '../components/trips/ActivityTimeline';

/**
 * Swee writes an itinerary preview as markdown (backend `formatPlanPreview` /
 * `formatItineraryPreview`):
 *
 *   **Mon 3 Mar**
 *   - 09:00 Title (Place) · description        (also: "- 09:00 Title · Place")
 *
 * and, for trips longer than a week, one line per day:
 *
 *   **Mon 3 Mar** — 09:00 Title (Place) · 14:00 Title
 *
 * This lifts that schedule out of the message so the app can draw it as the same timeline
 * Trip Detail uses. Anything before/after the schedule is returned as plain text.
 */

export type ParsedItinerary = { before: string; days: TimelineDay[]; after: string };

const DAY_LABEL = '(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*,? \\d{1,2} [A-Za-z]{3,9}';
const HEADER_RE = new RegExp(`^\\*\\*(${DAY_LABEL})\\*\\*(?:\\s+[—–-]\\s+(.+))?$`);
const BULLET_RE = /^[-•*]\s+(\d{1,2}:\d{2})\s+(.+)$/;
const COMPACT_SPLIT_RE = / · (?=\d{1,2}:\d{2}\s)/;

function normalizeLabel(label: string): string {
  // "Mon 3 Mar" -> "Mon, 3 Mar" (matches Trip Detail's date rows)
  return label.replace(/^([A-Za-z]+),? /, '$1, ');
}

function toItem(dayKey: string, idx: number, time: string, body: string) {
  const [head, ...rest] = body.split(' · ');
  const placeMatch = head.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  const title = (placeMatch ? placeMatch[1] : head).trim();
  const detail = [placeMatch?.[2]?.trim(), rest.join(' · ').trim()].filter((s): s is string => !!s);
  return { id: `${dayKey}_${idx}`, time: time.padStart(5, '0'), title, detail };
}

/**
 * `streaming: true` is for a message that is still being written. Its last line may be cut off
 * mid-token ("- 09:0"), so that line is held back until its newline arrives. That lets the
 * timeline be drawn live as tokens come in, without half-typed rows flickering in.
 */
export function parseItineraryText(text: string, opts?: { streaming?: boolean }): ParsedItinerary | null {
  if (!text || !text.includes('**')) return null;
  const lines = text.split('\n');
  if (opts?.streaming && !text.endsWith('\n')) lines.pop();

  const days: TimelineDay[] = [];
  let first = -1;
  let last = -1;
  let current: TimelineDay | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const header = line.match(HEADER_RE);
    if (header) {
      if (first === -1) first = i;
      const label = normalizeLabel(header[1]);
      const key = `${days.length}_${label}`;
      current = { key, label, items: [] };
      days.push(current);
      if (header[2]) {
        header[2].split(COMPACT_SPLIT_RE).forEach((chunk, idx) => {
          const m = chunk.trim().match(/^(\d{1,2}:\d{2})\s+(.+)$/);
          if (m) current!.items.push(toItem(key, idx, m[1], m[2]));
        });
      }
      last = i;
      continue;
    }
    if (current) {
      const bullet = line.match(BULLET_RE);
      if (bullet) {
        current.items.push(toItem(current.key, current.items.length, bullet[1], bullet[2]));
        last = i;
        continue;
      }
      if (line === '') continue; // blank gap between days
      current = null; // prose after the schedule
    }
  }

  const valid = days.filter((d) => d.items.length > 0);
  if (first === -1 || valid.length === 0) return null;
  return {
    before: lines.slice(0, first).join('\n').trim(),
    days: valid,
    after: lines.slice(last + 1).join('\n').trim(),
  };
}
