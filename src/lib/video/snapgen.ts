import "server-only";

/**
 * SnapGen video gateway (https://docs.snapgen.org). Text-to-video models such as
 * Seedance 2.0, billed per output second from a prepaid balance (failed runs are free).
 * Async: create -> poll -> download through /content with the server key.
 */
const BASE = process.env.SNAPGEN_BASE_URL ?? "https://api.snapgen.org/v1";
export const SNAPGEN_DEFAULT_MODEL = process.env.SNAPGEN_VIDEO_MODEL ?? "seedance-2.0-t2v";

export function snapgenConfigured() {
  return !!process.env.SNAPGEN_API_KEY;
}

function key(): string {
  const k = process.env.SNAPGEN_API_KEY;
  if (!k) throw new Error("SNAPGEN_API_KEY belum diisi di Vercel.");
  return k;
}

export type SnapgenVideoInput = {
  prompt: string;
  model?: string;
  seconds?: number;              // 4–15
  aspectRatio?: "9:16" | "16:9" | "1:1" | "4:3" | "3:4";
  resolution?: "480p" | "720p" | "1080p";
  audio?: boolean;
};

export async function createTextVideo(input: SnapgenVideoInput): Promise<{ videoId: string; model: string }> {
  const model = input.model ?? SNAPGEN_DEFAULT_MODEL;
  const res = await fetch(`${BASE}/videos`, {
    method: "POST",
    headers: { authorization: `Bearer ${key()}`, "content-type": "application/json" },
    body: JSON.stringify({
      model,
      prompt: input.prompt.slice(0, 4000),
      seconds: String(Math.max(4, Math.min(15, Math.round(input.seconds ?? 8)))),
      aspect_ratio: input.aspectRatio ?? "9:16",
      resolution: input.resolution ?? "720p",
      generate_audio: input.audio ?? true,
    }),
    signal: AbortSignal.timeout(60_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`SnapGen ${res.status}: ${JSON.stringify(body?.error ?? body).slice(0, 300)}`);
  const videoId = body?.id ?? body?.data?.id;
  if (!videoId) throw new Error(`SnapGen: tidak ada id video (${JSON.stringify(body).slice(0, 200)})`);
  return { videoId: String(videoId), model };
}

export type SnapgenStatus = { status: "pending" | "ready" | "failed"; url?: string; error?: string; progress?: number };

export async function getTextVideo(videoId: string, model: string): Promise<SnapgenStatus> {
  const res = await fetch(`${BASE}/videos/${encodeURIComponent(videoId)}?model=${encodeURIComponent(model)}`, {
    headers: { authorization: `Bearer ${key()}` },
    signal: AbortSignal.timeout(30_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`SnapGen ${res.status}: ${JSON.stringify(body?.error ?? body).slice(0, 300)}`);
  return normalizeSnapgen(body?.data ?? body);
}

export function normalizeSnapgen(d: Record<string, unknown>): SnapgenStatus {
  const s = String(d?.status ?? "").toLowerCase();
  const result = (d?.result ?? {}) as { urls?: string[]; url?: string };
  const url = result.urls?.[0] ?? result.url ?? (d?.video_url as string | undefined);
  if (["completed", "succeeded", "success", "done"].includes(s)) return { status: "ready", url };
  if (["failed", "error", "expired", "cancelled"].includes(s)) {
    const e = d?.error as { message?: string } | string | undefined;
    return { status: "failed", error: typeof e === "string" ? e : e?.message ?? s };
  }
  return { status: "pending", progress: typeof d?.progress === "number" ? d.progress : undefined };
}

/** Streams the finished file. Used by /api/media so the key never reaches the browser. */
export async function fetchTextVideoContent(videoId: string, model: string): Promise<Response> {
  return fetch(`${BASE}/videos/${encodeURIComponent(videoId)}/content?model=${encodeURIComponent(model)}`, {
    headers: { authorization: `Bearer ${key()}` },
    redirect: "follow",
    signal: AbortSignal.timeout(120_000),
  });
}
