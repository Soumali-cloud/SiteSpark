// Do not trust the browser's "Content-Type": check the file's first bytes ("magic numbers").
export function detectImageType(b: Uint8Array): { mime: string; ext: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { mime: "image/png", ext: "png" };
  const riff = String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
  if (riff) return { mime: "image/webp", ext: "webp" };
  return null;
}

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
