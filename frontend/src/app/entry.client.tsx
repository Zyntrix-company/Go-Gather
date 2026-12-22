import { startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { matchRoutes } from 'react-router';
import { HydratedRouter } from 'react-router/dom';
import { PageLoadError } from './components/PageLoadError';

declare global {
  interface Window {
    __reactRouterContext: { isSpaMode: boolean };
    __reactRouterManifest: {
      routes: Record<string, { id: string; parentId?: string; path?: string; index?: boolean; module: string }>;
    };
    __reactRouterRouteModules: Record<string, unknown>;
  }
}

/** The route for this address, if the HTML file we were served was rendered for a different one. */
function routeMissingFromHtml() {
  const routes = Object.values(window.__reactRouterManifest.routes)
    .filter((route) => route.parentId === 'root')
    .map(({ id, path, index }) => (index ? { id, index: true as const } : { id, path }));
  const id = matchRoutes(routes, window.location)?.[0].route.id;
  return id && !(id in window.__reactRouterRouteModules) ? window.__reactRouterManifest.routes[id] : null;
}

async function start() {
  const route = routeMissingFromHtml();

  if (route) {
    // Load the page's code before React Router asks for it. Its own handling of a failed load is
    // to reload the page every time; this reloads once (see root.tsx), then shows a message.
    try {
      await import(/* @vite-ignore */ route.module);
    } catch {
      window.dispatchEvent(new Event('vite:preloadError'));
      createRoot(document.body).render(<PageLoadError />);
      return;
    }
  }

  startTransition(() => {
    if (route && !window.__reactRouterContext.isSpaMode) {
      // 404.html at the address of a post published after the last build. Its HTML can't be
      // hydrated as an article, so render the page from scratch.
      createRoot(document).render(<HydratedRouter />);
    } else {
      hydrateRoot(document, <HydratedRouter />);
    }
  });
}

start();
