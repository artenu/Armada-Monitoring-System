/** Sisi terpanjang setelah diperkecil; teks dokumen di foto masih terbaca jelas */
const MAX_SIDE = 2000;
/** Kualitas JPEG/WebP (0–1) */
const QUALITY = 0.8;
/** Gambar di bawah ukuran ini dikirim apa adanya */
const MIN_BYTES = 500 * 1024;
const COMPRESSIBLE = ["image/jpeg", "image/png", "image/webp"];

/**
 * Perkecil foto sebelum diunggah. PDF / Word / Excel tidak diubah.
 * Bila gagal atau hasilnya tidak lebih kecil, berkas asli yang dikirim.
 */
export const compressImage = async (file: File): Promise<File> => {
  if (!COMPRESSIBLE.includes(file.type) || file.size < MIN_BYTES) {
    return file;
  }

  let bitmap: ImageBitmap;
  try {
    // "from-image": ikuti rotasi EXIF, jadi foto HP tidak miring
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file; // gambar rusak / format tak didukung browser: biar backend yang menilai
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }
  // PNG transparan → latar putih (JPEG tidak punya transparansi)
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const outType = file.type === "image/webp" ? "image/webp" : "image/jpeg";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, outType, QUALITY),
  );
  if (!blob || blob.size >= file.size) {
    return file;
  }

  // Ekstensi harus sesuai isi: backend mengecek pasangan ekstensi + MIME
  const ext = outType === "image/webp" ? ".webp" : ".jpg";
  const name = file.name.replace(/\.[^.]+$/, "") + ext;
  return new File([blob], name, {
    type: outType,
    lastModified: file.lastModified,
  });
};
