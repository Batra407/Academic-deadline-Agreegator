import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#0A0A0C] text-[#F5F5F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-[16px] bg-[#131318] border border-white/[0.08] p-6 text-center space-y-4">
            <div className="w-11 h-11 rounded-[12px] bg-[#F0616D]/15 border border-[#F0616D]/30 text-[#F0616D] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="text-base font-display font-semibold">Something went wrong</h1>
              <p className="text-xs text-[#92949C] mt-1">{this.state.message}</p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-gradient-to-r from-[#F5C044] to-[#E8A94C] text-[#0A0A0C] text-xs font-semibold"
            >
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

