import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected issue occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application Error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FCF9F7] text-[#2B1B1E] flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full border border-[#E6D6D3] bg-white p-8 text-center">
            <p className="text-xs tracking-[0.08em] text-[#6B5558] mb-3">Nails by Tee</p>
            <h1 className="font-display text-3xl text-[#2B1B1E] mb-3">
              Something interrupted the studio view
            </h1>
            <p className="text-sm text-[#6B5558] leading-relaxed mb-6">
              Please refresh the page to continue exploring the portfolio and personality quiz.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#6D2433] text-white text-sm font-medium hover:bg-[#561B27] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
