import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { readFile } from "fs/promises";
import { join } from "path";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { titleSimilarity } from "@/lib/utils";
import { recognizeWithAudD } from "@/lib/audd";

const TITLE_SIMILARITY_THRESHOLD = 0.85;

interface CheckResult {
  id: string;
  label: string;
  status: "passed" | "warning" | "failed" | "skipped";
  detail: string;
}

async function hashAudioFile(audioFile: string): Promise<string | null> {
  if (!audioFile.startsWith("/uploads/audio/")) return null;
  const filePath = join(process.cwd(), "public", audioFile);
  try {
    const buffer = await readFile(filePath);
    return createHash("sha256").update(buffer).digest("hex");
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, isrc, audioFile, artistName, excludeTrackId } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const checks: CheckResult[] = [];

    const existingTracks = await prisma.track.findMany({
      where: {
        ...(excludeTrackId ? { id: { not: excludeTrackId } } : {}),
      },
      include: {
        artist: { select: { name: true, slug: true } },
      },
    });

    if (isrc) {
      const normalized = String(isrc).toUpperCase().trim();
      const dup = existingTracks.find(
        (t) => t.isrc && t.isrc.toUpperCase().trim() === normalized
      );
      if (dup) {
        checks.push({
          id: "isrc",
          label: "ISRC Uniqueness Check",
          status: "failed",
          detail: `ISRC ${isrc} is already registered to "${dup.title}" by ${dup.artist.name}.`,
        });
      } else {
        checks.push({
          id: "isrc",
          label: "ISRC Uniqueness Check",
          status: "passed",
          detail: `ISRC ${isrc || "N/A"} is not registered on this platform.`,
        });
      }
    } else {
      checks.push({
        id: "isrc",
        label: "ISRC Uniqueness Check",
        status: "skipped",
        detail: "No ISRC provided (auto-generated at submission).",
      });
    }

    const matches = existingTracks
      .map((t) => ({
        title: t.title,
        artist: t.artist.name,
        artistSlug: t.artist.slug,
        similarity: titleSimilarity(title, t.title),
      }))
      .filter((m) => m.similarity >= TITLE_SIMILARITY_THRESHOLD)
      .sort((a, b) => b.similarity - a.similarity);

    if (matches.length > 0) {
      const top = matches[0];
      checks.push({
        id: "title",
        label: "Title Similarity Check",
        status: "failed",
        detail: `High similarity (${Math.round(top.similarity * 100)}%) with "${top.title}" by ${top.artist}.`,
      });
    } else {
      checks.push({
        id: "title",
        label: "Title Similarity Check",
        status: "passed",
        detail: "No matching titles found in the catalog.",
      });
    }

    const audioHash = await hashAudioFile(audioFile);
    if (audioHash) {
      const allAudioFiles = existingTracks.map((t) => t.audioFile);
      let audioDup: string | null = null;
      for (const file of allAudioFiles) {
        if (!file.startsWith("/uploads/audio/")) continue;
        const filePath = join(process.cwd(), "public", file);
        try {
          const buffer = await readFile(filePath);
          const h = createHash("sha256").update(buffer).digest("hex");
          if (h === audioHash) {
            const t = existingTracks.find((x) => x.audioFile === file);
            audioDup = t ? `${t.title} by ${t.artist.name}` : "another track";
            break;
          }
        } catch {
          continue;
        }
      }

      if (audioDup) {
        checks.push({
          id: "audio",
          label: "Audio Fingerprint Check",
          status: "failed",
          detail: `This exact audio file is already in use by "${audioDup}".`,
        });
      } else {
        checks.push({
          id: "audio",
          label: "Audio Fingerprint Check",
          status: "passed",
          detail: "Audio fingerprint is unique on this platform.",
        });
      }
    } else {
      checks.push({
        id: "audio",
        label: "Audio Fingerprint Check",
        status: "skipped",
        detail: "Could not verify audio fingerprint.",
      });
    }

    checks.push({
      id: "ownership",
      label: "Ownership Declaration",
      status: "passed",
      detail: "Artist must confirm they own the full rights to this recording.",
    });

    const settings = await prisma.platformSettings.findMany();
    const settingsObj: Record<string, string> = {};
    settings.forEach((s) => {
      settingsObj[s.key] = s.value;
    });

    const externalEnabled = settingsObj.audio_fingerprint_service === "enabled";
    const auddToken = settingsObj.audd_api_token || process.env.AUDD_API_TOKEN || "";

    if (externalEnabled && auddToken && audioFile) {
      if (!audioFile.startsWith("/uploads/audio/")) {
        checks.push({
          id: "worldwide",
          label: "Worldwide Song Recognition (AudD)",
          status: "skipped",
          detail: "Audio file not found for worldwide recognition.",
        });
      } else {
        const filePath = join(process.cwd(), "public", audioFile);
        const recognition = await recognizeWithAudD(auddToken, filePath);

        if (recognition.matched) {
          checks.push({
            id: "worldwide",
            label: "Worldwide Song Recognition (AudD)",
            status: "failed",
            detail: `This audio matches "${recognition.title}" by ${recognition.artist || "unknown"}${recognition.isrc ? ` (ISRC: ${recognition.isrc})` : ""} in the worldwide catalog. Your submission appears to be an existing published song.`,
          });
        } else if (recognition.error) {
          checks.push({
            id: "worldwide",
            label: "Worldwide Song Recognition (AudD)",
            status: "skipped",
            detail: `Could not verify: ${recognition.error}`,
          });
        } else {
          checks.push({
            id: "worldwide",
            label: "Worldwide Song Recognition (AudD)",
            status: "passed",
            detail: "No match found in the worldwide catalog of 160M+ songs — audio appears original.",
          });
        }
      }
    } else if (!externalEnabled) {
      checks.push({
        id: "worldwide",
        label: "Worldwide Song Recognition (AudD)",
        status: "skipped",
        detail: "External fingerprint service is disabled. Enable it in platform settings for true worldwide detection.",
      });
    } else {
      checks.push({
        id: "worldwide",
        label: "Worldwide Song Recognition (AudD)",
        status: "skipped",
        detail: "No AudD API token configured. Add one in platform settings to enable worldwide detection.",
      });
    }

    const failed = checks.filter((c) => c.status === "failed");
    const warnings = checks.filter((c) => c.status === "warning");

    return NextResponse.json({
      overall: failed.length > 0 ? "blocked" : warnings.length > 0 ? "warning" : "passed",
      blocked: failed.length > 0,
      checks,
      externalFingerprintEnabled: externalEnabled,
    });
  } catch (error) {
    console.error("Security check error:", error);
    return NextResponse.json(
      { error: "Security check failed" },
      { status: 500 }
    );
  }
}