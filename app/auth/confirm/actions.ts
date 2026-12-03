"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { serverSupabase, supabaseConfig } from "../../../lib/supabase/server";

const token = z.string().regex(/^[A-Za-z0-9._~-]{16,512}$/);

export async function confirmEmail(form: FormData) {
  const input = token.safeParse(form.get("token_hash"));
  if (!input.success || !supabaseConfig()) redirect("/login?status=confirmation");
  const client = await serverSupabase();
  const { error } = await client.auth.verifyOtp({ token_hash: input.data, type: "email" });
  if (error) redirect("/login?status=confirmation");
  redirect("/");
}
