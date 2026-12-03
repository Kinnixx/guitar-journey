import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { isAvailableDate, mutationInput } from "../lib/journal-validation.ts";

test("validation respects dates, timezone, integer and note limits", () => {
  const now = new Date("2026-12-03T23:15:00Z");
  assert.equal(isAvailableDate("2026-12-04", "Europe/Paris", now), true);
  assert.equal(isAvailableDate("2026-12-04", "America/New_York", now), false);
  assert.equal(isAvailableDate("2026-02-31", "Europe/Paris", now), false);
  assert.equal(isAvailableDate("2026-12-03", "bad/timezone", now), false);
  const session = { songId: 1, duration: 30, bpm: 80, progress: 10, motivation: 6, notes: "", date: "2026-12-03" };
  function valid(patch) { return mutationInput.safeParse({ kind: "session.create", session: { ...session, ...patch }, zone: "Europe/Paris" }).success; }
  assert.equal(valid({}), true);
  assert.equal(valid({ duration: 1.5 }), false);
  assert.equal(valid({ notes: "a".repeat(4001) }), false);
});

test("migration enforces private journals and consistent song ownership in PostgreSQL", async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated;
      create schema auth; create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
      $$;
      grant usage on schema auth to authenticated;
    `);
    const a = "10000000-0000-0000-0000-000000000001";
    const b = "10000000-0000-0000-0000-000000000002";
    await db.query("insert into auth.users values ($1), ($2)", [a, b]);
    await db.exec(await readFile(new URL("../supabase/migrations/20261203102935_web_foundation.sql", import.meta.url), "utf8"));
    async function useUser(id) {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
      await db.exec("set role authenticated");
    }
    await useUser(a);
    const aSong = (await db.query("insert into public.songs(title,artist,progress,bpm,goal,color) values ('Song A','Artist',0,60,100,'#e8a14b') returning id")).rows[0].id;
    const session = "insert into public.practice_sessions(song_id,practice_date,duration,bpm,progress,motivation) values ($1,current_date - 1,20,60,5,8) returning id";
    const aSession = (await db.query(session, [aSong])).rows[0].id;
    await useUser(b);
    assert.deepEqual((await db.query("select id from public.songs")).rows, []);
    assert.deepEqual((await db.query("select id from public.practice_sessions")).rows, []);
    assert.deepEqual((await db.query("update public.practice_sessions set duration=40 where id=$1 returning id", [aSession])).rows, []);
    assert.deepEqual((await db.query("delete from public.songs where id=$1 returning id", [aSong])).rows, []);
    await assert.rejects(db.query(session, [aSong]), { code: "23503" });
    const bSong = (await db.query("insert into public.songs(title,artist,progress,bpm,goal,color) values ('Song B','Artist',0,60,100,'#e8a14b') returning id")).rows[0].id;
    const bSession = (await db.query(session, [bSong])).rows[0].id;
    assert.deepEqual((await db.query("select id from public.songs")).rows, [{ id: bSong }]);
    assert.deepEqual((await db.query("select id from public.practice_sessions")).rows, [{ id: bSession }]);
    await assert.rejects(db.query("insert into public.practice_sessions(song_id,practice_date,duration,bpm,progress,motivation) values ($1,current_date + 14,20,60,5,8)", [bSong]), { code: "23514" });
    await db.exec("reset role; set role anon");
    await assert.rejects(db.query("select id from public.songs"), { code: "42501" });
    await useUser(a);
    assert.deepEqual((await db.query("select id from public.songs")).rows, [{ id: aSong }]);
    assert.deepEqual((await db.query("select id from public.practice_sessions")).rows, [{ id: aSession }]);
    assert.equal((await db.query("update public.practice_sessions set duration=40 where id=$1 returning duration", [aSession])).rows[0].duration, 40);
    await db.query("delete from public.songs where id=$1", [aSong]);
    assert.deepEqual((await db.query("select id from public.practice_sessions")).rows, []);
    await useUser(b);
    assert.deepEqual((await db.query("select id from public.practice_sessions")).rows, [{ id: bSession }]);
  } finally { await db.close(); }
});
