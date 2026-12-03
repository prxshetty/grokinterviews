interface PageProps {
  params: Promise<{ domain: string }>;
}

export default async function Page({ params }: PageProps) {
  await params;
  // DomainWorkspaceHost in the /topics layout renders the active domain.
  return null;
}
