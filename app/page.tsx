import { redirect } from "next/navigation";
import { Journal } from "./journal";
import { signOut } from "./login/actions";
import { serverSupabase, supabaseConfig } from "../lib/supabase/server";
import type { Session, Song } from "../lib/journal-types";

export const dynamic = "force-dynamic";

async function allRows<T extends { id: number }>(load: (after: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = [];
  let after = 0;
  while (true) {
    const { data, error } = await load(after);
    if (error || !data) return { data: [], error: true };
    if (!data.length) return { data: rows, error: false };
    rows.push(...data);
    after = data[data.length - 1].id;
  }
}

export default async function Home() {
  if (!supabaseConfig()) redirect("/login");
  const db = await serverSupabase();
  const { data: identity } = await db.auth.getClaims();
  if (!identity?.claims?.sub) redirect("/login");
  const [songs, sessions] = await Promise.all([
    allRows((after) => db.from("songs").select("id,title,artist,progress,bpm,goal,color").gt("id", after).order("id").limit(500)),
    allRows((after) => db.from("practice_sessions").select("id,songId:song_id,date:practice_date,duration,bpm,progress,motivation,notes").gt("id", after).order("id").limit(500)),
  ]);
  if (songs.error || sessions.error) return <main className="account-shell">
    <article className="panel account-panel">
      <h1>Le journal n’a pas pu être chargé.</h1>
      <p>Les données ne sont pas remplacées par une démo. Vérifie la configuration ou réessaie.</p>
      <form method="get" action="/"><button className="primary-button">Réessayer</button></form>
      <form action={signOut}><button className="ghost-button">Se déconnecter</button></form>
    </article>
  </main>;

  return <Journal remote
    initialCloudSongs={(songs.data as Omit<Song, "last">[]).map((song) => ({ ...song, last: "Pas encore travaillé" }))}
    initialCloudSessions={sessions.data as Session[]} />;
}
