/**
 * Client-side image optimization for restaurant logos & food photos.
 * - Resizes to max 1200px (longest side) preserving aspect ratio
 * - Re-encodes to WebP (strips EXIF / GPS metadata automatically via Canvas)
 * - Steps down quality to target ~150-200 KB for fast mobile menu loading
 */
export async function compressImageToWebp(
  file: File,
  options: { maxDimension?: number; targetBytes?: number } = {}
): Promise<File> {
  const maxDimension = options.maxDimension ?? 1200;
  const targetBytes = options.targetBytes ?? 200 * 1024; // ~200 KB target

  if (!file.type.startsWith("image/")) {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

    const qualities = [0.82, 0.72, 0.62, 0.5];
    let bestBlob: Blob | null = null;

    for (const q of qualities) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", q)
      );
      if (!blob) continue;
      bestBlob = blob;
      if (blob.size <= targetBytes) break;
    }

    if (!bestBlob) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "menu-image";
    return new File([bestBlob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}
