import { getSupabaseServerClientOrThrow } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Daglig "keep-alive" som hindrer at Supabase sitt gratisprosjekt pauses
// etter 7 dager uten databaseaktivitet.
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  try {
    const client = getSupabaseServerClientOrThrow();
    const { error } = await client.from("settings").select("id").limit(1);

    if (error) {
      return Response.json({ ok: false, error: error.message }, { status: 500 });
    }

    return Response.json({ ok: true, checkedAt: new Date().toISOString() });
  } catch {
    return Response.json(
      { ok: false, error: "Kunne ikke kontakte Supabase" },
      { status: 500 },
    );
  }
}
