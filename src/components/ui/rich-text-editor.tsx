import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { MathExtension } from "@aarkue/tiptap-math-extension";
import {
  Bold,
  Italic,
  Strikethrough,
  Code,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  Image as ImageIcon,
  Table as TableIcon,
  Trash2,
  Sigma,
  RemoveFormatting,
} from "lucide-react";

export interface RichTextEditorProps {
  value?: string;
  onChange?: (content: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  placeholder?: string;
  height?: number;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  toolbar?: string;
  plugins?: string[] | string;
}

function ToolbarButton({
  onClick,
  active = false,
  disabled = false,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? "bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
      }`}
    >
      {children}
    </button>
  );
}

export function RichTextEditor({
  value = "",
  onChange,
  onBlur,
  onFocus,
  placeholder = "Tulis isi di sini...",
  height = 240,
  disabled = false,
  error = false,
  className = "",
}: RichTextEditorProps) {
  const [isDragging, setIsDragging] = useState(false);

  const insertImageFile = (
    file: File,
    onLoad: (src: string) => void
  ) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onLoad(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image.configure({
        allowBase64: true,
        HTMLAttributes: {
          class: "max-w-full h-auto rounded-lg my-2",
        },
      }),
      Table.configure({
        resizable: true,
        HTMLAttributes: {
          class: "border-collapse table-auto w-full my-2 border border-gray-300",
        },
      }),
      TableRow,
      TableHeader.configure({
        HTMLAttributes: {
          class: "border border-gray-300 bg-gray-100 p-2 font-semibold text-left",
        },
      }),
      TableCell.configure({
        HTMLAttributes: {
          class: "border border-gray-300 p-2",
        },
      }),
      MathExtension.configure({
        evaluation: false,
        addInlineMath: true,
        katexOptions: { throwOnError: false },
      }),
    ],
    content: value || "",
    editable: !disabled,
    editorProps: {
      handleDrop: (view, event, _slice, moved) => {
        if (moved || !event.dataTransfer?.files?.length) return false;
        const imageFiles = Array.from(event.dataTransfer.files).filter((f) =>
          f.type.startsWith("image/")
        );
        if (imageFiles.length === 0) return false;

        event.preventDefault();
        setIsDragging(false);

        const coords = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        });
        const imageNodeType = view.state.schema.nodes.image;
        if (!imageNodeType) return false;

        imageFiles.forEach((file) => {
          insertImageFile(file, (src) => {
            const node = imageNodeType.create({ src });
            const insertPos = coords?.pos ?? view.state.selection.from;
            const tr = view.state.tr.insert(insertPos, node);
            view.dispatch(tr);
          });
        });

        return true;
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.files;
        if (!items?.length) return false;
        const imageFiles = Array.from(items).filter((f) =>
          f.type.startsWith("image/")
        );
        if (imageFiles.length === 0) return false;

        event.preventDefault();
        const imageNodeType = view.state.schema.nodes.image;
        if (!imageNodeType) return false;

        imageFiles.forEach((file) => {
          insertImageFile(file, (src) => {
            const node = imageNodeType.create({ src });
            const tr = view.state.tr.replaceSelectionWith(node);
            view.dispatch(tr);
          });
        });

        return true;
      },
    },
    onUpdate: ({ editor: instance }) => {
      const html = instance.getHTML();
      onChange?.(html === "<p></p>" ? "" : html);
    },
    onFocus: () => {
      onFocus?.();
      if (typeof window !== "undefined") {
        // Keep existing event name for useExamRoomSecurity iframe focus tracking
        window.dispatchEvent(new CustomEvent("tinymce:focus"));
      }
    },
    onBlur: () => {
      onBlur?.();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("tinymce:blur"));
      }
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const normalizedCurrent = current === "<p></p>" ? "" : current;
    const normalizedNext = value || "";
    if (normalizedNext !== normalizedCurrent) {
      editor.commands.setContent(normalizedNext, { emitUpdate: false });
    }
  }, [editor, value]);

  const handleInsertImage = () => {
    if (!editor) return;
    const url = window.prompt("Masukkan URL gambar:");
    if (url?.trim()) {
      editor.chain().focus().setImage({ src: url.trim() }).run();
    }
  };

  const handleInsertMath = () => {
    if (!editor) return;
    const latex = window.prompt(
      "Masukkan rumus LaTeX (contoh: \\frac{1}{2} \\times a \\times t):",
      "\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}"
    );
    if (latex?.trim()) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "inlineMath",
          attrs: { latex: latex.trim(), evaluate: "no", display: "no" },
        })
        .run();
    }
  };

  const contentMinHeight = Math.max(96, height - 42);

  return (
    <div
      onDragOver={(e) => {
        if (!disabled && e.dataTransfer?.types.includes("Files")) {
          e.preventDefault();
          setIsDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsDragging(false);
        }
      }}
      onDrop={() => setIsDragging(false)}
      className={`relative w-full rounded-xl overflow-hidden border transition-all bg-white dark:bg-slate-900 ${
        error
          ? "border-red-500 ring-1 ring-red-100 dark:ring-red-950/40"
          : isDragging
          ? "border-blue-500 border-dashed ring-2 ring-blue-200 dark:ring-blue-900/50"
          : "border-slate-200 dark:border-slate-800 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-100 dark:focus-within:ring-blue-900/30"
      } ${disabled ? "opacity-60" : ""} ${className}`}
    >
      {editor && (
        <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 px-2 py-1.5">
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo() || disabled}
            title="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo() || disabled}
            title="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </ToolbarButton>

          <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive("bold")}
            disabled={disabled}
            title="Bold"
          >
            <Bold className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive("italic")}
            disabled={disabled}
            title="Italic"
          >
            <Italic className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            active={editor.isActive("strike")}
            disabled={disabled}
            title="Strikethrough"
          >
            <Strikethrough className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleCode().run()}
            active={editor.isActive("code")}
            disabled={disabled}
            title="Code"
          >
            <Code className="h-3.5 w-3.5" />
          </ToolbarButton>

          <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            active={editor.isActive("bulletList")}
            disabled={disabled}
            title="Bullet List"
          >
            <List className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            active={editor.isActive("orderedList")}
            disabled={disabled}
            title="Ordered List"
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            active={editor.isActive("blockquote")}
            disabled={disabled}
            title="Blockquote"
          >
            <Quote className="h-3.5 w-3.5" />
          </ToolbarButton>

          <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" />

          <ToolbarButton
            onClick={() =>
              editor
                .chain()
                .focus()
                .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
                .run()
            }
            disabled={disabled}
            title="Insert Table"
          >
            <TableIcon className="h-3.5 w-3.5" />
          </ToolbarButton>
          {editor.isActive("table") && (
            <ToolbarButton
              onClick={() => editor.chain().focus().deleteTable().run()}
              disabled={disabled}
              title="Hapus Tabel"
            >
              <Trash2 className="h-3.5 w-3.5 text-red-500" />
            </ToolbarButton>
          )}
          <ToolbarButton
            onClick={handleInsertImage}
            disabled={disabled}
            title="Insert Gambar (URL)"
          >
            <ImageIcon className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            onClick={handleInsertMath}
            disabled={disabled}
            title="Insert Rumus Matematika (LaTeX)"
          >
            <Sigma className="h-3.5 w-3.5" />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
            disabled={disabled}
            title="Hapus Format"
          >
            <RemoveFormatting className="h-3.5 w-3.5" />
          </ToolbarButton>
        </div>
      )}

      <div className="relative" style={{ minHeight: `${contentMinHeight}px` }}>
        {editor && editor.isEmpty && (
          <span className="pointer-events-none absolute left-3.5 top-3 text-sm text-slate-400 dark:text-slate-500">
            {placeholder}
          </span>
        )}
        <EditorContent
          editor={editor}
          style={{ minHeight: `${contentMinHeight}px` }}
          className="[&_.ProseMirror]:outline-none [&_.ProseMirror]:px-3.5 [&_.ProseMirror]:py-3 [&_.ProseMirror]:text-sm [&_.ProseMirror]:leading-relaxed [&_.ProseMirror]:text-slate-800 dark:[&_.ProseMirror]:text-slate-100 [&_.ProseMirror]:min-h-[inherit] [&_.ProseMirror_p]:mb-2 [&_.ProseMirror_p:last-child]:mb-0 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-5 [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-5 [&_.ProseMirror_blockquote]:border-l-2 [&_.ProseMirror_blockquote]:border-slate-300 dark:[&_.ProseMirror_blockquote]:border-slate-600 [&_.ProseMirror_blockquote]:pl-3 [&_.ProseMirror_blockquote]:italic [&_.ProseMirror_table]:w-full [&_.ProseMirror_table]:border-collapse [&_.ProseMirror_table]:my-2 [&_.ProseMirror_td]:border [&_.ProseMirror_td]:border-slate-300 dark:[&_.ProseMirror_td]:border-slate-700 [&_.ProseMirror_td]:px-2 [&_.ProseMirror_td]:py-1 [&_.ProseMirror_th]:border [&_.ProseMirror_th]:border-slate-300 dark:[&_.ProseMirror_th]:border-slate-700 [&_.ProseMirror_th]:bg-slate-100 dark:[&_.ProseMirror_th]:bg-slate-800 [&_.ProseMirror_th]:px-2 [&_.ProseMirror_th]:py-1 [&_.ProseMirror_th]:text-left [&_.ProseMirror_th]:font-semibold [&_.ProseMirror_img]:max-w-full [&_.ProseMirror_img]:rounded-lg [&_.ProseMirror_img]:my-2"
        />
      </div>
    </div>
  );
}

export default RichTextEditor;
