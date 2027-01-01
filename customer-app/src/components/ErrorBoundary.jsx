import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#160808] text-white flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="font-display text-2xl text-[#F1B434] uppercase">
            Something went wrong
          </h1>
          <p className="text-xs text-stone-300 max-w-sm">
            Please reload the page to continue.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-2.5 rounded-full bg-[#F1B434] text-[#160808] text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
