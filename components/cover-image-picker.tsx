"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Check, Link2, Loader2, RotateCcw, Upload, X } from "lucide-react";
import { compressImageFileToDataUrl } from "@/lib/image-utils";

export const DEFAULT_FALLBACK_COVER =
  "https://images.unsplash.com/photo-1677442136019-21780efad99a?q=80&w=1600";

interface CoverImagePickerProps {
  currentCover: string;
  isCustom?: boolean;
  onApplyCover: (newCoverUrl: string, isCustom?: boolean) => void;
  onCancel?: () => void;
  compact?: boolean;
  /** When true, selecting a file or entering a valid URL updates the parent immediately (no extra Apply button). */
  instant?: boolean;
}

function isValidImageUrl(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  );
}

export function CoverImagePicker({
  currentCover,
  isCustom = false,
  onApplyCover,
  onCancel,
  compact = false,
  instant = false,
}: CoverImagePickerProps) {
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(currentCover || DEFAULT_FALLBACK_COVER);
  const [urlInput, setUrlInput] = useState(
    currentCover && !currentCover.startsWith("data:") ? currentCover : ""
  );
  const [uploadMeta, setUploadMeta] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => {
    if (isProcessing) return;
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset input value so picking the same file again always triggers onChange
    e.target.value = "";
    await processFile(file);
  };

  const processFile = async (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg("");
    setIsProcessing(true);

    try {
      const { dataUrl, width, height, sizeKb } = await compressImageFileToDataUrl(file);
      setPreviewUrl(dataUrl);
      setUrlInput("");
      setShowUrlInput(false);
      setUploadMeta(`${file.name} (${width}×${height} • ${sizeKb} KB WebP)`);
      if (instant) {
        onApplyCover(dataUrl, true);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not process image file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUrlChange = (val: string) => {
    setUrlInput(val);
    setErrorMsg("");
    if (isValidImageUrl(val)) {
      const clean = val.trim();
      setPreviewUrl(clean);
      setUploadMeta("");
      if (instant) {
        onApplyCover(clean, true);
      }
    }
  };

  const handleReset = () => {
    setPreviewUrl(DEFAULT_FALLBACK_COVER);
    setUrlInput("");
    setUploadMeta("");
    setErrorMsg("");
    setShowUrlInput(false);
    onApplyCover(DEFAULT_FALLBACK_COVER, false);
  };

  const handleApply = () => {
    const candidate = showUrlInput && urlInput.trim() ? urlInput.trim() : previewUrl;
    if (!candidate) {
      setErrorMsg("Upload an image or paste a valid image URL.");
      return;
    }
    if (showUrlInput && urlInput.trim() && !isValidImageUrl(urlInput)) {
      setErrorMsg("Enter a valid https://, http://, or / image path.");
      return;
    }
    onApplyCover(candidate, true);
  };

  const effectiveCover = currentCover || previewUrl;
  const canReset = isCustom || (effectiveCover && effectiveCover !== DEFAULT_FALLBACK_COVER);

  // Instant compact toolbar mode (used directly beneath the live cover preview in Studio)
  if (instant) {
    return (
      <div className="space-y-3 text-left">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelected}
          className="hidden"
        />

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openFilePicker}
              disabled={isProcessing}
              className="px-3.5 py-2 rounded-full bg-white dark:bg-slate-800 hover:bg-lime-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 hover:border-lime-500 text-slate-800 dark:text-slate-100 text-xs font-medium flex items-center gap-1.5 transition shadow-sm disabled:opacity-50"
            >
              {isProcessing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-lime-700 dark:text-lime-400" strokeWidth={2} />
              ) : (
                <Upload className="w-3.5 h-3.5 text-lime-700 dark:text-lime-400" strokeWidth={2} />
              )}
              <span>{isProcessing ? "Uploading..." : "Upload image"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowUrlInput((prev) => !prev);
                setErrorMsg("");
              }}
              className={`px-3.5 py-2 rounded-full border text-xs font-medium flex items-center gap-1.5 transition ${
                showUrlInput
                  ? "bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-800 dark:border-slate-100"
                  : "bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
              }`}
            >
              <Link2 className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Paste URL</span>
            </button>

            {canReset && (
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3 h-3" strokeWidth={2} />
                <span>Reset default</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {uploadMeta ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                <Check className="w-3 h-3" strokeWidth={2.2} />
                {uploadMeta}
              </span>
            ) : (
              <span>
                {isCustom ? "Custom cover" : "Default cover"} · 31:16 desktop / 16:9 mobile
              </span>
            )}
          </div>
        </div>

        {showUrlInput && (
          <div className="flex items-center gap-2">
            <input
              type="url"
              autoFocus
              value={urlInput}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://images.unsplash.com/... or https://your-cdn.com/cover.webp"
              className="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-mono text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500"
            />
            <button
              type="button"
              onClick={() => setShowUrlInput(false)}
              className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition"
              aria-label="Hide URL input"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          </div>
        )}

        {errorMsg && (
          <p className="text-xs text-rose-600 dark:text-rose-400 font-mono bg-rose-50 dark:bg-rose-950/40 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/70">
            {errorMsg}
          </p>
        )}
      </div>
    );
  }

  // Drawer mode (used by ArticleReader inline edit & WriteModal)
  return (
    <div
      className={`card-pastel-primary rounded-2xl text-left ${
        compact ? "p-4 space-y-3.5" : "p-4 sm:p-5 space-y-4"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
      />

      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium text-slate-800 dark:text-slate-100">
            Cover image
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Upload a file (auto-compressed WebP) or paste a direct image URL.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition shrink-0"
            aria-label="Close cover picker"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        )}
      </div>

      {/* Clickable + Drag-and-drop Upload Area */}
      <div
        role="button"
        tabIndex={0}
        onClick={openFilePicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFilePicker();
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          processFile(e.dataTransfer.files?.[0]);
        }}
        className="border-2 border-dashed border-lime-400 dark:border-lime-600/70 bg-lime-50/50 dark:bg-lime-950/25 hover:bg-lime-50 dark:hover:bg-lime-950/40 rounded-2xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3.5 cursor-pointer transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-28 aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800 relative">
            <Image
              src={previewUrl || DEFAULT_FALLBACK_COVER}
              alt="Cover preview"
              fill
              sizes="112px"
              unoptimized={(previewUrl || DEFAULT_FALLBACK_COVER).startsWith("data:")}
              className="object-cover"
            />
          </div>
          <div className="min-w-0 text-center sm:text-left">
            <div className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
              {isProcessing
                ? "Compressing image..."
                : uploadMeta || "Click or drop PNG, JPG, WebP"}
            </div>
            <div className="text-[11px] text-lime-800 dark:text-lime-300 mt-0.5 flex items-center justify-center sm:justify-start gap-1">
              <Check className="w-3 h-3 shrink-0" strokeWidth={2.2} />
              <span>Auto-compressed 1200px WebP</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openFilePicker();
          }}
          disabled={isProcessing}
          className="px-4 py-2 rounded-full bg-white dark:bg-slate-800 hover:bg-lime-100 dark:hover:bg-slate-700 border border-lime-500 dark:border-lime-500/70 text-lime-950 dark:text-lime-300 text-xs font-medium shrink-0 transition shadow-sm flex items-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Upload image</span>
        </button>
      </div>

      {/* Inline URL Toggle & Preview */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => {
            setShowUrlInput((prev) => !prev);
            setErrorMsg("");
          }}
          className="text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-lime-700 dark:hover:text-lime-400 inline-flex items-center gap-1.5 transition"
        >
          <Link2 className="w-3.5 h-3.5" strokeWidth={2} />
          <span>{showUrlInput ? "Hide URL field" : "Or paste an image URL"}</span>
        </button>

        {showUrlInput && (
          <div className="space-y-2.5">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://images.unsplash.com/... or https://your-cdn.com/cover.webp"
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2 text-xs font-mono text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500"
            />
            {previewUrl && (
              <div className="relative aspect-video md:aspect-[31/16] w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                <Image
                  src={previewUrl}
                  alt="Custom URL preview"
                  fill
                  sizes="(max-width: 768px) 100vw, 640px"
                  unoptimized={previewUrl.startsWith("data:")}
                  className="object-cover"
                />
              </div>
            )}
          </div>
        )}
      </div>

      {errorMsg && (
        <p className="text-xs text-rose-600 dark:text-rose-400 font-mono bg-rose-50 dark:bg-rose-950/40 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/70">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
        {canReset && (
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3 h-3" strokeWidth={2} />
            <span>Reset default</span>
          </button>
        )}
        <button
          type="button"
          disabled={isProcessing}
          onClick={handleApply}
          className="px-5 py-2 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal shadow-sm transition"
        >
          Apply cover
        </button>
      </div>
    </div>
  );
}
