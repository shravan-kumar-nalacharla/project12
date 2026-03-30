import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@streakdesk/types";

type Client = SupabaseClient<Database>;

interface UploadResult {
  url: string | null;
  error: { message: string } | null;
}

const ALLOWED_IMAGE_EXTS = ["jpg", "jpeg", "png", "gif", "webp"] as const;

function getFileExt(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}

function validateImageFile(
  file: File,
  maxSizeMB: number
): { message: string } | null {
  const ext = getFileExt(file.name);
  if (!ALLOWED_IMAGE_EXTS.includes(ext as (typeof ALLOWED_IMAGE_EXTS)[number])) {
    return { message: "Only JPG, PNG, GIF, and WEBP images are allowed." };
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return { message: `Image must be under ${maxSizeMB} MB.` };
  }
  return null;
}

/**
 * Upload an avatar image. Removes previous avatar files for the user.
 * Bucket: `avatars`, path: `<userId>/<timestamp>.<ext>`
 */
export async function uploadAvatar(
  supabase: Client,
  userId: string,
  file: File
): Promise<UploadResult> {
  if (!userId || !file)
    return { url: null, error: { message: "Missing userId or file." } };

  const validationError = validateImageFile(file, 2);
  if (validationError) return { url: null, error: validationError };

  const ext = getFileExt(file.name);
  const filePath = `${userId}/${Date.now()}.${ext}`;

  // Remove old avatars (best effort)
  const { data: existing } = await supabase.storage
    .from("avatars")
    .list(userId);
  if (existing?.length) {
    const toRemove = existing.map((f) => `${userId}/${f.name}`);
    await supabase.storage.from("avatars").remove(toRemove);
  }

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(filePath, file, { upsert: true });

  if (uploadError) return { url: null, error: uploadError };

  const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
  return { url: data.publicUrl, error: null };
}

/**
 * Upload a post proof image.
 * Bucket: `post-images`, path: `<userId>/<timestamp>.<ext>`
 */
export async function uploadPostImage(
  supabase: Client,
  userId: string,
  file: File
): Promise<UploadResult> {
  if (!userId || !file)
    return { url: null, error: { message: "Missing userId or file." } };

  const validationError = validateImageFile(file, 5);
  if (validationError) return { url: null, error: validationError };

  const ext = getFileExt(file.name);
  const filePath = `${userId}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("post-images")
    .upload(filePath, file, { cacheControl: "3600", upsert: false });

  if (uploadError) return { url: null, error: uploadError };

  const { data } = supabase.storage
    .from("post-images")
    .getPublicUrl(filePath);
  return { url: data.publicUrl, error: null };
}
