"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Image from "@tiptap/extension-image";
import { Table, TableRow, TableHeader, TableCell } from "@tiptap/extension-table";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import {
  Bold,
  Check,
  Code2,
  FileCode2,
  Heading,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Loader2,
  Maximize2,
  Minimize2,
  Plus,
  Quote,
  Sparkles,
  SquareSplitVertical,
  Table2,
  X,
} from "lucide-react";
import { CalloutBox } from "./callout-extension";
import { compressImageFileToDataUrl } from "@/lib/image-utils";
import { sanitizeEditorialHtml } from "@/lib/sanitize";
import { AiResponse } from "@/lib/ai/types";

interface SlashCommandItem {
  id: string;
  group: "ai" | "block";
  label: string;
  description: string;
  keywords: string[];
  icon: React.ReactNode;
}

interface ClickUpBlockEditorProps {
  value: string;
  title?: string;
  onChange: (html: string) => void;
  onTitleUpdate?: (newTitle: string) => void;
  onToast?: (msg: string) => void;
  language?: "bn" | "en";
}

export function ClickUpBlockEditor({
  value,
  title = "",
  onChange,
  onTitleUpdate,
  onToast,
  language = "bn",
}: ClickUpBlockEditorProps) {
  const [isHtmlMode, setIsHtmlMode] = useState(false);
  const [rawHtml, setRawHtml] = useState(value);

  // Slash Menu State
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState("");
  const [slashSelectedIdx, setSlashSelectedIdx] = useState(0);
  const [slashCoords, setSlashCoords] = useState<{ top: number; left: number }>({ top: 60, left: 24 });
  const [slashRange, setSlashRange] = useState<{ from: number; to: number } | null>(null);

  // Bubble Toolbar State
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [bubbleCoords, setBubbleCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [selectedSnippet, setSelectedSnippet] = useState("");
  const [selectionRange, setSelectionRange] = useState<{ from: number; to: number } | null>(null);

  // Inline AI Suggestion / Prompt State
  const [isAiBusy, setIsAiBusy] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    html: string;
    note: string;
    range: { from: number; to: number };
  } | null>(null);
  const [showAiWritePrompt, setShowAiWritePrompt] = useState(false);
  const [aiWriteInstruction, setAiWriteInstruction] = useState("");

  // Inline Image Upload State
  const inlineImgInputRef = useRef<HTMLInputElement>(null);
  const editorWrapperRef = useRef<HTMLDivElement>(null);
  const lastExternalValueRef = useRef(value);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        codeBlock: {
          HTMLAttributes: {
            class:
              "bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 font-mono text-xs text-slate-800 dark:text-lime-300 overflow-x-auto my-6",
          },
        },
        blockquote: {
          HTMLAttributes: {
            class:
              "card-pastel-support pl-6 pr-5 italic text-slate-800 dark:text-slate-100 my-6 py-4 rounded-2xl font-medium",
          },
        },
        link: {
          openOnClick: false,
          HTMLAttributes: {
            class: "text-lime-700 dark:text-lime-400 underline font-medium hover:text-lime-800 dark:hover:text-lime-300",
          },
        },
      }),
      Placeholder.configure({
        placeholder: "Write naturally, or type '/' for blocks & AI Brain commands...",
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm my-6 max-w-full",
        },
      }),
      Table.configure({
        resizable: false,
        HTMLAttributes: {
          class: "min-w-full border-collapse text-left text-sm text-slate-700 dark:text-slate-200",
        },
      }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      CalloutBox,
    ],
    content: value || "<p></p>",
    editorProps: {
      attributes: {
        class:
          "prose dark:prose-invert max-w-none font-serif text-slate-800 dark:text-slate-200 text-base leading-[1.85] focus:outline-none min-h-[340px] px-1",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      lastExternalValueRef.current = html;
      setRawHtml(html);
      onChange(html);

      // Detect "/" slash trigger in current text block
      const { state, view } = ed;
      const { from, empty } = state.selection;
      if (!empty) {
        setSlashOpen(false);
        return;
      }

      const $pos = state.selection.$from;
      const textBefore = $pos.parent.textBetween(0, $pos.parentOffset, "\n", "\0");
      const slashMatch = textBefore.match(/(?:^|\s)\/([a-zA-Z0-9-]*)$/);

      if (slashMatch) {
        const query = slashMatch[1] || "";
        const matchStartOffset = textBefore.length - query.length - 1;
        const blockStart = $pos.start();
        const coords = view.coordsAtPos(from);
        const wrapperRect = editorWrapperRef.current?.getBoundingClientRect();

        if (wrapperRect) {
          setSlashCoords({
            top: coords.bottom - wrapperRect.top + 8,
            left: Math.min(Math.max(0, coords.left - wrapperRect.left), Math.max(0, wrapperRect.width - 300)),
          });
        }

        setSlashQuery(query.toLowerCase());
        setSlashRange({ from: blockStart + matchStartOffset, to: from });
        setSlashSelectedIdx(0);
        setSlashOpen(true);
      } else {
        setSlashOpen(false);
      }
    },
    onSelectionUpdate: ({ editor: ed }) => {
      const { state, view } = ed;
      const { from, to, empty } = state.selection;
      if (empty || to - from < 2) {
        setBubbleVisible(false);
        return;
      }

      const selected = state.doc.textBetween(from, to, " ").trim();
      if (!selected) {
        setBubbleVisible(false);
        return;
      }

      const startCoords = view.coordsAtPos(from);
      const endCoords = view.coordsAtPos(to);
      const wrapperRect = editorWrapperRef.current?.getBoundingClientRect();

      if (wrapperRect) {
        const midX = (startCoords.left + endCoords.right) / 2 - wrapperRect.left;
        const clampedWidth = Math.min(420, Math.max(200, wrapperRect.width - 16));
        setBubbleCoords({
          top: Math.max(4, startCoords.top - wrapperRect.top - 52),
          left: Math.min(
            Math.max(8, midX - clampedWidth / 2),
            Math.max(8, wrapperRect.width - clampedWidth - 8)
          ),
        });
      }

      setSelectedSnippet(selected);
      setSelectionRange({ from, to });
      setBubbleVisible(true);
    },
  });

  // Sync external updates (e.g. from AI Reformat Entire Post) into Tiptap editor
  useEffect(() => {
    if (editor && value !== lastExternalValueRef.current && !isHtmlMode) {
      lastExternalValueRef.current = value;
      setRawHtml(value);
      editor.commands.setContent(value || "<p></p>", { emitUpdate: false });
    }
  }, [value, editor, isHtmlMode]);

  const slashItems: SlashCommandItem[] = [
    {
      id: "ai-write",
      group: "ai",
      label: "AI Write Section",
      description: "Ask AI Brain to draft a fresh section here",
      keywords: ["ai", "write", "brain", "section"],
      icon: <Sparkles className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />,
    },
    {
      id: "ai-reformat-post",
      group: "ai",
      label: "AI Reformat Entire Post",
      description: "Re-architect layout dynamically (no static format)",
      keywords: ["ai", "reformat", "layout", "format"],
      icon: <Sparkles className="w-4 h-4 text-lime-700 dark:text-lime-400" strokeWidth={2} />,
    },
    {
      id: "h2",
      group: "block",
      label: "Heading 2",
      description: "Major editorial section heading",
      keywords: ["h2", "heading", "title"],
      icon: <Heading className="w-4 h-4 text-slate-600 dark:text-slate-300" strokeWidth={2} />,
    },
    {
      id: "h3",
      group: "block",
      label: "Heading 3",
      description: "Sub-section heading",
      keywords: ["h3", "subheading"],
      icon: <Heading className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" strokeWidth={2} />,
    },
    {
      id: "callout-lime",
      group: "block",
      label: "Callout Card (Lime)",
      description: "Highlight insight or key takeaway",
      keywords: ["callout", "box", "note", "highlight"],
      icon: <SquareSplitVertical className="w-4 h-4 text-lime-600 dark:text-lime-400" strokeWidth={2} />,
    },
    {
      id: "code",
      group: "block",
      label: "Code Block",
      description: "Syntax-styled dark code blueprint",
      keywords: ["code", "pre", "snippet"],
      icon: <Code2 className="w-4 h-4 text-slate-700 dark:text-slate-300" strokeWidth={2} />,
    },
    {
      id: "table",
      group: "block",
      label: "Comparison Table",
      description: "Clean 3×3 responsive data table",
      keywords: ["table", "matrix", "compare"],
      icon: <Table2 className="w-4 h-4 text-slate-700 dark:text-slate-300" strokeWidth={2} />,
    },
    {
      id: "checklist",
      group: "block",
      label: "Checklist",
      description: "Interactive task checklist items",
      keywords: ["checklist", "todo", "task"],
      icon: <ListChecks className="w-4 h-4 text-slate-700 dark:text-slate-300" strokeWidth={2} />,
    },
    {
      id: "bullet",
      group: "block",
      label: "Bullet List",
      description: "Standard unordered bullet points",
      keywords: ["list", "bullet", "ul"],
      icon: <List className="w-4 h-4 text-slate-700 dark:text-slate-300" strokeWidth={2} />,
    },
    {
      id: "numbered",
      group: "block",
      label: "Numbered List",
      description: "Step-by-step ordered sequence",
      keywords: ["numbered", "ol", "steps"],
      icon: <ListOrdered className="w-4 h-4 text-slate-700 dark:text-slate-300" strokeWidth={2} />,
    },
    {
      id: "quote",
      group: "block",
      label: "Blockquote",
      description: "Editorial pull quote",
      keywords: ["quote", "blockquote"],
      icon: <Quote className="w-4 h-4 text-slate-700 dark:text-slate-300" strokeWidth={2} />,
    },
    {
      id: "image",
      group: "block",
      label: "Image (Upload / URL)",
      description: "Insert inline image into article",
      keywords: ["image", "photo", "img", "upload"],
      icon: <ImageIcon className="w-4 h-4 text-slate-700 dark:text-slate-300" strokeWidth={2} />,
    },
  ];

  const filteredSlashItems = slashItems.filter((item) => {
    if (!slashQuery) return true;
    return (
      item.label.toLowerCase().includes(slashQuery) ||
      item.keywords.some((k) => k.includes(slashQuery))
    );
  });

  const runAiOperation = useCallback(
    async (
      operation: "polish" | "condense" | "expand" | "reformat-callout" | "write-section" | "reformat-full-post",
      targetText: string,
      range: { from: number; to: number },
      instruction?: string
    ) => {
      if (!editor) return;
      setIsAiBusy(true);
      setBubbleVisible(false);

      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "inline-ai-edit",
            operation,
            selectedText: targetText,
            draft: editor.getHTML(),
            title,
            topic: title,
            instruction,
            language,
            provider: "gemini",
          }),
        });

        const data: AiResponse = await res.json();
        const inlineResult = data?.data?.inlineEdit;
        if (!data.success || !inlineResult?.resultText) {
          onToast?.(data.message || "Could not complete AI action.");
          return;
        }

        if (operation === "reformat-full-post") {
          const clean = sanitizeEditorialHtml(inlineResult.resultText);
          editor.commands.setContent(clean);
          onChange(clean);
          if (inlineResult.updatedTitle && onTitleUpdate) {
            onTitleUpdate(inlineResult.updatedTitle);
          }
          onToast?.(inlineResult.note || "Full post reformatted by AI Brain!");
          return;
        }

        if (operation === "write-section") {
          editor.chain().focus().insertContentAt(range, inlineResult.resultText).run();
          onToast?.(inlineResult.note || "AI section inserted!");
          return;
        }

        setAiSuggestion({
          html: inlineResult.resultText,
          note: inlineResult.note,
          range,
        });
      } catch (err) {
        console.error("Inline AI error:", err);
        onToast?.("Failed to connect to AI Brain service.");
      } finally {
        setIsAiBusy(false);
      }
    },
    [editor, title, language, onChange, onTitleUpdate, onToast]
  );

  const executeSlashCommand = useCallback(
    (item: SlashCommandItem) => {
      if (!editor) return;
      const deleteRange = slashRange;
      setSlashOpen(false);
      setSlashRange(null);

      let chain = editor.chain().focus();
      if (deleteRange) {
        chain = chain.deleteRange(deleteRange);
      }

      switch (item.id) {
        case "ai-write":
          chain.run();
          setShowAiWritePrompt(true);
          break;
        case "ai-reformat-post": {
          chain.run();
          const fullPos = { from: 0, to: editor.state.doc.content.size };
          runAiOperation("reformat-full-post", editor.getHTML(), fullPos);
          break;
        }
        case "h2":
          chain.toggleHeading({ level: 2 }).run();
          break;
        case "h3":
          chain.toggleHeading({ level: 3 }).run();
          break;
        case "callout-lime":
          chain.wrapIn("calloutBox", { tone: "lime" }).run();
          break;
        case "code":
          chain.toggleCodeBlock().run();
          break;
        case "table":
          chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
          break;
        case "checklist":
          chain.toggleTaskList().run();
          break;
        case "bullet":
          chain.toggleBulletList().run();
          break;
        case "numbered":
          chain.toggleOrderedList().run();
          break;
        case "quote":
          chain.toggleBlockquote().run();
          break;
        case "image":
          chain.run();
          break;
      }
    },
    [editor, slashRange, runAiOperation]
  );

  // Keyboard navigation when Slash menu is open
  useEffect(() => {
    if (!slashOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (filteredSlashItems.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSlashSelectedIdx((prev) => (prev + 1) % filteredSlashItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSlashSelectedIdx((prev) => (prev - 1 + filteredSlashItems.length) % filteredSlashItems.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = filteredSlashItems[slashSelectedIdx];
        if (chosen) {
          executeSlashCommand(chosen);
          if (chosen.id === "image") inlineImgInputRef.current?.click();
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        setSlashOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [slashOpen, filteredSlashItems, slashSelectedIdx, executeSlashCommand]);

  const handleInsertImageFile = async (file: File | undefined | null) => {
    if (!file || !editor) return;
    try {
      const { dataUrl } = await compressImageFileToDataUrl(file);
      editor.chain().focus().setImage({ src: dataUrl, alt: file.name }).run();
      onToast?.("Inline image inserted!");
    } catch (err: any) {
      onToast?.(err?.message || "Failed to insert image.");
    }
  };

  const handleSetLink = () => {
    if (!editor) return;
    const prevUrl = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter link URL:", prevUrl);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().unsetLink().run();
    } else {
      editor.chain().focus().setLink({ href: url.trim() }).run();
    }
  };

  const handleToggleHtmlMode = () => {
    if (!isHtmlMode) {
      const current = editor?.getHTML() || rawHtml;
      setRawHtml(current);
      setIsHtmlMode(true);
    } else {
      const safe = sanitizeEditorialHtml(rawHtml);
      lastExternalValueRef.current = safe;
      editor?.commands.setContent(safe || "<p></p>", { emitUpdate: false });
      onChange(safe);
      setIsHtmlMode(false);
    }
  };

  return (
    <div
      ref={editorWrapperRef}
      className="relative card-pastel-support rounded-2xl p-4 sm:p-6 space-y-4 text-left"
    >
      {/* Top Quick Bar (Block Insert + AI Reformat + HTML Toggle) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSlashRange(null);
              setSlashQuery("");
              setSlashCoords({ top: 56, left: 16 });
              setSlashOpen((prev) => !prev);
            }}
            className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-lime-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-medium flex items-center gap-1.5 transition"
          >
            <Plus className="w-3 h-3" strokeWidth={2} />
            <span>Insert Block (/)</span>
          </button>

          <button
            type="button"
            disabled={isAiBusy || isHtmlMode}
            onClick={() => setShowAiWritePrompt((prev) => !prev)}
            className="px-3 py-1.5 rounded-full bg-lime-100 dark:bg-lime-900/40 hover:bg-lime-300 dark:hover:bg-lime-800/60 border border-lime-300 dark:border-lime-700/70 text-lime-950 dark:text-lime-200 text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <Sparkles className="w-3 h-3" strokeWidth={2} />
            <span>AI Write Section</span>
          </button>

          <button
            type="button"
            disabled={isAiBusy || isHtmlMode || !editor}
            onClick={() => {
              if (!editor) return;
              runAiOperation("reformat-full-post", editor.getHTML(), {
                from: 0,
                to: editor.state.doc.content.size,
              });
            }}
            className="px-3 py-1.5 rounded-full bg-lime-50 dark:bg-lime-950/50 hover:bg-lime-100 dark:hover:bg-lime-900/60 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700/70 text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50"
          >
            {isAiBusy ? (
              <Loader2 className="w-3 h-3 animate-spin" strokeWidth={2} />
            ) : (
              <Sparkles className="w-3 h-3" strokeWidth={2} />
            )}
            <span>AI Brain Reformat Post</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleHtmlMode}
          className={`px-3 py-1.5 rounded-full text-xs font-mono font-medium border flex items-center gap-1.5 transition ${
            isHtmlMode
              ? "bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300 border-lime-400 dark:border-lime-700"
              : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5" strokeWidth={2} />
          <span>{isHtmlMode ? "Visual Blocks" : "HTML Source"}</span>
        </button>
      </div>

      {/* Inline AI Section Writer Prompt */}
      {showAiWritePrompt && (
        <div className="p-3.5 rounded-2xl bg-lime-50 dark:bg-lime-950/40 border border-lime-300 dark:border-lime-800/70 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <input
            type="text"
            value={aiWriteInstruction}
            onChange={(e) => setAiWriteInstruction(e.target.value)}
            placeholder="Describe the section you want AI Brain to write..."
            className="flex-1 bg-white dark:bg-slate-900 border border-lime-300 dark:border-lime-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-600"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isAiBusy || !aiWriteInstruction.trim() || !editor}
              onClick={() => {
                if (!editor) return;
                const pos = editor.state.selection.from;
                setShowAiWritePrompt(false);
                runAiOperation(
                  "write-section",
                  "",
                  { from: pos, to: pos },
                  aiWriteInstruction.trim()
                );
                setAiWriteInstruction("");
              }}
              className="px-4 py-2 rounded-full lime-cta-btn text-xs font-normal disabled:opacity-50"
            >
              Generate
            </button>
            <button
              type="button"
              onClick={() => setShowAiWritePrompt(false)}
              className="px-3 py-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Hidden File Input for /image Slash Command */}
      <input
        ref={inlineImgInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          handleInsertImageFile(file);
        }}
        className="hidden"
      />

      {/* Editor Canvas (WYSIWYG or HTML Source) */}
      {isHtmlMode ? (
        <textarea
          rows={18}
          value={rawHtml}
          onChange={(e) => {
            setRawHtml(e.target.value);
            onChange(e.target.value);
          }}
          className="w-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-lime-200 font-mono text-xs p-4 rounded-2xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-lime-500 leading-relaxed"
        />
      ) : (
        <EditorContent editor={editor} />
      )}

      {/* Floating Bubble Selection Toolbar (ClickUp Style + AI Actions) */}
      {bubbleVisible && !isHtmlMode && editor && selectionRange && (
        <div
          style={{ top: `${bubbleCoords.top}px`, left: `${bubbleCoords.left}px` }}
          className="absolute z-40 w-fit bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-700 dark:text-slate-100 rounded-full px-2 py-1 shadow-xl border border-slate-200 dark:border-slate-700 flex items-center gap-0.5 max-w-[calc(100%-16px)] overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onMouseDown={(e) => e.preventDefault()}
        >
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-1.5 rounded-full text-xs hover:bg-slate-100 dark:hover:bg-slate-800 ${
              editor.isActive("bold")
                ? "text-lime-700 dark:text-lime-400 bg-lime-50 dark:bg-lime-950/60"
                : "text-slate-600 dark:text-slate-300"
            }`}
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-1.5 rounded-full text-xs hover:bg-slate-100 dark:hover:bg-slate-800 ${
              editor.isActive("italic")
                ? "text-lime-700 dark:text-lime-400 bg-lime-50 dark:bg-lime-950/60"
                : "text-slate-600 dark:text-slate-300"
            }`}
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleCode().run()}
            className={`p-1.5 rounded-full text-xs hover:bg-slate-100 dark:hover:bg-slate-800 ${
              editor.isActive("code")
                ? "text-lime-700 dark:text-lime-400 bg-lime-50 dark:bg-lime-950/60"
                : "text-slate-600 dark:text-slate-300"
            }`}
            title="Inline Code"
          >
            <Code2 className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={handleSetLink}
            className={`p-1.5 rounded-full text-xs hover:bg-slate-100 dark:hover:bg-slate-800 ${
              editor.isActive("link")
                ? "text-lime-700 dark:text-lime-400 bg-lime-50 dark:bg-lime-950/60"
                : "text-slate-600 dark:text-slate-300"
            }`}
            title="Link"
          >
            <Link2 className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`px-2 py-1 rounded-full text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-800 ${
              editor.isActive("heading", { level: 2 })
                ? "text-lime-700 dark:text-lime-400 bg-lime-50 dark:bg-lime-950/60"
                : "text-slate-600 dark:text-slate-300"
            }`}
            title="Heading 2"
          >
            H2
          </button>

          <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

          <div className="flex items-center gap-1 bg-lime-100 dark:bg-lime-900/50 border border-lime-300 dark:border-lime-700/70 text-lime-950 dark:text-lime-200 rounded-full px-2.5 py-0.5 font-medium text-[11px]">
            <Sparkles className="w-3 h-3" strokeWidth={2} />
            <button
              type="button"
              onClick={() => runAiOperation("polish", selectedSnippet, selectionRange)}
              className="hover:underline px-1"
            >
              AI Polish
            </button>
            <span className="opacity-40">|</span>
            <button
              type="button"
              onClick={() => runAiOperation("condense", selectedSnippet, selectionRange)}
              className="hover:underline px-1 flex items-center gap-0.5"
            >
              <Minimize2 className="w-3 h-3" strokeWidth={2} /> Condense
            </button>
            <span className="opacity-40">|</span>
            <button
              type="button"
              onClick={() => runAiOperation("expand", selectedSnippet, selectionRange)}
              className="hover:underline px-1 flex items-center gap-0.5"
            >
              <Maximize2 className="w-3 h-3" strokeWidth={2} /> Expand
            </button>
            <span className="opacity-40">|</span>
            <button
              type="button"
              onClick={() => runAiOperation("reformat-callout", selectedSnippet, selectionRange)}
              className="hover:underline px-1"
            >
              Callout
            </button>
          </div>
        </div>
      )}

      {/* Floating "/" Slash Command Menu */}
      {slashOpen && !isHtmlMode && (
        <div
          style={{ top: `${slashCoords.top}px`, left: `${slashCoords.left}px` }}
          className="absolute z-40 w-72 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
        >
          <div className="max-h-80 overflow-y-auto p-1.5 space-y-1">
            {filteredSlashItems.length === 0 ? (
              <div className="p-3 text-xs text-slate-500 dark:text-slate-400 text-center">No matching blocks</div>
            ) : (
              filteredSlashItems.map((item, idx) => {
                const isSelected = idx === slashSelectedIdx;
                const isAi = item.group === "ai";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      executeSlashCommand(item);
                      if (item.id === "image") inlineImgInputRef.current?.click();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-start gap-2.5 transition ${
                      isAi
                        ? isSelected
                          ? "bg-lime-200 dark:bg-lime-900/60 text-slate-800 dark:text-lime-200"
                          : "bg-lime-50 dark:bg-lime-950/40 hover:bg-lime-100 dark:hover:bg-lime-900/50 text-slate-800 dark:text-slate-100"
                        : isSelected
                        ? "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                        : "hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200"
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-medium leading-tight">{item.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.description}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Inline AI Suggestion Preview Card */}
      {aiSuggestion && editor && (
        <div className="p-4 rounded-2xl card-pastel-primary space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-lime-100 dark:bg-lime-900/50 text-lime-950 dark:text-lime-200 text-[11px] font-medium">
              <Sparkles className="w-3 h-3" strokeWidth={2} />
              <span>AI Brain Suggestion</span>
            </span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{aiSuggestion.note}</span>
          </div>

          <div
            className="prose dark:prose-invert prose-sm max-w-none text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/80 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700"
            dangerouslySetInnerHTML={{ __html: sanitizeEditorialHtml(aiSuggestion.html) }}
          />

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                editor
                  .chain()
                  .focus()
                  .insertContentAt(aiSuggestion.range, aiSuggestion.html)
                  .run();
                setAiSuggestion(null);
                onToast?.("Applied AI Brain edit!");
              }}
              className="px-4 py-1.5 rounded-full lime-cta-btn text-xs font-normal flex items-center gap-1.5"
            >
              <Check className="w-3 h-3" strokeWidth={2.2} />
              <span>Apply Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setAiSuggestion(null)}
              className="px-4 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center gap-1"
            >
              <X className="w-3 h-3" strokeWidth={2} />
              <span>Discard</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
