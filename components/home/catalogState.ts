export type HomepageCatalogState =
  | { status: 'ready' }
  | { status: 'unconfigured' }
  | { status: 'error'; message: string };

export function getHomepageCatalogState(
  configured: boolean,
  errorMessage?: string | null
): HomepageCatalogState {
  if (!configured) return { status: 'unconfigured' };
  if (errorMessage) return { status: 'error', message: errorMessage };
  return { status: 'ready' };
}
