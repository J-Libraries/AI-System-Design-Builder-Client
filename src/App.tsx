import { RouterProvider } from 'react-router-dom';
import { Toaster } from 'sonner';
import { router } from './routes';

export default function App() {
  return (
    <>
      <RouterProvider
        router={router}
        fallbackElement={
          <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center">
            Loading application...
          </div>
        }
      />
      <Toaster richColors theme="dark" position="top-right" />
    </>
  );
}
