"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { serverSupabase, supabaseConfig } from "../../lib/supabase/server";

const credentials = z.object({ email: z.email().max(254), password: z.string().min(8).max(128) });

export async function submitCredentials(form: FormData) {
  if (!supabaseConfig()) redirect("/login?status=configuration");
  const input = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!input.success) redirect("/login?status=invalid");
  const client = await serverSupabase();
  if (form.get("intent") === "signup") {
    const { data, error } = await client.auth.signUp(input.data);
    if (error) redirect("/login?status=unavailable");
    if (data.session) redirect("/");
    redirect("/login?status=verify");
  }
  const { error } = await client.auth.signInWithPassword(input.data);
  if (error) redirect("/login?status=invalid");
  redirect("/");
}

export async function signOut() {
  const client = await serverSupabase();
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) redirect("/login?status=unavailable");
  redirect("/login");
}
