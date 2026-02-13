import { createBrowserRouter, isRouteErrorResponse, useRouteError } from 'react-router-dom';

function RouteErrorBoundary() {
  const error = useRouteError();
  let message = 'Unexpected route error';

  if (isRouteErrorResponse(error)) {
    message = `${error.status} ${error.statusText}`;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-xl rounded-lg border border-rose-700 bg-rose-950/20 p-5">
        <h1 className="text-lg font-semibold text-rose-200">Route rendering error</h1>
        <p className="mt-2 text-sm text-rose-100">{message}</p>
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    lazy: async () => {
      const module = await import('./pages/CreateDesign');
      return { Component: module.CreateDesign };
    },
    ErrorBoundary: RouteErrorBoundary,
  },
  {
    path: '/workspace/:designId',
    lazy: async () => {
      const module = await import('./pages/Workspace');
      return { Component: module.Workspace };
    },
    ErrorBoundary: RouteErrorBoundary,
  },
  {
    path: '*',
    lazy: async () => {
      const module = await import('./pages/CreateDesign');
      return { Component: module.CreateDesign };
    },
    ErrorBoundary: RouteErrorBoundary,
  }
]);
