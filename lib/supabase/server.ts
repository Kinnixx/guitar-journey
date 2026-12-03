import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || url.includes("YOUR_PROJECT_REF") || !key.startsWith("sb_publishable_") || key.endsWith("REPLACE_ME")) return null;
  return { url, key };
}

export async function serverSupabase() {
  const config = supabaseConfig();
  if (!config) throw new Error("Supabase non configuré.");
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        try {
          for (const { name, value, options } of values) jar.set(name, value, options);
        } catch {
          // Server Components cannot set cookies; proxy refreshes them.
        }
      },
    },
  });
}
