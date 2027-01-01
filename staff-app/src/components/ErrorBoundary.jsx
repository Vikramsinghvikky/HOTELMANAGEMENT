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
        <div className="min-h-screen bg-[#0B0D10] text-white flex flex-col items-center justify-center p-6 text-center gap-4">
          <h1 className="text-xl font-bold text-[#E5A93B]">Unexpected Error</h1>
          <p className="text-xs text-stone-400">Please reload the portal.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2 rounded-xl bg-[#E5A93B] text-black text-xs font-bold cursor-pointer"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
