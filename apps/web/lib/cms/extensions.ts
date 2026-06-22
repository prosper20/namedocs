import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import type { Extensions } from '@tiptap/core';

/** Shared extension set — MUST be identical on the editor (client) and the
 *  server HTML renderer so stored JSON renders consistently. */
export const cmsExtensions: Extensions = [
  StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
  Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: 'noopener' } }),
  Image.configure({ inline: false }),
];
