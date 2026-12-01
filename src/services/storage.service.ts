import { CV_MIME_TYPE, MAX_CV_SIZE_BYTES } from "@/lib/constants";
import { ServiceError } from "./errors";

export interface StoredFile {
  name: string;
  size: number;
  /** Local object URL. Swap this service for Vercel Blob later; callers keep using `name` and `url`. */
  url: string;
}

export const storageService = {
  previewCv(file: File): StoredFile {
    if (file.type !== CV_MIME_TYPE) throw new ServiceError("invalid_file_type");
    if (file.size > MAX_CV_SIZE_BYTES) throw new ServiceError("file_too_large");
    return { name: file.name, size: file.size, url: URL.createObjectURL(file) };
  },

  previewImage(file: File): StoredFile {
    if (!file.type.startsWith("image/")) throw new ServiceError("invalid_file_type");
    return { name: file.name, size: file.size, url: URL.createObjectURL(file) };
  },

  /**
   * Shrinks an image and returns it as a data URL, so it survives a reload (object URLs don't).
   * Used for job covers, which are kept in localStorage; swap for Vercel Blob later.
   */
  async imageToDataUrl(file: File, maxWidth = 1200): Promise<string> {
    if (!file.type.startsWith("image/")) throw new ServiceError("invalid_file_type");
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxWidth / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/webp", 0.8);
  },

  release(url: string) {
    URL.revokeObjectURL(url);
  },
};
