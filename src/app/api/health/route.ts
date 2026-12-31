import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/utils";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type HealthDiagnostic = "ok" | "missing_env" | "db_unreachable" | "schema_missing";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  let databaseOk = false;
  let code: HealthDiagnostic = supabaseConfigured ? "db_unreachable" : "missing_env";

  if (supabaseConfigured) {
    try {
      const supabase = await createServerSupabaseClient();
      const { error } = await supabase
        .from("restaurants")
        .select("id", { head: true, count: "exact" })
        .limit(1);

      if (!error) {
        databaseOk = true;
        code = "ok";
      } else if (
        error.code === "42P01" ||
        error.code === "PGRST205" ||
        /does not exist|schema cache/i.test(error.message || "")
      ) {
        code = "schema_missing";
      } else {
        code = "db_unreachable";
      }
    } catch {
      databaseOk = false;
      code = "db_unreachable";
    }
  }

  const healthy = supabaseConfigured && databaseOk;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      code,
      service: "qrmenu-india",
      timestamp: new Date().toISOString(),
      checks: {
        supabaseConfigured,
        databaseReachable: supabaseConfigured ? databaseOk : false,
        razorpayEnabled: process.env.RAZORPAY_ENABLED === "true",
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}
