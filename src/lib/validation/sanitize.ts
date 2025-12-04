/**
 * Input Sanitization Utilities
 *
 * Provides functions to sanitize and clean user input to prevent
 * XSS attacks, SQL injection, and other security vulnerabilities.
 */

/**
 * Sanitize HTML string by removing potentially dangerous content
 * For full HTML sanitization in the browser, use DOMPurify
 *
 * @param input - HTML string to sanitize
 * @returns Sanitized string
 */
export function sanitizeHtml(input: string): string {
  if (!input) return '';

  // Remove script tags and their content
  let sanitized = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Remove event handlers (onclick, onerror, etc.)
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '');

  // Remove javascript: protocol
  sanitized = sanitized.replace(/javascript:/gi, '');

  // Remove data: protocol (can be used for XSS)
  sanitized = sanitized.replace(/data:text\/html/gi, '');

  // Remove iframe tags
  sanitized = sanitized.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');

  // Remove object and embed tags
  sanitized = sanitized.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '');
  sanitized = sanitized.replace(/<embed\b[^<]*>/gi, '');

  return sanitized.trim();
}

/**
 * Sanitize a general string by removing dangerous characters
 *
 * @param input - String to sanitize
 * @returns Sanitized string
 */
export function sanitizeString(input: string): string {
  if (!input) return '';

  // Remove null bytes
  let sanitized = input.replace(/\0/g, '');

  // Remove control characters except newlines and tabs
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Trim whitespace
  sanitized = sanitized.trim();

  return sanitized;
}

/**
 * Sanitize file name to prevent directory traversal attacks
 *
 * @param fileName - Original file name
 * @returns Safe file name
 */
