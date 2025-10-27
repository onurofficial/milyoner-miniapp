import { NextRequest, NextResponse } from "next/server";
import { kv } from "@/lib/kv";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const address = (body?.address || "").toLowerCase();
    const score = Number(body?.score ?? 0);
    if (!address || !/^0x[a-f0-9]{40}$/.test(address)) {
      return NextResponse.json({ ok: false, error: "Geçersiz adres" }, { status: 400 });
    }
    if (!Number.isFinite(score) || score < 0 || score > 100) {
      return NextResponse.json({ ok: false, error: "Geçersiz skor" }, { status: 400 });
    }

    // Store latest score per address
    await kv.set(`score:${address}`, score);
    // Update leaderboard (use ZSET style via sorted set helpers)
    await kv.zadd("leaderboard", { score, member: address });

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Hata" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(100, Number(searchParams.get("limit") || 20));
    const items = await kv.zrange("leaderboard", -limit, -1, { withScores: true });
    // zrange returns ascending; we need descending
    const entries: { address: string; score: number }[] = [];
    for (let i = 0; i < items.length; i += 2) {
      const member = String(items[i]);
      const sc = Number(items[i+1]);
      entries.push({ address: member, score: sc });
    }
    entries.sort((a,b)=>b.score - a.score);
    return NextResponse.json({ ok: true, data: entries });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Hata" }, { status: 500 });
  }
}
