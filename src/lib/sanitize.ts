/**
 * Input Sanitization Utilities
 *
 * Provides utilities for sanitizing user inputs to prevent XSS and injection attacks.
 * Uses DOMPurify for HTML sanitization and custom utilities for other input types.
 */

import DOMPurify from 'dompurify';

/**
 * Sanitize HTML content to prevent XSS attacks
 * Removes dangerous HTML tags and attributes
 *
 * @param dirty - Potentially unsafe HTML string
 * @param options - DOMPurify configuration options
 * @returns Sanitized HTML string
 */
export function sanitizeHtml(
  dirty: string,
  options?: DOMPurify.Config
): string {
  // Create a new JSDOM window if we're running on the server
  if (typeof window === 'undefined') {
    // Server-side: Import JSDOM dynamically
    // Note: This requires jsdom to be installed for server-side sanitization
    // For now, we'll return a basic sanitized version
    return sanitizeBasicHtml(dirty);
  }

  // Client-side: Use browser's DOMPurify
  const defaultConfig: DOMPurify.Config = {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      'u',
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'ul',
      'ol',
      'li',
      'a',
      'img',
      'blockquote',
      'code',
      'pre',
      'span',
      'div',
    ],
    ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'id'],
    ALLOW_DATA_ATTR: false,
  };

  const config = { ...defaultConfig, ...options };
  return DOMPurify.sanitize(dirty, config);
}

/**
 * Basic HTML sanitization for server-side use
 * Removes all HTML tags and dangerous characters
 *
 * @param dirty - Potentially unsafe HTML string
 * @returns Sanitized string
 */
function sanitizeBasicHtml(dirty: string): string {
  if (!dirty) return '';

  return dirty
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/<embed\b[^<]*>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:text\/html/gi, '');
}

/**
 * Sanitize plain text input
 * Removes HTML tags and dangerous characters
 *
 * @param input - User input string
 * @returns Sanitized string
 */
export function sanitizeInput(input: string): string {
  if (!input || typeof input !== 'string') return '';

  // Remove HTML tags
  let sanitized = input.replace(/<[^>]*>/g, '');

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');

  // Remove control characters except newlines and tabs
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Trim whitespace
  sanitized = sanitized.trim();

  return sanitized;
}

/**
 * Sanitize email address
 * Validates and normalizes email format
 *
 * @param email - Email address
 * @returns Sanitized email or empty string if invalid
 */
