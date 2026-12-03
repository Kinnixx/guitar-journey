import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { confirmEmail } from "./actions";
import { supabaseConfig } from "../../../lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default async function ConfirmPage({ searchParams }: {
  searchParams: Promise<{ token_hash?: string | string[]; type?: string | string[] }>;
}) {
  const params = await searchParams;
  if (!supabaseConfig() || params.type !== "email" || typeof params.token_hash !== "string"
    || !/^[A-Za-z0-9._~-]{16,512}$/.test(params.token_hash)) redirect("/login?status=confirmation");

  return <main className="account-shell">
    <article className="panel account-panel">
      <p className="eyebrow">GUITAR JOURNEY</p>
      <h1>Confirme ton adresse e-mail</h1>
      <p>Un dernier clic pour ouvrir ton journal de pratique.</p>
      <form action={confirmEmail}>
        <input type="hidden" name="token_hash" value={params.token_hash} />
        <button type="submit" className="primary-button">Confirmer mon adresse</button>
      </form>
    </article>
  </main>;
}
