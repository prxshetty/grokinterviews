'use client';

import { usePathname } from 'next/navigation';
import { DOMAIN_OPTIONS } from '@/config/domain.constants';
import DomainWorkspace from './DomainWorkspace';

const DEFAULT_DOMAIN = DOMAIN_OPTIONS[0]?.id ?? 'ai';

/**
 * Keeps the workspace mounted across domain routes so switching domains only
 * swaps data, not the whole page shell. Lives in the /topics layout.
 */
export default function DomainWorkspaceHost() {
  const pathname = usePathname();
  const domain = pathname?.match(/^\/topics\/([^/]+)/)?.[1] ?? DEFAULT_DOMAIN;

  return <DomainWorkspace domain={domain} />;
}
