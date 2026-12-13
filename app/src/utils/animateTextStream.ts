/**
 * Reveal text character-by-character for a human typing effect.
 * Slight pauses after punctuation make it feel more natural.
 * Returns a cancel function.
 */

const DEFAULT_CHAR_MS = 26;
const PAUSE_AFTER_SENTENCE_MS = 140;
const PAUSE_AFTER_COMMA_MS = 70;
const PAUSE_AFTER_NEWLINE_MS = 90;

function delayAfterChar(char: string, charDelayMs: number): number {
  let extra = charDelayMs;
  if ('.!?'.includes(char)) extra += PAUSE_AFTER_SENTENCE_MS;
  else if (char === ',') extra += PAUSE_AFTER_COMMA_MS;
  else if (char === '\n') extra += PAUSE_AFTER_NEWLINE_MS;
  return extra;
}

export function animateTextStream(
  fullText: string,
  onUpdate: (partial: string, done: boolean) => void,
  charDelayMs = DEFAULT_CHAR_MS,
): () => void {
  let aborted = false;
  const timers: ReturnType<typeof setTimeout>[] = [];

  if (!fullText.length) {
    onUpdate('', true);
    return () => { aborted = true; };
  }

  let elapsed = 0;
  for (let i = 0; i < fullText.length; i++) {
    const char = fullText[i];
    const at = elapsed;
    const isLast = i === fullText.length - 1;

    const t = setTimeout(() => {
      if (aborted) return;
      onUpdate(fullText.slice(0, i + 1), isLast);
    }, at);
    timers.push(t);

    elapsed += delayAfterChar(char, charDelayMs);
  }

  return () => {
    aborted = true;
    timers.forEach(clearTimeout);
  };
}

/**
 * Reveal text one line at a time at a steady pace. Used for itineraries, which are drawn as a
 * timeline: redrawing it on every character is slow enough that the typing stutters and rows
 * arrive in bursts. A line per tick is cheap and reads as a smooth, even fill-in.
 * The total time is capped so a long plan doesn't take forever.
 */
export function animateLinesStream(
  fullText: string,
  onUpdate: (partial: string, done: boolean) => void,
  lineMs = 110,
  maxTotalMs = 5000,
): () => void {
  let aborted = false;
  const timers: ReturnType<typeof setTimeout>[] = [];
  const lines = fullText.split('\n');
  const step = Math.max(30, Math.min(lineMs, maxTotalMs / Math.max(1, lines.length)));

  lines.forEach((_, i) => {
    const isLast = i === lines.length - 1;
    timers.push(setTimeout(() => {
      if (aborted) return;
      // Keep the newline so the parser sees the line as finished.
      onUpdate(isLast ? fullText : lines.slice(0, i + 1).join('\n') + '\n', isLast);
    }, i * step));
  });

  return () => {
    aborted = true;
    timers.forEach(clearTimeout);
  };
}
