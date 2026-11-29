import type { Ticket } from "../store";

const hex = (bytes: number): string => {
  const arr = new Uint8Array(bytes);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(arr);
  else for (let i = 0; i < bytes; i++) arr[i] = Math.floor(Math.random() * 256);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
};

/** Membuat tiket baru dengan dua kode QR acak (tap in dan tap out). */
export const makeTicket = (kind: Ticket["kind"], from?: string, to?: string): Ticket => {
  const id = hex(5);
  const tag = kind === "krl" ? "KRL" : "TJ";
  return {
    kind,
    from,
    to,
    qrIn: `MYDOMPET|${tag}|IN|${id}|${hex(8)}`,
    qrOut: `MYDOMPET|${tag}|OUT|${id}|${hex(8)}`,
  };
};
