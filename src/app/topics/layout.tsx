import { Suspense } from 'react';
import type { Metadata } from 'next';
import TopicsShell from '@/components/topics-workspace/TopicsShell';
import DomainWorkspaceHost from '@/components/topics-workspace/DomainWorkspaceHost';
import { WorkspacePlaceholder } from '@/components/topics-workspace/WorkspaceSkeletons';

export const metadata: Metadata = {
  title: 'Interview Prep',
  description:
    'Browse technical interview domains, sections, topics, and questions with a primary resource and streamed answer for every question.',
};

function WorkspaceFallback() {
  return (
    <div className="flex min-h-[50vh] flex-1 items-center justify-center p-8">
      <WorkspacePlaceholder
        title="Loading workspace"
        description="Preparing your course navigation."
      />
    </div>
  );
}

export default function TopicsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TopicsShell>
      <Suspense fallback={<WorkspaceFallback />}>
        <DomainWorkspaceHost />
      </Suspense>
      {children}
    </TopicsShell>
  );
}
