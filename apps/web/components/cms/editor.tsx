'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import type { JSONContent } from '@tiptap/core';
import { useState } from 'react';
import { cmsExtensions } from '@/lib/cms/extensions';
import { searchLinkTargets } from '@/lib/cms/actions';
import { cn } from '@/lib/cn';

const btn = 'rounded px-2 py-1 text-sm hover:bg-fd-accent';
const active = 'bg-fd-accent text-fd-accent-foreground';

export function ArticleEditor({ initial }: { initial?: JSONContent | null }) {
  const [json, setJson] = useState<string>(initial ? JSON.stringify(initial) : '');
  const [picker, setPicker] = useState(false);
  const [results, setResults] = useState<{ label: string; href: string }[]>([]);

  const editor = useEditor({
    extensions: cmsExtensions,
    content: initial ?? '',
    immediatelyRender: false,
    editorProps: { attributes: { class: 'prose max-w-none min-h-[300px] focus:outline-none' } },
    onUpdate: ({ editor }) => setJson(JSON.stringify(editor.getJSON())),
  });

  if (!editor) return <div className="h-64 animate-pulse rounded-md border bg-fd-muted" />;

  const insertLink = () => {
    const url = prompt('Link URL');
    if (url) editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };
  const insertImage = () => {
    const url = prompt('Image URL');
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  return (
    <div className="rounded-md border">
      <input type="hidden" name="contentJson" value={json} />
      <div className="flex flex-wrap items-center gap-1 border-b p-2">
        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={cn(btn, editor.isActive('bold') && active)}><strong>B</strong></button>
        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={cn(btn, editor.isActive('italic') && active)}><em>I</em></button>
        <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} className={cn(btn, editor.isActive('strike') && active)}>S</button>
        <span className="mx-1 h-5 w-px bg-fd-border" />
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={cn(btn, editor.isActive('heading', { level: 2 }) && active)}>H2</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={cn(btn, editor.isActive('heading', { level: 3 }) && active)}>H3</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={cn(btn, editor.isActive('bulletList') && active)}>• List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={cn(btn, editor.isActive('orderedList') && active)}>1. List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={cn(btn, editor.isActive('blockquote') && active)}>❝</button>
        <button type="button" onClick={() => editor.chain().focus().toggleCodeBlock().run()} className={cn(btn, editor.isActive('codeBlock') && active)}>{'</>'}</button>
        <span className="mx-1 h-5 w-px bg-fd-border" />
        <button type="button" onClick={insertLink} className={btn}>Link</button>
        <button type="button" onClick={insertImage} className={btn}>Image</button>
        <button
          type="button"
          className={btn}
          onClick={async () => {
            setPicker(true);
            const q = prompt('Search names/articles to link');
            if (!q) { setPicker(false); return; }
            setResults(await searchLinkTargets(q));
          }}
        >
          Internal link
        </button>
      </div>

      {picker && results.length > 0 && (
        <div className="flex flex-wrap gap-2 border-b bg-fd-card p-2">
          {results.map((r) => (
            <button
              key={r.href}
              type="button"
              className="rounded-full border px-2 py-1 text-xs hover:bg-fd-accent"
              onClick={() => {
                editor.chain().focus().extendMarkRange('link').setLink({ href: r.href }).run();
                setPicker(false);
                setResults([]);
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      )}

      <EditorContent editor={editor} className="p-4" />
    </div>
  );
}
