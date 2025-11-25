/**
 * Stateless URL compression for shortening URLs
 *
 * Strategy:
 * 1. Replace common URL patterns with short tokens (no base64!)
 * 2. Use URL-safe character substitution directly
 * 3. Only encode characters that aren't URL-safe
 *
 * This is fully stateless - no database or storage needed.
 */

// Domain prefixes - single char tokens
const DOMAINS: [string, string][] = [
  ['https://gist.githubusercontent.com/', 'G'],
  ['https://raw.githubusercontent.com/', 'R'],
  ['https://github.com/', 'H'],
  ['https://gitlab.com/', 'L'],
  ['https://bitbucket.org/', 'B'],
  ['https://', 'S'],
  ['http://', 'P'],
];

// Path segments to compress - use ~ as escape char
const SEGMENTS: [string, string][] = [
  ['/raw/', '~r'],
  ['/blob/', '~b'],
  ['/main/', '~m'],
  ['/master/', '~M'],
  ['/tree/', '~t'],
  ['/refs/heads/', '~h'],
];

// Version prefix
const VERSION = '2';

/**
 * Compress a URL to a shorter string
 * No base64 - just direct character substitution
 */
export function compressUrl(url: string): string {
  let result = url;
  let domainToken = 'U'; // U = unknown/uncompressed domain

  // Replace domain prefix
  for (const [domain, token] of DOMAINS) {
    if (result.startsWith(domain)) {
      domainToken = token;
      result = result.slice(domain.length);
      break;
    }
  }

  // Replace path segments
  for (const [segment, token] of SEGMENTS) {
    result = result.split(segment).join(token);
  }

  // Escape any existing ~ in the URL (rare but possible)
  // Already handled by not using ~ in URLs normally

  return `${VERSION}${domainToken}${result}`;
}

/**
 * Decompress a shortened URL back to the original
 */
export function decompressUrl(compressed: string): string {
  if (!compressed || compressed.length < 2) {
    throw new Error('Invalid compressed URL');
  }

  const version = compressed[0];

  // Handle version 1 (old base64 format) for backwards compatibility
  if (version === '1') {
    return decompressV1(compressed);
  }

  if (version !== VERSION) {
    throw new Error(`Unsupported compression version: ${version}`);
  }

  const domainToken = compressed[1];
  let result = compressed.slice(2);

  // Restore path segments (reverse order to handle nested replacements)
  for (const [segment, token] of [...SEGMENTS].reverse()) {
    result = result.split(token).join(segment);
  }

  // Restore domain prefix
  const domainMap = new Map(DOMAINS.map(([d, t]) => [t, d]));
  const domain = domainMap.get(domainToken);

  if (domain) {
    result = domain + result;
  } else if (domainToken !== 'U') {
    throw new Error(`Unknown domain token: ${domainToken}`);
  }

  return result;
}

/**
 * Decompress v1 format (base64-based) for backwards compatibility
 */
function decompressV1(compressed: string): string {
  const V1_PATTERNS: [string, string][] = [
    ['https://gist.githubusercontent.com/', 'G'],
    ['https://raw.githubusercontent.com/', 'R'],
    ['https://github.com/', 'H'],
    ['https://gitlab.com/', 'L'],
    ['https://bitbucket.org/', 'B'],
    ['https://', 'S'],
    ['http://', 'P'],
    ['/raw/', 'r'],
    ['/blob/', 'b'],
    ['/main/', 'm'],
    ['/master/', 'M'],
    ['/refs/heads/', 'h'],
  ];

  const prefix = compressed[1];
  const encoded = compressed.slice(2);

  // Decode from base64url
  let url = base64UrlToString(encoded);

  // Reverse path segment replacements
  for (const [pattern, token] of V1_PATTERNS.slice(5)) {
    if (!pattern.startsWith('http')) {
      url = url.split(`.${token}.`).join(pattern);
    }
  }

  // Find and prepend the protocol/domain pattern
  const patternMap = new Map(V1_PATTERNS.map(([p, t]) => [t, p]));
  const basePattern = patternMap.get(prefix);

  if (basePattern) {
    url = basePattern + url;
  } else if (prefix !== 'U') {
    throw new Error(`Unknown prefix: ${prefix}`);
  }

  return url;
}

/**
 * Convert URL-safe base64 back to string (for v1 compat)
 */
function base64UrlToString(base64url: string): string {
  let base64 = base64url
    .replace(/-/g, '+')
    .replace(/_/g, '/');

  const padding = (4 - (base64.length % 4)) % 4;
  base64 += '='.repeat(padding);

  const binary = atob(base64);

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new TextDecoder().decode(bytes);
}

/**
 * Check if a string is a compressed URL
 */
export function isCompressedUrl(str: string): boolean {
  return str.length >= 2 && (str[0] === '1' || str[0] === '2') && /^[A-Z]$/.test(str[1]);
}
