import { useRef } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { useThemeStore } from "@/store/theme.store";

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

export const TINYMCE_API_KEY = "t3dtiw8d5q49cdll7fruwlqw283ooxp5bq4an63v6bpcsspb";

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
  toolbar,
  plugins,
}: RichTextEditorProps) {
  const { theme } = useThemeStore();
  const editorRef = useRef<unknown>(null);

  // Check if current mode is dark (from store, system media query, or html element class)
  const isDarkMode =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches) ||
    (typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"));

  const defaultPlugins = [
    "advlist",
    "autolink",
    "lists",
    "link",
    "image",
    "charmap",
    "preview",
    "anchor",
    "searchreplace",
    "visualblocks",
    "code",
    "fullscreen",
    "insertdatetime",
    "media",
    "table",
    "help",
    "wordcount",
  ];

  const defaultToolbar =
    "undo redo | blocks | bold italic underline forecolor backcolor | " +
    "alignleft aligncenter alignright alignjustify | " +
    "bullist numlist outdent indent | table link image | removeformat code";

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden border transition-all ${
        error
          ? "border-red-500 ring-1 ring-red-100 dark:ring-red-950/40"
          : "border-slate-200 dark:border-slate-800 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-100"
      } ${className}`}
    >
      <Editor
        key={isDarkMode ? "tinymce-dark" : "tinymce-light"}
        apiKey={TINYMCE_API_KEY}
        onInit={(_evt, editor) => {
          editorRef.current = editor;
        }}
        value={value}
        onEditorChange={(content) => {
          onChange?.(content);
        }}
        onFocus={() => {
          onFocus?.();
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("tinymce:focus"));
          }
        }}
        onBlur={() => {
          onBlur?.();
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("tinymce:blur"));
          }
        }}
        disabled={disabled}
        init={{
          height,
          menubar: false,
          statusbar: false,
          placeholder,
          branding: false,
          promotion: false,
          skin: isDarkMode ? "oxide-dark" : "oxide",
          content_css: isDarkMode ? "dark" : "default",
          plugins: plugins || defaultPlugins,
          toolbar: toolbar || defaultToolbar,
          setup: (editor: any) => {
            editor.on("focus", () => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("tinymce:focus"));
              }
            });
            editor.on("blur", () => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("tinymce:blur"));
              }
            });
          },
          content_style: `
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              font-size: 14px;
              line-height: 1.6;
              padding: 12px 14px;
              color: ${isDarkMode ? "#f1f5f9" : "#1e293b"};
              background-color: ${isDarkMode ? "#0f172a" : "#ffffff"};
            }
            p { margin: 0 0 8px 0; }
            p:last-child { margin-bottom: 0; }
            .mce-content-body[data-mce-placeholder]:not(.mce-visualblocks)::before,
            .mce-content-body:not([dir=rtl])[data-mce-placeholder]:not(.mce-visualblocks)::before,
            [data-mce-placeholder]::before {
              color: ${isDarkMode ? "#94a3b8" : "#94a3b8"} !important;
              opacity: 0.8 !important;
              font-size: 14px;
            }
          `,
        }}
      />
    </div>
  );
}

export default RichTextEditor;
