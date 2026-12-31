/**
 * Store and video links come from build-time env vars (GitHub repository variables, see
 * frontend-deploy.yml). An unset variable arrives as '' and hides the matching button.
 */
const fromEnv = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

export const APP_STORE_URL = fromEnv(import.meta.env.VITE_APP_STORE_URL);
export const PLAY_STORE_URL = fromEnv(import.meta.env.VITE_PLAY_STORE_URL);
export const DEMO_VIDEO_URL = fromEnv(import.meta.env.VITE_DEMO_VIDEO_URL);
export const HAS_STORE_LINK = Boolean(APP_STORE_URL || PLAY_STORE_URL);

/** Every "Get Started" link points here: store badges, or the notify-me form until a store is live. */
export const DOWNLOAD_PATH = '/#download';
