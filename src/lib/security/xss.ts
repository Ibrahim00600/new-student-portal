/**
 * XSS (Cross-Site Scripting) Prevention Utilities
 *
 * Provides comprehensive protection against XSS attacks by sanitizing
 * and escaping user-generated content.
 */

import { escapeHtml, sanitizeHtml, stripHtmlTags } from '../validation/sanitize';

/**
 * XSS protection levels
 */
export enum XssProtectionLevel {
  STRICT = 'STRICT', // Remove all HTML
  MODERATE = 'MODERATE', // Allow safe HTML tags
  BASIC = 'BASIC', // Only escape HTML entities
}

/**
 * Safe HTML tags that can be allowed in moderate mode
 */
const SAFE_HTML_TAGS = [
  'p',
  'br',
  'strong',
  'em',
  'u',
  'b',
  'i',
  'ul',
  'ol',
  'li',
  'a',
  'span',
  'div',
];

/**
 * Safe HTML attributes for allowed tags
 */
const SAFE_ATTRIBUTES: Record<string, string[]> = {
  a: ['href', 'title', 'target'],
  span: ['class'],
  div: ['class'],
};

/**
 * Sanitize content with specified protection level
 *
 * @param content - Content to sanitize
 * @param level - Protection level
 * @returns Sanitized content
 */
export function sanitizeContent(
  content: string,
  level: XssProtectionLevel = XssProtectionLevel.STRICT
): string {
  if (!content) return '';

  switch (level) {
    case XssProtectionLevel.STRICT:
      return escapeHtml(stripHtmlTags(content));

    case XssProtectionLevel.MODERATE:
      return sanitizeHtmlModerate(content);

    case XssProtectionLevel.BASIC:
      return escapeHtml(content);

    default:
      return escapeHtml(stripHtmlTags(content));
  }
}

/**
 * Sanitize HTML with moderate protection (allow safe tags)
 *
 * @param html - HTML content
 * @returns Sanitized HTML
 */
function sanitizeHtmlModerate(html: string): string {
  // First, use basic sanitization
  let sanitized = sanitizeHtml(html);

  // Remove all tags except safe ones
  sanitized = sanitized.replace(/<(\/?[a-z][a-z0-9]*)\b[^>]*>/gi, (match, tag) => {
    const tagName = tag.replace('/', '').toLowerCase();

    if (!SAFE_HTML_TAGS.includes(tagName)) {
      return '';
    }

    // If closing tag, allow it
    if (tag.startsWith('/')) {
      return `<${tag}>`;
    }

    // For opening tags, sanitize attributes
    return sanitizeTagAttributes(match, tagName);
  });

  return sanitized;
}

/**
 * Sanitize attributes of an HTML tag
 *
 * @param tag - Full tag string
 * @param tagName - Tag name
 * @returns Sanitized tag
 */
function sanitizeTagAttributes(tag: string, tagName: string): string {
  const allowedAttrs = SAFE_ATTRIBUTES[tagName] || [];

  if (allowedAttrs.length === 0) {
    return `<${tagName}>`;
  }

  // Extract and sanitize attributes
  const attrRegex = /\s+([a-z-]+)\s*=\s*["']([^"']*)["']/gi;
  const matches = [...tag.matchAll(attrRegex)];

  const sanitizedAttrs = matches
    .filter(([, attrName]) => allowedAttrs.includes(attrName.toLowerCase()))
    .map(([, attrName, attrValue]) => {
      const sanitizedValue = sanitizeAttributeValue(attrName, attrValue);
      return `${attrName}="${sanitizedValue}"`;
    })
    .join(' ');

  return sanitizedAttrs ? `<${tagName} ${sanitizedAttrs}>` : `<${tagName}>`;
}

/**
 * Sanitize attribute value
 *
 * @param attrName - Attribute name
 * @param attrValue - Attribute value
 * @returns Sanitized value
 */
function sanitizeAttributeValue(attrName: string, attrValue: string): string {
  // For href attributes, check for dangerous protocols
  if (attrName === 'href') {
    if (/^(javascript|data|vbscript):/i.test(attrValue)) {
      return '#';
    }
    // Only allow http, https, mailto, tel, and relative URLs
    if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(attrValue)) {
      return '#';
    }
  }

  // For target attribute, only allow safe values
  if (attrName === 'target') {
    return ['_blank', '_self', '_parent', '_top'].includes(attrValue)
      ? attrValue
      : '_self';
  }

  // Escape the value
  return escapeHtml(attrValue);
}

/**
 * Sanitize user content for display in React
 *
 * @param content - User content
 * @returns Object safe for dangerouslySetInnerHTML
 */
export function sanitizeForReact(content: string): { __html: string } {
  return {
    __html: sanitizeContent(content, XssProtectionLevel.MODERATE),
  };
}

