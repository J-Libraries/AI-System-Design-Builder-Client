import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface WorkspaceErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class WorkspaceErrorBoundary extends React.Component<React.PropsWithChildren, WorkspaceErrorBoundaryState> {
  state: WorkspaceErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): WorkspaceErrorBoundaryState {
    return {
      hasError: true,
      message: error.message,
    };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Workspace rendering failure', error, errorInfo);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-900 px-6">
          <div className="max-w-md rounded-xl border border-rose-700 bg-rose-950/20 p-6 text-center">
            <AlertTriangle className="mx-auto mb-3 h-10 w-10 text-rose-300" />
            <h2 className="text-lg font-semibold text-rose-200">Workspace failed to render</h2>
            <p className="mt-2 text-sm text-rose-100">{this.state.message || 'Unexpected UI error.'}</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
