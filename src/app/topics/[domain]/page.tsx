import { Suspense } from 'react';
import DomainWorkspace from '@/components/topics-workspace/DomainWorkspace';

interface PageProps {
  params: Promise<{ domain: string }>;
}

function LoadingFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-8">
      <div className="flex flex-col items-center gap-3 text-paper-muted">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-paper-line border-t-paper-ink" />
        <span className="font-mono text-[10px] uppercase tracking-[0.08em]">
          Loading workspace
        </span>
      </div>
    </div>
  );
}

export default async function Page({ params }: PageProps) {
  const { domain } = await params;

  return (
    <Suspense fallback={<LoadingFallback />}>
      <DomainWorkspace key={domain} domain={domain} />
    </Suspense>
  );
}