export function sanitizeFileName(fileName: string): string {
  if (!fileName) return 'unnamed';

  // Remove path separators
  let sanitized = fileName.replace(/[/\\]/g, '');

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');

  // Remove potentially dangerous characters
  sanitized = sanitized.replace(/[<>:"|?*]/g, '');

  // Remove leading/trailing dots and spaces
  sanitized = sanitized.replace(/^[.\s]+|[.\s]+$/g, '');

  // Limit length
  if (sanitized.length > 255) {
    const ext = sanitized.split('.').pop();
    const name = sanitized.substring(0, 255 - (ext ? ext.length + 1 : 0));
    sanitized = ext ? `${name}.${ext}` : name;
  }

  // If empty after sanitization, use default
  return sanitized || 'unnamed';
}

/**
 * Sanitize URL to prevent XSS and open redirects
 *
 * @param url - URL to sanitize
 * @returns Sanitized URL or empty string if invalid
 */
export function sanitizeUrl(url: string): string {
  if (!url) return '';

  const sanitized = url.trim();

  // Check for javascript: protocol
  if (/^javascript:/i.test(sanitized)) {
    return '';
  }

  // Check for data: protocol
  if (/^data:/i.test(sanitized)) {
    return '';
  }

  // Check for vbscript: protocol
  if (/^vbscript:/i.test(sanitized)) {
    return '';
  }

  // Allow only http, https, mailto, tel, and relative URLs
  if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(sanitized)) {
    return '';
  }

  return sanitized;
}

/**
 * Sanitize search query to prevent SQL injection and XSS
 *
 * @param query - Search query
 * @returns Sanitized query
 */
export function sanitizeSearchQuery(query: string): string {
  if (!query) return '';

  // Remove SQL injection attempts
  let sanitized = query.replace(/['";\\]/g, '');

  // Remove special SQL keywords when not used in context
  sanitized = sanitized.replace(/\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b/gi, '');

  // Remove HTML tags
  sanitized = sanitized.replace(/<[^>]*>/g, '');

  // Remove excessive whitespace
  sanitized = sanitized.replace(/\s+/g, ' ');

  // Trim and limit length
  sanitized = sanitized.trim().substring(0, 200);

  return sanitized;
}

/**
 * Escape HTML special characters
 *
 * @param text - Text to escape
 * @returns Escaped text
 */
export function escapeHtml(text: string): string {
  if (!text) return '';

  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };

  return text.replace(/[&<>"'/]/g, (char) => map[char]);
}

/**
 * Unescape HTML entities
 *
 * @param text - Text with HTML entities
 * @returns Unescaped text
 */
export function unescapeHtml(text: string): string {
  if (!text) return '';

  const map: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#x27;': "'",
    '&#x2F;': '/',
  };

  return text.replace(/&(amp|lt|gt|quot|#x27|#x2F);/g, (match) => map[match]);
}

/**
 * Sanitize email address
 *
 * @param email - Email to sanitize
 * @returns Sanitized email or empty string
 */
export function sanitizeEmail(email: string): string {
  if (!email) return '';

  // Basic email sanitization
  let sanitized = email.toLowerCase().trim();

  // Remove any characters that shouldn't be in an email
  sanitized = sanitized.replace(/[^a-z0-9@._+-]/g, '');

  // Simple email validation
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitized)) {
    return '';
  }

  return sanitized;
}

/**
 * Sanitize phone number
 *
 * @param phone - Phone number to sanitize
 * @returns Sanitized phone number
 */
export function sanitizePhone(phone: string): string {
  if (!phone) return '';

  // Remove all non-numeric characters except + at the start
  const sanitized = phone.trim().replace(/[^\d+]/g, '');

  // Ensure + is only at the start
  if (sanitized.includes('+')) {
    const parts = sanitized.split('+');
    return '+' + parts.join('');
  }

  return sanitized;
}

/**
 * Sanitize student ID
 *
 * @param studentId - Student ID to sanitize
 * @returns Sanitized student ID
 */
export function sanitizeStudentId(studentId: string): string {
  if (!studentId) return '';

  // Allow only alphanumeric characters, hyphens, and underscores
  return studentId
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9-_]/g, '')
    .substring(0, 20);
}

/**
 * Sanitize integer input
 *
 * @param value - Value to sanitize
 * @param defaultValue - Default value if sanitization fails
 * @returns Sanitized integer
 */
export function sanitizeInteger(
  value: unknown,
  defaultValue: number = 0
): number {
  if (typeof value === 'number' && Number.isInteger(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = parseInt(value, 10);
    if (!isNaN(parsed)) {
      return parsed;
    }
  }

  return defaultValue;
}

/**
 * Sanitize float input
 *
 * @param value - Value to sanitize
 * @param defaultValue - Default value if sanitization fails
 * @returns Sanitized float
 */
export function sanitizeFloat(
  value: unknown,
  defaultValue: number = 0.0
): number {
  if (typeof value === 'number' && isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    if (!isNaN(parsed) && isFinite(parsed)) {
      return parsed;
    }
  }

  return defaultValue;
}

/**
 * Sanitize boolean input
 *
 * @param value - Value to sanitize
 * @param defaultValue - Default value if sanitization fails
 * @returns Sanitized boolean
 */
export function sanitizeBoolean(
  value: unknown,
  defaultValue: boolean = false
): boolean {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim();
    if (lower === 'true' || lower === '1' || lower === 'yes') {
      return true;
    }
    if (lower === 'false' || lower === '0' || lower === 'no') {
      return false;
    }
  }

  if (typeof value === 'number') {
    return value !== 0;
  }

  return defaultValue;
}

/**
 * Sanitize array input
 *
 * @param value - Value to sanitize
 * @param sanitizer - Function to sanitize each element
 * @returns Sanitized array
 */
export function sanitizeArray<T>(
  value: unknown,
  sanitizer: (item: unknown) => T
): T[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map(sanitizer).filter((item) => item !== null && item !== undefined);
}

/**
 * Sanitize JSON input
 *
 * @param value - JSON string to sanitize
 * @returns Parsed and sanitized object or null
 */
export function sanitizeJson<T = unknown>(value: string): T | null {
  if (!value || typeof value !== 'string') {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch (error) {
    console.error('[Sanitize] Invalid JSON:', error);
    return null;
  }
}

/**
 * Strip HTML tags from string
 *
 * @param html - HTML string
 * @returns Plain text
 */
export function stripHtmlTags(html: string): string {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '').trim();
}

/**
 * Sanitize markdown input (remove potentially dangerous HTML)
 *
 * @param markdown - Markdown string
 * @returns Sanitized markdown
 */
export function sanitizeMarkdown(markdown: string): string {
  if (!markdown) return '';

  // Remove script tags
  let sanitized = markdown.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Remove event handlers in HTML tags within markdown
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');

  // Remove javascript: links
  sanitized = sanitized.replace(/\[([^\]]+)\]\(javascript:[^)]*\)/gi, '[$1](#)');

  return sanitized.trim();
}

/**
 * Sanitize user content for safe display
 * Combines multiple sanitization methods
 *
 * @param content - User-generated content
 * @param allowHtml - Whether to allow HTML (default: false)
 * @returns Sanitized content
 */
export function sanitizeUserContent(
  content: string,
  allowHtml: boolean = false
): string {
  if (!content) return '';

  if (allowHtml) {
    return sanitizeHtml(content);
  }

  return escapeHtml(sanitizeString(content));
}

/**
 * Deep sanitize an object recursively
 *
 * @param obj - Object to sanitize
 * @returns Sanitized object
 */
export function deepSanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) =>
        typeof item === 'object' && item !== null
          ? deepSanitizeObject(item as Record<string, unknown>)
          : typeof item === 'string'
          ? sanitizeString(item)
          : item
      );
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = deepSanitizeObject(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized as T;
}
