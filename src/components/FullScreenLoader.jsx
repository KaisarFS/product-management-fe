import Spinner from './Spinner';

function FullScreenLoader({ message = 'Loading...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">
      <Spinner className="h-10 w-10 text-brand" />
      <p className="text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}

export default FullScreenLoader;
