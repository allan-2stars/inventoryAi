// In-memory rate limiter (per IP, not persisted — resets on server restart)
const requestCounts = new Map<string, { count: number; resetAt: number }>();

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetIn: number; // seconds
}

export function rateLimit(
  key: string,
  maxRequests: number = 30,
  windowSeconds: number = 60
): RateLimitResult {
  const now = Date.now();
  const entry = requestCounts.get(key);

  if (!entry || now > entry.resetAt) {
    requestCounts.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: maxRequests - 1, resetIn: windowSeconds };
  }

  entry.count++;
  if (entry.count > maxRequests) {
    const resetIn = Math.ceil((entry.resetAt - now) / 1000);
    return { allowed: false, remaining: 0, resetIn };
  }

  const resetIn = Math.ceil((entry.resetAt - now) / 1000);
  return { allowed: true, remaining: maxRequests - entry.count, resetIn };
}

/**
 * Sanitize a string for safe HTML/text output (XSS prevention).
 * Strips HTML tags from user input.
 */
export function sanitize(input: string): string {
  return input
    .replace(/[<]/g, '&lt;')
    .replace(/[>]/g, '&gt;')
    .replace(/&lt;script&gt;/gi, '')
    .replace(/&lt;\/script&gt;/gi, '');
}

/**
 * Validate and sanitize a text field. Returns trimmed, sanitized string.
 */
export function validateText(input: unknown, maxLength: number = 500): string | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim().slice(0, maxLength);
  if (trimmed.length === 0) return null;
  return sanitize(trimmed);
}

/**
 * Validate a number field. Returns the number or null.
 */
export function validateNumber(input: unknown, min: number = 0, max: number = 99999999): number | null {
  const num = typeof input === 'number' ? input : parseInt(String(input), 10);
  if (isNaN(num)) return null;
  return Math.min(max, Math.max(min, Math.round(num)));
}

/**
 * Validate an array of strings. Returns sanitized array or null.
 */
export function validateStringArray(input: unknown): string[] | null {
  if (!Array.isArray(input)) return null;
  return input
    .filter(item => typeof item === 'string')
    .map(item => sanitize(item.trim().slice(0, 100)))
    .filter(item => item.length > 0);
}
