/**
 * Accept only same-origin, root-relative navigation targets.
 * Reject protocol-relative URLs, backslashes and control characters before
 * parsing so browser URL normalization cannot turn an external URL into a
 * trusted redirect.
 */
export function safeInternalRedirect(
  candidate: string | null | undefined,
  fallback = "/"
): string {
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return fallback;
  }

  if (candidate.includes("\\") || /[\u0000-\u001f\u007f]/.test(candidate)) {
    return fallback;
  }

  try {
    const base = "https://cravio.invalid";
    const parsed = new URL(candidate, base);
    if (parsed.origin !== base || parsed.username || parsed.password) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
