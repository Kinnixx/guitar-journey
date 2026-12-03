import Link from "next/link";
import { redirect } from "next/navigation";
import { submitCredentials } from "./actions";
import { serverSupabase, supabaseConfig } from "../../lib/supabase/server";

const messages: Record<string, string> = {
  invalid: "Vérifie ton adresse et ton mot de passe (8 caractères minimum), ou confirme ton adresse si tu viens de créer ton compte.",
  verify: "Si le compte a pu être créé, tu recevras un lien pour confirmer ton adresse.",
  unavailable: "L’opération a échoué. Réessaie dans un instant.",
  confirmation: "Ce lien est invalide ou a expiré.",
};

export default async function Login({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const configured = Boolean(supabaseConfig());
  if (configured && !status) {
    const client = await serverSupabase();
    const { data } = await client.auth.getClaims();
    if (data?.claims?.sub) redirect("/");
  }
  const notice = status && Object.hasOwn(messages, status) ? messages[status] : null;
  return <main className="account-shell">
    <article className="panel account-panel">
      <p className="eyebrow">GUITAR JOURNEY</p>
      <h1>Ton espace de pratique</h1>
      <p>Retrouve tes morceaux et tes séances sur tes appareils.</p>
      {!configured ? <p role="status">Le journal web n’est pas encore connecté à Supabase. L’ancien prototype reste accessible séparément.</p> :
        <form action={submitCredentials} className="account-form">
          <label>Adresse e-mail<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
          <label>Mot de passe<input name="password" type="password" autoComplete="current-password" minLength={8} maxLength={128} required /></label>
          <div className="account-actions">
            <button type="submit" className="primary-button" name="intent" value="login">Se connecter</button>
            <button type="submit" className="ghost-button" name="intent" value="signup">Créer un compte</button>
          </div>
        </form>}
      {notice && <p role="status">{notice}</p>}
      <Link href="/demo">Ouvrir le prototype local</Link>
    </article>
  </main>;
}
