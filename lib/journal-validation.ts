import { z } from "zod";

export const rowId = z.number().int().positive().max(2147483647);
const bpm = z.number().int().min(20).max(400);
const progress = z.number().int().min(0).max(100);
const name = z.string().trim().min(1).max(200);
export const songInput = z.object({ title: name, artist: name, bpm, progress, goal: bpm, color: z.string().regex(/^#[0-9a-f]{6}$/i) });
export const sessionInput = z.object({
  songId: rowId,
  date: z.iso.date(),
  duration: z.number().int().min(1).max(1440),
  bpm, progress,
  motivation: z.number().int().min(1).max(10),
  notes: z.string().trim().max(4000),
});
export const mutationInput = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("song.create"), song: songInput }),
  z.object({ kind: z.literal("song.delete"), id: rowId }),
  z.object({ kind: z.literal("session.create"), session: sessionInput, zone: z.string().max(64) }),
  z.object({ kind: z.literal("session.update"), session: sessionInput.extend({ id: rowId }), zone: z.string().max(64) }),
  z.object({ kind: z.literal("session.delete"), id: rowId }),
]);

export function isAvailableDate(day: string, zone: string, now = new Date()) {
  if (!z.iso.date().safeParse(day).success || day < "1900-01-01") return false;
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
    const get = (kind: string) => parts.find((part) => part.type === kind)?.value;
    return day <= `${get("year")}-${get("month")}-${get("day")}`;
  } catch {
    return false;
  }
}
