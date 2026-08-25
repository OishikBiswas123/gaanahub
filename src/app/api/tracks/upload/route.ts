import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";
import { auth } from "@/lib/auth";
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit";

const ALLOWED_AUDIO_TYPES = [
  "audio/mpeg", "audio/mp3", "audio/wav", "audio/wave", "audio/x-wav",
  "audio/flac", "audio/x-flac", "audio/aac", "audio/ogg", "audio/webm",
  "audio/mp4", "audio/x-m4a", "audio/aiff", "audio/x-aiff",
];

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg", "image/jpg", "image/png", "image/webp",
];

const MAX_AUDIO_SIZE = 50 * 1024 * 1024;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rlKey = `upload:${(session.user as any).id}`;
    const { allowed, resetAt } = rateLimit(rlKey, 20, 60 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { error: "Upload limit reached. Try again later." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((resetAt - Date.now()) / 1000)) } }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const type = formData.get("type") as string;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    if (type === "audio") {
      const ext = file.name.split(".").pop()?.toLowerCase();
      const validExts = ["mp3", "wav", "flac", "aac", "ogg", "webm", "m4a", "aiff"];
      if (!validExts.includes(ext || "")) {
        return NextResponse.json(
          { error: "Invalid audio format. Accepted: MP3, WAV, FLAC, AAC, OGG, M4A, AIFF" },
          { status: 400 }
        );
      }
      if (file.size > MAX_AUDIO_SIZE) {
        return NextResponse.json(
          { error: "Audio file too large. Maximum size is 50MB" },
          { status: 400 }
        );
      }
    } else if (type === "cover") {
      const ext = file.name.split(".").pop()?.toLowerCase();
      const validExts = ["jpg", "jpeg", "png", "webp"];
      if (!validExts.includes(ext || "")) {
        return NextResponse.json(
          { error: "Invalid image format. Accepted: JPG, PNG, WebP" },
          { status: 400 }
        );
      }
      if (file.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          { error: "Image file too large. Maximum size is 10MB" },
          { status: 400 }
        );
      }
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = file.name.split(".").pop();
    const filename = `${uuidv4()}.${ext}`;

    const uploadDir =
      type === "audio"
        ? join(process.cwd(), "public", "uploads", "audio")
        : type === "avatar"
        ? join(process.cwd(), "public", "uploads", "avatars")
        : join(process.cwd(), "public", "uploads", "covers");

    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), buffer);

    const url = `/uploads/${type === "audio" ? "audio" : type === "avatar" ? "avatars" : "covers"}/${filename}`;

    return NextResponse.json({ url, filename }, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}
