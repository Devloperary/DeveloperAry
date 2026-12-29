import { NextResponse, type NextRequest } from "next/server";
import { MUSIC } from "@/config/site";
import { storageConfigured, signedAudioUrl } from "@/lib/storage";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (process.env.NEXT_PUBLIC_MUSIC_ENABLED === "false" || !storageConfigured) {
    return NextResponse.json({ error: "Music is off" }, { status: 404 });
  }

  const { id } = await params;
  const track = MUSIC.tracks.find((t) => t.id === id);
  if (!track) return NextResponse.json({ error: "Unknown track" }, { status: 404 });

  // Only answer requests made by your own pages, not by other websites.
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const url = await signedAudioUrl(track.key);
    return NextResponse.json(
      { url, expiresAt: Date.now() + 55 * 60 * 1000 },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Could not create link" }, { status: 500 });
  }
}