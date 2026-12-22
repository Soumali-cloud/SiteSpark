"use client";

// Shrinks a picked image in the browser BEFORE it is stored or uploaded.
// Why: phone photos are 3-8 MB; websites need ~1600px. Smaller files = faster sites,
// cheaper storage, and small enough to embed directly when no storage is configured.
export async function shrinkImage(file: File, kind: "logo" | "photo"): Promise<Blob> {
  const max = kind === "logo" ? 480 : 1600;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  // Logos keep transparency (PNG); photos become compact JPEG.
  const type = kind === "logo" ? "image/png" : "image/jpeg";
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("resize failed"))), type, 0.82));
}

export const blobToDataUrl = (b: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(b);
  });
