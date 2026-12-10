import { LoadingState } from '@/components/ui/LoadingState';

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <div className="h-1 w-full overflow-hidden bg-brand-light">
        <div className="h-full w-1/3 animate-pulse bg-brand" />
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-16">
        <LoadingState label="Loading HandyNG…" />
      </div>
    </div>
  );
}
