import { useStore } from "../store";

const hex = (b: ArrayBuffer | Uint8Array): string =>
  [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, "0")).join("");

export const newSalt = (): string => {
  const a = new Uint8Array(8);
  crypto.getRandomValues(a);
  return hex(a);
};

export async function hashPin(pin: string, salt: string): Promise<string> {
  const text = `${salt}:${pin}`;
  if (globalThis.crypto?.subtle) {
    return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  }
  let h = 5381;
  for (const c of text) h = ((h << 5) + h + c.charCodeAt(0)) >>> 0;
  return `x${h.toString(16)}`;
}

export const isWeakPin = (p: string): boolean =>
  /^(\d)\1+$/.test(p) || "0123456789".includes(p) || "9876543210".includes(p);

let fails = 0;
let lockUntil = 0;

/** Mengembalikan pesan error, atau null jika PIN benar. */
export async function verifyPin(pin: string): Promise<string | null> {
  const now = Date.now();
  if (now < lockUntil) return `Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil((lockUntil - now) / 1000)} detik.`;
  const { pinHash, pinSalt } = useStore.getState();
  if ((await hashPin(pin, pinSalt)) === pinHash) {
    fails = 0;
    return null;
  }
  fails += 1;
  if (fails >= 5) {
    fails = 0;
    lockUntil = Date.now() + 30_000;
    return "PIN salah 5 kali. Coba lagi dalam 30 detik.";
  }
  return `PIN salah. Sisa percobaan ${5 - fails}.`;
}
