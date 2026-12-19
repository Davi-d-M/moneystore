const AUTH_RETURN_ORIGIN = 'https://auth-return.apexmarkets.invalid';

export function getSafeAuthReturnPath(value: string | string[] | undefined) {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (candidate === '/profile') return candidate;
  if (!candidate?.startsWith('/') || candidate.startsWith('//')) return undefined;

  try {
    const target = new URL(candidate, AUTH_RETURN_ORIGIN);
    if (target.origin !== AUTH_RETURN_ORIGIN || target.pathname !== '/merchant/onboarding') return undefined;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return undefined;
  }
}
