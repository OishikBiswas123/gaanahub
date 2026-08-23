import { readFile } from "fs/promises";

const AUDD_MAX_BYTES = 10 * 1024 * 1024;

interface AudDResult {
  matched: boolean;
  title?: string;
  artist?: string;
  album?: string;
  isrc?: string;
  label?: string;
  score?: number;
  error?: string;
}

export async function recognizeWithAudD(
  token: string,
  audioFilePath: string
): Promise<AudDResult> {
  let buffer: Buffer;
  try {
    buffer = await readFile(audioFilePath);
  } catch {
    return { matched: false, error: "Could not read the audio file" };
  }

  if (buffer.byteLength > AUDD_MAX_BYTES) {
    return {
      matched: false,
      error:
        "Audio file exceeds the 10 MB limit of the external recognition service",
    };
  }

  try {
    const formData = new FormData();
    formData.append("api_token", token);
    formData.append(
      "file",
      new Blob([new Uint8Array(buffer).buffer as ArrayBuffer])
    );
    formData.append("return", "apple_music,spotify,deezer");

    const res = await fetch("https://api.audd.io/", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    if (data.status !== "success") {
      return {
        matched: false,
        error:
          (data.error && data.error.error_message) || "Recognition service error",
      };
    }

    if (!data.result) {
      return { matched: false };
    }

    return {
      matched: true,
      title: data.result.title,
      artist: data.result.artist,
      album: data.result.album,
      isrc: data.result.isrc,
      label: data.result.label,
      score: data.result.score,
    };
  } catch (error) {
    console.error("AudD recognition error:", error);
    return { matched: false, error: "Could not reach the recognition service" };
  }
}