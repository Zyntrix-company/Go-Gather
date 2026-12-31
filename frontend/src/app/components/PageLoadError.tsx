/** Shown instead of a blank page when a page's code or data could not be loaded (e.g. offline). */
export function PageLoadError() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-slate-700">This page didn't load. Check your connection and try again.</p>
      <button
        onClick={() => window.location.reload()}
        className="px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold transition-colors"
      >
        Reload page
      </button>
    </div>
  );
}
