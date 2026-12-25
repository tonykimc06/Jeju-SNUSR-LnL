import { NextResponse } from "next/server";
import { readSharedState, writeSharedState } from "@/lib/server-state";
import { hasSupabaseConfig, readSupabaseState } from "@/lib/supabase-state";

export async function GET() {
  const state = hasSupabaseConfig() ? await readSupabaseState() : await readSharedState();
  return NextResponse.json(state);
}

export async function POST(request: Request) {
  if (hasSupabaseConfig()) {
    return NextResponse.json({ ok: false, message: "Supabase mode uses action endpoints." }, { status: 405 });
  }
  const state = await request.json();
  await writeSharedState(state);
  return NextResponse.json({ ok: true });
}
