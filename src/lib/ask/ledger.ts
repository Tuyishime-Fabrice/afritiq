/** The daily spending limit of Ask AFRITIQ. Before a question goes out, the most it could cost is set aside, so the limit holds even when many
    people ask at once. The file holds a date and an amount, nothing about anybody. If it cannot be written, the count lives in memory. */
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export interface Ledger { /** sets money aside, or says no */ reserve(most: number, limit: number): boolean; /** puts the true cost in the place of what was set aside */ settle(most: number, real: number): void; spent(): number }
export function ledger(file: string | null, today = () => new Date().toISOString().slice(0, 10)): Ledger {
  let day = today(), sum = 0;
  if (file) try { const j = JSON.parse(readFileSync(file, "utf8")); if (j.day === day && Number.isFinite(j.spent) && j.spent >= 0) sum = j.spent; } catch { /* no file yet */ }
  const turn = () => { const now = today(); if (now !== day) { day = now; sum = 0; } }, keep = () => { if (file) try { mkdirSync(dirname(file), { recursive: true }); writeFileSync(`${file}.new`, JSON.stringify({ day, spent: Math.round(sum * 1e6) / 1e6 })); renameSync(`${file}.new`, file); } catch { /* the count goes on in memory */ } };
  return {
    reserve(most, limit) { turn(); if (sum + most > limit) return false; sum += most; keep(); return true; },
    settle(most, real) { const was = day; turn(); if (was === day) { sum = Math.max(0, sum - most + real); keep(); } },
    spent() { turn(); return sum; },
  };
}
