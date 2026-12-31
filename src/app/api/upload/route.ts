import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_BYTES } from "@/lib/constants";
import { checkRateLimit, isOriginAllowed, verifyImageMagicBytes } from "@/lib/security";
import { isSupabaseConfigured } from "@/lib/utils";

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: NextRequest) {
  if (!isOriginAllowed(request.headers.get("origin"))) {
    return NextResponse.json({ error: "Origin not allowed." }, { status: 403 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase Storage is not configured." }, { status: 503 });
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  if (!checkRateLimit(`upload:${user.id}`, 20, 60_000)) {
    return NextResponse.json({ error: "Upload rate limit reached. Try again shortly." }, { status: 429 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please attach an image file." }, { status: 400 });
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, and WebP images are allowed." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return NextResponse.json({ error: "Image must be smaller than 2 MB." }, { status: 400 });
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!verifyImageMagicBytes(buffer, file.type)) {
    return NextResponse.json(
      { error: "File content does not match a valid JPEG, PNG, or WebP image." },
      { status: 400 }
    );
  }

  const ext = EXT_BY_MIME[file.type] || "jpg";
  const filename = `${crypto.randomUUID()}.${ext}`;
  const path = `${user.id}/${filename}`;

  const { error } = await supabase.storage.from("menu-assets").upload(path, buffer, {
    contentType: file.type,
    upsert: false,
    cacheControl: "3600",
  });

  if (error) {
    return NextResponse.json({ error: "Failed to upload image." }, { status: 500 });
  }

  const { data: publicData } = supabase.storage.from("menu-assets").getPublicUrl(path);

  return NextResponse.json(
    { url: publicData.publicUrl, path },
    {
      status: 201,
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}
