import React from 'react';

/**
 * Catches a page chunk that failed to load. index.html reloads once on its own; this is what
 * the visitor sees if that didn't help (e.g. offline), instead of a blank page.
 */
export class RouteBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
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
}
