import { generateHTML } from '@tiptap/html';
import DOMPurify from 'isomorphic-dompurify';
import type { JSONContent } from '@tiptap/core';
import { cmsExtensions } from '@/lib/cms/extensions';

/** Render Tiptap JSON to sanitized HTML on the server (source of truth = JSON). */
export function renderArticleHtml(json: JSONContent | null | undefined): string {
  if (!json) return '';
  const raw = generateHTML(json, cmsExtensions);
  return DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: [
      'p', 'br', 'strong', 'em', 'u', 's', 'code', 'pre', 'blockquote',
      'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'img', 'hr',
    ],
    ALLOWED_ATTR: ['href', 'rel', 'target', 'src', 'alt', 'title'],
  });
}
