export function normalizeDeliveryWindow(value: unknown): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') {
    throw new Error('Delivery estimates must be text.');
  }

  const normalized = value.trim();
  if (!normalized) return undefined;
  if (normalized.length > 80 || /[\u0000-\u001f\u007f]/.test(normalized)) {
    throw new Error('Keep delivery estimates to one line of 80 characters or fewer.');
  }

  return normalized;
}
