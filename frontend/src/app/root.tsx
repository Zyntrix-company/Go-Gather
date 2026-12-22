import React from 'react';
import { LazyMotion, MotionConfig } from 'motion/react';
import { Links, Meta, Outlet, Scripts, useLocation, type LinksFunction } from 'react-router';
import nunito from '../assets/fonts/nunito-latin-700-800.woff2';
import '../styles/index.css';
import { PageLoadError } from './components/PageLoadError';
import SiteLayout from './Layout';
import { buildMeta } from './lib/meta';

const loadMotionFeatures = () => import('./lib/motionFeatures').then((mod) => mod.default);

// A page kept open across a deploy can ask for a bundle that is gone. Reload once to get the
// current HTML. The timestamp stops a loop: no second reload within 5 minutes.
// scripts/finish-build.mjs makes a failed load of the entry file fire vite:preloadError too.
const SELF_HEALING_RELOAD = `(function () {
  var KEY = 'gg-asset-reload';
  function reloadOnce() {
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY) || 0) < 300000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch (e) {
      return; // no storage, so no way to prevent a loop
    }
    location.reload();
  }
  window.addEventListener('vite:preloadError', reloadOnce);
  window.addEventListener('error', function (event) {
    var el = event.target;
    var isModule = el && el.tagName === 'SCRIPT' && el.type === 'module';
    var isStyles = el && el.tagName === 'LINK' && el.rel === 'stylesheet';
    if (isModule || isStyles) reloadOnce();
  }, true);
})();`;

export const links: LinksFunction = () => [
  { rel: 'preload', href: nunito, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
  { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
  { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
  { rel: 'apple-touch-icon', sizes: '720x720', href: '/apple-touch-icon.png' },
];

// Only used by the app shell (__spa-fallback.html), which CloudFront serves for /invite/*.
// Every page has its own meta, which replaces this.
export const meta = () =>
  buildMeta({
    title: "You're invited to GatherrGo",
    description: 'Open this invite in GatherrGo.',
    noIndex: true,
  });

/** The HTML document around every page. */
export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        {/* Must stay above every stylesheet and script. */}
        <script dangerouslySetInnerHTML={{ __html: SELF_HEALING_RELOAD }} />
        <Meta />
        <Links />
        <meta name="theme-color" content="#009788" />
        <meta name="application-name" content="GatherrGo" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="GatherrGo" />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// On navigation, go to the top of the page, or to the #section named in the link. The browser
// handles the first load itself, so a visitor who scrolled before hydration isn't moved.
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  const firstKey = React.useRef(key);
  const navigated = React.useRef(false);
  if (key !== firstKey.current) navigated.current = true;

  React.useEffect(() => {
    if (navigated.current && !hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  // Depends on key so clicking the same #link again scrolls again.
  React.useEffect(() => {
    if (navigated.current && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash, key]);

  return null;
}

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

export default function App() {
  return (
    <Providers>
      <ScrollManager />
      <SiteLayout>
        <Outlet />
      </SiteLayout>
    </Providers>
  );
}

export function HydrateFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white text-[#666] text-sm">Loading…</div>
  );
}

export function ErrorBoundary() {
  return (
    <Providers>
      <SiteLayout>
        <PageLoadError />
      </SiteLayout>
    </Providers>
  );
}
