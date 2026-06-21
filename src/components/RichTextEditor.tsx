/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import { 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  Heading1, 
  Heading2, 
  Type, 
  Image, 
  Link, 
  Trash2, 
  Code,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isLocalUpdate = useRef(false);

  // Synchronize internal DOM html with the external value prop
  useEffect(() => {
    if (editorRef.current) {
      if (isLocalUpdate.current) {
        isLocalUpdate.current = false;
        return;
      }
      if (editorRef.current.innerHTML !== (value || '')) {
        editorRef.current.innerHTML = value || '';
      }
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      isLocalUpdate.current = true;
      onChange(html === '<br>' ? '' : html);
    }
  };

  const executeCommand = (command: string, arg: string = '') => {
    document.execCommand(command, false, arg);
    handleInput();
    if (editorRef.current) {
      editorRef.current.focus();
    }
  };

  const promptLink = () => {
    const url = prompt('Masukkan URL Link:');
    if (url) {
      executeCommand('createLink', url);
    }
  };

  const promptImage = () => {
    const url = prompt('Masukkan URL Gambar:');
    if (url) {
      // Use direct HTML injection to preserve Unimar clean image styles
      const imgHtml = `<img src="${url}" alt="Embed" class="max-w-full rounded-2xl my-3 border border-slate-200 shadow-3xs hover:scale-[1.01] transition-all object-cover" />`;
      executeCommand('insertHTML', imgHtml);
    }
  };

  const clearFormatting = () => {
    executeCommand('removeFormat');
    executeCommand('formatBlock', '<p>');
  };

  return (
    <div className="border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500/25 focus-within:border-emerald-600 transition-all bg-white shadow-3xs relative">
      {/* Visual Editor Toolbar */}
      <div className="bg-slate-50 border-b border-slate-200 p-2 sm:p-2.5 flex flex-wrap gap-1.5 items-center select-none sticky top-0 z-10">
        
        {/* Font Formats */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('bold')}
          title="Tebal (Bold)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <Bold className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('italic')}
          title="Miring (Italic)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <Italic className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('underline')}
          title="Garis Bawah (Underline)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <Underline className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-slate-350/50 mx-1" />

        {/* Headers and Blocks */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('formatBlock', '<h2>')}
          title="Heading Besar (H2)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <Heading1 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('formatBlock', '<h3>')}
          title="Heading Kecil (H3)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <Heading2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('formatBlock', '<p>')}
          title="Paragraf Biasa"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <Type className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-slate-350/50 mx-1" />

        {/* Lists */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('insertUnorderedList')}
          title="Bullet List"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <List className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('insertOrderedList')}
          title="Numbered List"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <ListOrdered className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-slate-350/50 mx-1" />

        {/* Alignment */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('justifyLeft')}
          title="Rata Kiri (Align Left)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <AlignLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('justifyCenter')}
          title="Rata Tengah (Align Center)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <AlignCenter className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('justifyRight')}
          title="Rata Kanan (Align Right)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <AlignRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => executeCommand('justifyFull')}
          title="Rata Kiri Kanan (Justify)"
          className="p-1.5 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
        >
          <AlignJustify className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-slate-350/50 mx-1" />

        {/* Link and Image Embeds */}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={promptLink}
          title="Tambah Link"
          className="p-1.5 rounded-lg text-slate-700 hover:text-blue-600 hover:bg-blue-50 active:scale-95 transition cursor-pointer"
        >
          <Link className="w-4 h-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={promptImage}
          title="Tambah Gambar"
          className="p-1.5 rounded-lg text-slate-700 hover:text-emerald-600 hover:bg-emerald-50 active:scale-95 transition cursor-pointer"
        >
          <Image className="w-4 h-4" />
        </button>

        <div className="h-4 w-[1px] bg-slate-350/50 mx-1-grow" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={clearFormatting}
          title="Hapus Format"
          className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-50 active:scale-95 transition ml-auto cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>

      </div>

      {/* Styled Canvas Area */}
      <div 
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        className="rich-text-editor-canvas p-4 min-h-[180px] max-h-[350px] overflow-y-auto text-xs sm:text-sm text-slate-800 leading-relaxed font-normal focus:outline-none prose max-w-none bg-white font-sans scrollbar-clean pr-2"
        style={{ minHeight: '180px' }}
      />
      
      {!value && placeholder && (
        <div className="absolute top-[52px] left-[17px] text-xs font-normal text-slate-400 pointer-events-none select-none">
          {placeholder}
        </div>
      )}
    </div>
  );
}
