export type Song = { id: number; title: string; artist: string; progress: number; bpm: number; goal: number; color: string; last: string };
export type Session = { id: number; date: string; songId: number; duration: number; bpm: number; progress: number; motivation: number; notes: string };
export type JournalMutation =
  | { kind: "song.create"; song: Omit<Song, "id" | "last"> }
  | { kind: "song.delete"; id: number }
  | { kind: "session.create"; session: Omit<Session, "id">; zone: string }
  | { kind: "session.update"; session: Session; zone: string }
  | { kind: "session.delete"; id: number };
export type JournalResult = { ok: true; id: number } | { ok: false; message: string };
