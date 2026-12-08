"use client";

import React, { useState, useRef } from "react";
import { FaImage, FaLink, FaUpload, FaCheck, FaRotateLeft, FaXmark } from "react-icons/fa6";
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
      className={`bg-white border border-slate-200 rounded-3xl shadow-xl text-left ${
        compact ? "p-4 sm:p-5 space-y-4" : "p-5 sm:p-6 space-y-4"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-lime-100 text-lime-800 flex items-center justify-center text-xs">
            <FaImage />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Set Custom Cover Image
            </h3>
            <p className="text-[11px] text-slate-500">
              Upload your own image file or paste any custom image URL
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition"
            aria-label="Close cover picker"
          >
            <FaXmark className="text-xs" />
          </button>
        )}
      </div>

      {/* Mode Switch Tabs */}
      <div className="inline-flex bg-slate-100 p-1 rounded-full gap-1">
        <button
          type="button"
          onClick={() => setActiveMode("upload")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
            activeMode === "upload"
              ? "bg-lime-400 text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FaUpload className="text-[10px]" />
          <span>Upload Local Image</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveMode("url")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 ${
            activeMode === "url"
              ? "bg-lime-400 text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FaLink className="text-[10px]" />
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
          className="border-2 border-dashed border-lime-400 bg-lime-50/60 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={previewUrl || DEFAULT_FALLBACK_COVER}
              alt="Cover preview"
              className="w-24 h-14 object-cover rounded-xl border border-slate-200 shrink-0 bg-slate-100"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate">
                {isProcessing
                  ? "Compressing image..."
                  : uploadMeta || "Drop PNG, JPG, or WebP here"}
              </div>
              <div className="text-[11px] text-lime-800 font-semibold mt-0.5 flex items-center gap-1">
                <FaCheck className="text-[10px]" />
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
            className="px-4 py-2 rounded-full bg-white hover:bg-lime-100 border border-lime-500 text-lime-950 text-xs font-bold shrink-0 transition shadow-sm"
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
              className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-mono text-slate-900 focus:outline-none focus:border-lime-500"
            />
          </div>
          {previewUrl && (
            <div className="aspect-[21/9] max-h-36 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={previewUrl}
                alt="Custom URL preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <p className="text-xs text-rose-600 font-mono bg-rose-50 px-3 py-2 rounded-xl border border-rose-200">
          {errorMsg}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <span className="text-[11px] text-slate-500">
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
            className="px-3.5 py-2 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <FaRotateLeft className="text-[10px]" />
            <span>Reset Default</span>
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleApply}
            className="px-5 py-2 rounded-full lime-cta-btn disabled:opacity-50 text-xs font-bold shadow-sm transition"
          >
            Apply Custom Cover
          </button>
        </div>
      </div>
    </div>
  );
}
