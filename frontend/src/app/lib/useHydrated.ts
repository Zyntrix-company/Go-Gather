import { useEffect, useState } from 'react';

/** False in the pre-rendered HTML and until the page is interactive, then true. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/**
 * Props that block a form until the page is interactive. Without them, text typed into the
 * pre-rendered form would be wiped by React, and an early submit would reload the page.
 */
export function useInertUntilHydrated() {
  return useHydrated() ? {} : { inert: '' };
}
