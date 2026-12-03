"use server";

import { serverSupabase, supabaseConfig } from "../lib/supabase/server";
import { isAvailableDate, mutationInput } from "../lib/journal-validation";
import type { JournalResult } from "../lib/journal-types";

export async function mutateJournal(input: unknown): Promise<JournalResult> {
  const request = mutationInput.safeParse(input);
  if (!request.success) return { ok: false, message: "Vérifie les champs du formulaire." };
  if (!supabaseConfig()) return { ok: false, message: "Le journal web n’est pas configuré." };
  const db = await serverSupabase();
  const { data: identity } = await db.auth.getClaims();
  if (!identity?.claims?.sub) return { ok: false, message: "Reconnecte-toi pour enregistrer tes modifications." };
  const item = request.data;
  if (item.kind === "song.create") {
    const { data, error } = await db.from("songs").insert(item.song).select("id").single();
    if (!error && data) return { ok: true, id: data.id as number };
  } else if (item.kind === "song.delete" || item.kind === "session.delete") {
    const table = item.kind === "song.delete" ? "songs" : "practice_sessions";
    const { data, error } = await db.from(table).delete().eq("id", item.id).select("id").maybeSingle();
    if (!error && data) return { ok: true, id: item.id };
  } else {
    const s = item.session;
    if (!isAvailableDate(s.date, item.zone)) return { ok: false, message: "Choisis une date valide, aujourd’hui ou dans le passé." };
    const fields = { practice_date: s.date, duration: s.duration, bpm: s.bpm, progress: s.progress, motivation: s.motivation, notes: s.notes };
    const { data, error } = item.kind === "session.update"
      ? await db.from("practice_sessions").update(fields).eq("id", item.session.id).select("id").maybeSingle()
      : await db.from("practice_sessions").insert({ ...fields, song_id: s.songId }).select("id").single();
    if (!error && data) return { ok: true, id: data.id as number };
  }
  return { ok: false, message: "Modification non confirmée. Recharge le journal avant de réessayer." };
}
