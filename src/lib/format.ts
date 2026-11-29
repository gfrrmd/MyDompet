const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export const formatRupiah = (n: number): string => rupiah.format(Math.round(n)).replace(/\s/g, "");

export const digitsOnly = (s: string): string => s.replace(/\D/g, "");

export const groupDigits = (digits: string): string =>
  digits ? new Intl.NumberFormat("id-ID").format(Number(digits)) : "";

export const toNumber = (digits: string): number => (digits ? Number(digits) : 0);

const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" });

export const formatDateTime = (ts: number): string =>
  `${dateFmt.format(ts)}, ${timeFmt.format(ts).replace(".", ":")}`;

export const formatTime = (ts: number): string => timeFmt.format(ts).replace(".", ":");

export const formatDateGroup = (ts: number): string => {
  const d = new Date(ts);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Hari ini";
  if (d.toDateString() === yesterday.toDateString()) return "Kemarin";
  return dateFmt.format(d);
};

export const initials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("") || "A";

export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? "";
