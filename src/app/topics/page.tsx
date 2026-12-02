import { Suspense } from 'react';
import DomainWorkspace from '@/components/topics-workspace/DomainWorkspace';
import { DOMAIN_OPTIONS } from '@/config/domain.constants';

function PreviewFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-8">
      <div className="flex flex-col items-center gap-3 text-paper-muted">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-paper-line border-t-paper-ink" />
        <span className="font-mono text-[10px] uppercase tracking-[0.08em]">
          Loading preview
        </span>
      </div>
    </div>
  );
}

export default function TopicsPage() {
  const defaultDomain = DOMAIN_OPTIONS[0]?.id ?? 'ai';

  return (
    <Suspense fallback={<PreviewFallback />}>
      <DomainWorkspace key={defaultDomain} domain={defaultDomain} />
    </Suspense>
  );
}
