/** Parser QRIS (standar EMV QR Code Merchant-Presented Mode). */

export interface QrisInfo {
  merchant: string;
  city?: string;
  nmid?: string;
  /** Nominal tetap (QRIS dinamis). Undefined jika pembeli mengisi sendiri. */
  amount?: number;
  /** Biaya layanan dari merchant (tetap atau persen), sudah dihitung dalam rupiah. */
  fee?: number;
  dynamic: boolean;
}

const readTlv = (s: string): [string, string][] | null => {
  const out: [string, string][] = [];
  let i = 0;
  while (i < s.length) {
    if (i + 4 > s.length) return null;
    const id = s.slice(i, i + 2);
    const len = Number(s.slice(i + 2, i + 4));
    if (!Number.isInteger(len) || i + 4 + len > s.length) return null;
    out.push([id, s.slice(i + 4, i + 4 + len)]);
    i += 4 + len;
  }
  return out;
};

const crc16 = (str: string): string => {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
};

export function parseQris(raw: string): QrisInfo | null {
  const text = raw.trim();
  if (!text.startsWith("000201") || text.length < 30) return null;

  const crcPos = text.lastIndexOf("6304");
  if (crcPos < 0 || text.length !== crcPos + 8) return null;
  if (crc16(text.slice(0, crcPos + 4)) !== text.slice(crcPos + 4).toUpperCase()) return null;

  const tags = readTlv(text);
  if (!tags) return null;
  const get = (id: string) => tags.find(([k]) => k === id)?.[1];

  const merchant = get("59")?.trim();
  if (!merchant) return null;
  if (get("58") && get("58") !== "ID") return null;
  if (get("53") && get("53") !== "360") return null;

  let nmid: string | undefined;
  let isQris = false;
  for (const [id, val] of tags) {
    const n = Number(id);
    if (n < 26 || n > 51) continue;
    const sub = readTlv(val);
    if (!sub) continue;
    const guid = sub.find(([k]) => k === "00")?.[1] ?? "";
    if (/QRIS/i.test(guid)) isQris = true;
    if (id === "51") nmid = sub.find(([k]) => k === "02")?.[1] ?? nmid;
  }
  if (!isQris && !nmid) return null;

  const dynamic = get("01") === "12";
  const amtRaw = get("54");
  const base = amtRaw ? Math.round(parseFloat(amtRaw)) : undefined;
  const amount = base && base > 0 ? base : undefined;

  let fee: number | undefined;
  const feeKind = get("55");
  if (feeKind === "02" && get("56")) fee = Math.round(parseFloat(get("56") as string));
  if (feeKind === "03" && get("57") && amount) fee = Math.round((amount * parseFloat(get("57") as string)) / 100);

  return { merchant, city: get("60")?.trim() || undefined, nmid, amount, fee: fee && fee > 0 ? fee : undefined, dynamic };
}
