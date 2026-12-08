/**
 * Client-side image compression helper for Onnesha Cover Image & Inline Image uploads.
 * Resizes and compresses local image files into a lightweight Data URL so they save reliably
 * into both Neon Postgres (`cover_image TEXT`) and local JSON without external bucket setup.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxWidth: number = 1200,
  quality: number = 0.84
): Promise<{ dataUrl: string; width: number; height: number; sizeKb: number }> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file (PNG, JPG, WebP, or GIF).");
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Image file is too large (max 15 MB).");
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const imageEl = new Image();
      imageEl.onload = () => resolve(imageEl);
      imageEl.onerror = () => reject(new Error("Could not decode image file."));
      imageEl.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context unavailable in this browser.");
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    // Prefer WebP for compact payload, fall back to JPEG if unsupported
    let dataUrl = canvas.toDataURL("image/webp", quality);
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }

    const sizeKb = Math.round((dataUrl.length * 3) / 4 / 1024);
    return {
      dataUrl,
      width: targetWidth,
      height: targetHeight,
      sizeKb,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
