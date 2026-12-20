"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Check, Image as ImageIcon, Link2, RotateCcw, Upload, X } from "lucide-react";
import { compressImageFileToDataUrl } from "@/lib/image-utils";

const DEFAULT_FALLBACK_COVER =
  "https://images.unsplash.com/photo-1677442136019-21780efad99a?q=80&w=1600";

interface CoverImagePickerProps {
  currentCover: string;
  onApplyCover: (newCoverUrl: string, isCustom?: boolean) => void;
  onCancel?: () => void;
  compact?: boolean;
}

export function CoverImagePicker({
  currentCover,
  onApplyCover,
  onCancel,
  compact = false,
}: CoverImagePickerProps) {
  const [activeMode, setActiveMode] = useState<"upload" | "url">("upload");
  const [previewUrl, setPreviewUrl] = useState(currentCover || DEFAULT_FALLBACK_COVER);
  const [urlInput, setUrlInput] = useState(
    currentCover && !currentCover.startsWith("data:") ? currentCover : ""
  );
  const [uploadMeta, setUploadMeta] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelected = async (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg("");
    setIsProcessing(true);

    try {
      const { dataUrl, width, height, sizeKb } = await compressImageFileToDataUrl(file);
      setPreviewUrl(dataUrl);
      setUploadMeta(`${file.name} (${width}×${height} • ${sizeKb} KB WebP ready)`);
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not process image file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUrlPreview = (val: string) => {
    setUrlInput(val);
    setErrorMsg("");
    if (val.trim().startsWith("http://") || val.trim().startsWith("https://") || val.trim().startsWith("/")) {
      setPreviewUrl(val.trim());
      setUploadMeta("");
    }
  };

  const handleApply = () => {
    const finalCover =
      activeMode === "url" && urlInput.trim() ? urlInput.trim() : previewUrl;

    if (!finalCover) {
      setErrorMsg("Please upload an image or enter a valid image URL.");
      return;
    }

    onApplyCover(finalCover, true);
  };

  return (
    <div
      className={`card-pastel-primary rounded-2xl text-left ${
        compact ? "p-4 sm:p-5 space-y-4" : "p-5 sm:p-6 space-y-4"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-lime-100 dark:bg-lime-900/40 text-lime-800 dark:text-lime-300 flex items-center justify-center text-xs">
            <ImageIcon className="w-4 h-4" strokeWidth={2} />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Set Custom Cover Image
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Upload your own image file or paste any custom image URL
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition"
            aria-label="Close cover picker"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        )}
      </div>

      {/* Mode Switch Tabs */}
      <div className="inline-flex bg-slate-100 dark:bg-slate-800 p-1 rounded-full gap-1">
        <button
          type="button"
          onClick={() => setActiveMode("upload")}
          className={`px-4 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${
            activeMode === "upload"
              ? "bg-lime-400 text-slate-800 shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100"
          }`}
        >
          <Upload className="w-3 h-3" strokeWidth={2} />
          <span>Upload Local Image</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveMode("url")}
          className={`px-4 py-1.5 rounded-full text-xs font-medium transition flex items-center gap-1.5 ${
            activeMode === "url"
              ? "bg-lime-400 text-slate-800 shadow-sm"
              : "text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-slate-100"
          }`}
        >
          <Link2 className="w-3 h-3" strokeWidth={2} />
          <span>Paste Custom URL</span>
        </button>
      </div>

      {activeMode === "upload" ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileSelected(e.dataTransfer.files?.[0]);
          }}
          className="border-2 border-dashed border-lime-400 dark:border-lime-600/70 bg-lime-50/60 dark:bg-lime-950/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <Image
              src={previewUrl || DEFAULT_FALLBACK_COVER}
              alt="Cover preview"
              width={96}
              height={56}
              unoptimized={(previewUrl || DEFAULT_FALLBACK_COVER).startsWith("data:")}
              className="w-24 h-14 object-cover rounded-xl border border-slate-200 dark:border-slate-700 shrink-0 bg-slate-100 dark:bg-slate-800"
            />
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                {isProcessing
                  ? "Compressing image..."
                  : uploadMeta || "Drop PNG, JPG, or WebP here"}
              </div>
              <div className="text-[11px] text-lime-800 dark:text-lime-300 font-medium mt-0.5 flex items-center gap-1">
                <Check className="w-3 h-3" strokeWidth={2.2} />
                <span>Auto-compressed (1200px WebP) &amp; saved to DB</span>
              </div>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="px-4 py-2 rounded-full bg-white dark:bg-slate-800 hover:bg-lime-100 dark:hover:bg-slate-700 border border-lime-500 dark:border-lime-500/70 text-lime-950 dark:text-lime-300 text-xs font-medium shrink-0 transition shadow-sm"
          >
            Browse File...
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => handleUrlPreview(e.target.value)}
              placeholder="https://images.unsplash.com/... or https://your-cdn.com/cover.webp"
              className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-lime-500"
            />
          </div>
          {previewUrl && (
            <div className="relative aspect-[21/9] max-h-36 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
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

      {errorMsg && (
        <p className="text-xs text-rose-600 dark:text-rose-400 font-mono bg-rose-50 dark:bg-rose-950/40 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800/70">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Updates feed cards, hero banner, and OpenGraph image
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPreviewUrl(DEFAULT_FALLBACK_COVER);
              setUrlInput("");
              setUploadMeta("");
              onApplyCover(DEFAULT_FALLBACK_COVER, false);
            }}
            className="px-3.5 py-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3 h-3" strokeWidth={2} />
            <span>Reset Default</span>
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleApply}
            className="px-5 py-2 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-normal shadow-sm transition"
          >
            Apply Custom Cover
          </button>
        </div>
      </div>
    </div>
  );
}
