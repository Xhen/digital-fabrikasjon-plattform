'use client'

import { useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'

interface Props {
  name: string
  defaultValue?: string
  placeholder?: string
}

export default function RichTextEditor({ name, defaultValue = '', placeholder }: Props) {
  const [html, setHtml] = useState(defaultValue || '')

  const editor = useEditor({
    extensions: [StarterKit],
    content: defaultValue || '',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setHtml(editor.getHTML())
    },
  })

  const btnClass = (active: boolean) =>
    `px-2 py-1 rounded text-sm font-medium transition-colors ${
      active ? 'bg-[#214C50] text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
    }`

  return (
    <div className="border border-gray-300 rounded overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 border-b border-gray-200 bg-gray-50">
        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
          className={btnClass(editor?.isActive('heading', { level: 1 }) ?? false)}>H1</button>
        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btnClass(editor?.isActive('heading', { level: 2 }) ?? false)}>H2</button>
        <button type="button" onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btnClass(editor?.isActive('heading', { level: 3 }) ?? false)}>H3</button>
        <span className="w-px bg-gray-300 mx-1" />
        <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()}
          className={btnClass(editor?.isActive('bold') ?? false)}><b>B</b></button>
        <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()}
          className={btnClass(editor?.isActive('italic') ?? false)}><i>I</i></button>
        <span className="w-px bg-gray-300 mx-1" />
        <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()}
          className={btnClass(editor?.isActive('bulletList') ?? false)}>• Liste</button>
        <button type="button" onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor?.isActive('orderedList') ?? false)}>1. Liste</button>
        <span className="w-px bg-gray-300 mx-1" />
        <button type="button" onClick={() => editor?.chain().focus().unsetAllMarks().clearNodes().run()}
          className={btnClass(false)}>Fjern format</button>
      </div>

      {/* Editor area */}
      <div className="relative">
        {editor && !editor.getText() && placeholder && (
          <p className="absolute top-3 left-3 text-gray-400 text-sm pointer-events-none select-none">{placeholder}</p>
        )}
        <EditorContent
          editor={editor}
          className="min-h-[120px] px-3 py-2 prose prose-sm max-w-none focus:outline-none [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[120px]"
        />
      </div>

      {/* Hidden input for form submission – synced via onUpdate */}
      <input type="hidden" name={name} value={html} />
    </div>
  )
}
