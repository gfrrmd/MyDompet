import type { Party, Tx } from "../store";

/** Penerima unik dari riwayat transfer berhasil, terbaru dulu. Kosong jika belum pernah transfer. */
export const recentRecipients = (history: Tx[], limit = 10): Party[] => {
  const seen = new Set<string>();
  const out: Party[] = [];
  for (const t of history) {
    if (t.type !== "transfer" || t.status !== "success" || !t.party) continue;
    const key = `${t.party.kind}|${t.party.bank ?? ""}|${t.party.number}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(t.party);
    if (out.length >= limit) break;
  }
  return out;
};
