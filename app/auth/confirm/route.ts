import { NextResponse, type NextRequest } from "next/server";
import { serverSupabase, supabaseConfig } from "../../../lib/supabase/server";

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  if (supabaseConfig() && tokenHash && request.nextUrl.searchParams.get("type") === "email") {
    const client = await serverSupabase();
    const { error } = await client.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
    if (!error) return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.redirect(new URL("/login?status=confirmation", request.url));
}