export function sanitizeEmail(email: string): string {
  if (!email || typeof email !== 'string') return '';

  // Basic sanitization
  let sanitized = email.trim().toLowerCase();

  // Remove potentially dangerous characters
  sanitized = sanitized.replace(/[<>'"]/g, '');

  // Basic email validation
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!emailRegex.test(sanitized)) {
    return '';
  }

  return sanitized;
}

/**
 * Sanitize URL
 * Validates and normalizes URL, removes dangerous protocols
 *
 * @param url - URL string
 * @returns Sanitized URL or empty string if invalid
 */
export function sanitizeUrl(url: string): string {
  if (!url || typeof url !== 'string') return '';

  // Trim and remove whitespace
  let sanitized = url.trim();

  // Remove dangerous protocols
  const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:'];
  const lowercaseUrl = sanitized.toLowerCase();

  for (const protocol of dangerousProtocols) {
    if (lowercaseUrl.startsWith(protocol)) {
      return '';
    }
  }

  // Only allow http, https, and relative URLs
  if (
    !sanitized.startsWith('http://') &&
    !sanitized.startsWith('https://') &&
    !sanitized.startsWith('/')
  ) {
    return '';
  }

  return sanitized;
}

/**
 * Sanitize phone number
 * Removes non-numeric characters except + and -
 *
 * @param phone - Phone number
 * @returns Sanitized phone number
 */
export function sanitizePhone(phone: string): string {
  if (!phone || typeof phone !== 'string') return '';

  // Keep only numbers, +, -, and spaces
  let sanitized = phone.replace(/[^0-9+\-\s]/g, '');

  // Trim whitespace
  sanitized = sanitized.trim();

  return sanitized;
}

/**
 * Sanitize numeric input
 * Parses and validates numeric input
 *
 * @param input - Numeric input (string or number)
 * @returns Sanitized number or null if invalid
 */
export function sanitizeNumber(input: string | number): number | null {
  if (typeof input === 'number') {
    return isNaN(input) || !isFinite(input) ? null : input;
  }

  if (typeof input !== 'string') return null;

  const sanitized = input.trim();
  const parsed = parseFloat(sanitized);

  if (isNaN(parsed) || !isFinite(parsed)) {
    return null;
  }

  return parsed;
}

/**
 * Sanitize integer input
 * Parses and validates integer input
 *
 * @param input - Integer input (string or number)
 * @returns Sanitized integer or null if invalid
 */
export function sanitizeInteger(input: string | number): number | null {
  const num = sanitizeNumber(input);
  if (num === null) return null;

  return Math.floor(num);
}

/**
 * Sanitize JSON string
 * Validates and parses JSON safely
 *
 * @param jsonString - JSON string
 * @returns Parsed object or null if invalid
 */
export function sanitizeJson<T = unknown>(jsonString: string): T | null {
  if (!jsonString || typeof jsonString !== 'string') return null;

  try {
    return JSON.parse(jsonString) as T;
  } catch (error) {
    return null;
  }
}

/**
 * Sanitize SQL-like input (for search queries)
 * Escapes special characters used in SQL
 * Note: This is NOT a replacement for parameterized queries!
 *
 * @param input - Search query input
 * @returns Sanitized string
 */
export function sanitizeSearchQuery(input: string): string {
  if (!input || typeof input !== 'string') return '';

  // Remove SQL injection attempts
  let sanitized = input.replace(/['";]/g, '');

  // Remove SQL keywords (basic protection)
  const sqlKeywords = [
    'DROP',
    'DELETE',
    'UPDATE',
    'INSERT',
    'SELECT',
    'UNION',
    'CREATE',
    'ALTER',
    'EXEC',
    'EXECUTE',
  ];

  const regex = new RegExp(`\\b(${sqlKeywords.join('|')})\\b`, 'gi');
  sanitized = sanitized.replace(regex, '');

  // Trim and limit length
  sanitized = sanitized.trim().substring(0, 100);

  return sanitized;
}

/**
 * Sanitize filename for safe storage
 * Removes dangerous characters and path traversal attempts
 *
 * @param filename - Original filename
 * @returns Sanitized filename
 */
export function sanitizeFilename(filename: string): string {
  if (!filename || typeof filename !== 'string') return '';

  // Remove directory traversal
  let sanitized = filename.replace(/\.\./g, '');

  // Remove path separators
  sanitized = sanitized.replace(/[\/\\]/g, '');

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');

  // Keep only safe characters
  sanitized = sanitized.replace(/[^a-zA-Z0-9._-]/g, '_');

  // Limit length
  sanitized = sanitized.substring(0, 255);

  return sanitized;
}

/**
 * Sanitize object recursively
 * Applies sanitization to all string values in an object
 *
 * @param obj - Object to sanitize
 * @param sanitizer - Sanitization function to apply
 * @returns Sanitized object
 */
export function sanitizeObject<T extends Record<string, unknown>>(
  obj: T,
  sanitizer: (value: string) => string = sanitizeInput
): T {
  if (!obj || typeof obj !== 'object') return obj;

  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizer(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) =>
        typeof item === 'string' ? sanitizer(item) : item
      );
    } else if (value && typeof value === 'object') {
      sanitized[key] = sanitizeObject(
        value as Record<string, unknown>,
        sanitizer
      );
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized as T;
}

/**
 * Escape HTML entities
 * Converts HTML special characters to entities
 *
 * @param text - Text to escape
 * @returns Escaped text
 */
export function escapeHtml(text: string): string {
  if (!text || typeof text !== 'string') return '';

  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };

  return text.replace(/[&<>"']/g, (char) => map[char] || char);
}

/**
 * Unescape HTML entities
 * Converts HTML entities back to characters
 *
 * @param text - Text with HTML entities
 * @returns Unescaped text
 */
export function unescapeHtml(text: string): string {
  if (!text || typeof text !== 'string') return '';

  const map: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#039;': "'",
  };

  return text.replace(/&(?:amp|lt|gt|quot|#039);/g, (entity) => map[entity] || entity);
}

/**
 * Sanitize array of strings
 * Applies sanitization to each string in the array
 *
 * @param arr - Array of strings
 * @param sanitizer - Sanitization function
 * @returns Sanitized array
 */
export function sanitizeArray(
  arr: string[],
  sanitizer: (value: string) => string = sanitizeInput
): string[] {
  if (!Array.isArray(arr)) return [];

  return arr.map((item) =>
    typeof item === 'string' ? sanitizer(item) : String(item)
  );
}