/**
 * Create Content Security Policy directives
 *
 * @returns CSP header value
 */
export function generateCSP(): string {
  const directives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://vercel.live",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https: blob:",
    "font-src 'self' data:",
    "connect-src 'self' https://vercel.live wss://ws-us3.pusher.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ];

  return directives.join('; ');
}

/**
 * Create a nonce for inline scripts (for CSP)
 *
 * @returns Random nonce string
 */
export function generateNonce(): string {
  const crypto = require('crypto');
  return crypto.randomBytes(16).toString('base64');
}

/**
 * Validate and sanitize rich text content
 * Useful for text editors like TinyMCE or CKEditor
 *
 * @param richText - Rich text content
 * @returns Sanitized rich text
 */
export function sanitizeRichText(richText: string): string {
  if (!richText) return '';

  // Use moderate protection to allow formatting
  let sanitized = sanitizeContent(richText, XssProtectionLevel.MODERATE);

  // Additional sanitization for rich text
  // Remove style attributes that could be used for attacks
  sanitized = sanitized.replace(/\s*style\s*=\s*["'][^"']*["']/gi, '');

  // Remove class attributes that aren't in our whitelist
  sanitized = sanitized.replace(/\s*class\s*=\s*["'][^"']*["']/gi, '');

  return sanitized;
}

/**
 * Sanitize URL parameter
 *
 * @param param - URL parameter value
 * @returns Sanitized parameter
 */
export function sanitizeUrlParam(param: string): string {
  if (!param) return '';

  // Remove any HTML
  let sanitized = stripHtmlTags(param);

  // Remove potential XSS vectors
  sanitized = sanitized.replace(/[<>'"]/g, '');

  // Decode and re-encode to prevent double encoding attacks
  try {
    sanitized = decodeURIComponent(sanitized);
    sanitized = encodeURIComponent(sanitized);
  } catch (error) {
    // If decoding fails, just escape the value
    sanitized = escapeHtml(sanitized);
  }

  return sanitized;
}

/**
 * Sanitize JSON data for safe embedding in HTML
 *
 * @param data - JSON data
 * @returns Safe JSON string
 */
export function sanitizeJsonForHtml<T>(data: T): string {
  const json = JSON.stringify(data);

  // Escape characters that could break out of script tags
  return json
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/'/g, '\\u0027')
    .replace(/"/g, '\\u0022');
}

/**
 * Safe wrapper for rendering user content in React
 * Use this instead of dangerouslySetInnerHTML when possible
 *
 * @param content - User content
 * @param level - Protection level
 * @returns Safe content for rendering
 */
export function renderSafeContent(
  content: string,
  level: XssProtectionLevel = XssProtectionLevel.STRICT
): string {
  return sanitizeContent(content, level);
}

/**
 * Validate that content doesn't contain XSS vectors
 *
 * @param content - Content to validate
 * @returns Validation result
 */
export function validateNoXss(content: string): {
  isValid: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  if (!content) {
    return { isValid: true, issues: [] };
  }

  // Check for script tags
  if (/<script/i.test(content)) {
    issues.push('Contains script tags');
  }

  // Check for event handlers
  if (/\son\w+\s*=/i.test(content)) {
    issues.push('Contains event handlers');
  }

  // Check for javascript: protocol
  if (/javascript:/i.test(content)) {
    issues.push('Contains javascript: protocol');
  }

  // Check for data: protocol
  if (/data:text\/html/i.test(content)) {
    issues.push('Contains data:text/html protocol');
  }

  // Check for iframe tags
  if (/<iframe/i.test(content)) {
    issues.push('Contains iframe tags');
  }

  return {
    isValid: issues.length === 0,
    issues,
  };
}

/**
 * Log XSS attempt
 *
 * @param content - Content that triggered XSS detection
 * @param context - Context where XSS was detected
 */
export function logXssAttempt(content: string, context: string): void {
  console.warn('[XSS Detection]', {
    context,
    contentPreview: content.substring(0, 100),
    timestamp: new Date().toISOString(),
  });

  // In production, send to security monitoring service
  // Example: sendToSecurityMonitoring({ type: 'XSS_ATTEMPT', context, content });
}

/**
 * Middleware helper to sanitize request body
 *
 * @param body - Request body
 * @param level - Protection level
 * @returns Sanitized body
 */
export function sanitizeRequestBody<T extends Record<string, unknown>>(
  body: T,
  level: XssProtectionLevel = XssProtectionLevel.STRICT
): T {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(body)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeContent(value, level);
    } else if (Array.isArray(value)) {
      sanitized[key] = value.map((item) =>
        typeof item === 'string' ? sanitizeContent(item, level) : item
      );
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeRequestBody(
        value as Record<string, unknown>,
        level
      );
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized as T;
}
