/**
 * Editorial HTML sanitizer for Onnesha.
 * Strips executable scripts, inline event handlers, dangerous protocols, and unsafe embeds
 * while preserving editorial Tailwind classes, code blocks, tables, callouts, and task lists.
 */
export function sanitizeEditorialHtml(html: string): string {
  if (!html || typeof html !== "string") return "";

  return html
    // Remove dangerous executable/embed tags and their contents
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object\b[^>]*>[\s\S]*?<\/object>/gi, "")
    .replace(/<embed\b[^>]*>/gi, "")
    // Strip inline event handlers (onclick=, onerror=, onload=, etc.)
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    // Neutralize javascript: and vbscript: URLs in href/src/xlink:href
    .replace(
      /(\b(?:href|src|action)\s*=\s*["'])\s*(?:javascript|vbscript):[^"']*(["'])/gi,
      "$1#$2"
    )
    .trim();
}
