import { Metadata } from 'next';
import TopicsShell from '@/components/topics-workspace/TopicsShell';

export const metadata: Metadata = {
  title: 'Interview Prep',
  description:
    'Browse technical interview domains, sections, topics, and questions with a primary resource and streamed answer for every question.',
};

export default function TopicsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TopicsShell>{children}</TopicsShell>;
}
