import type { Tx } from "../store";

const inThisMonth = (t: Tx): boolean => {
  const now = new Date();
  const d = new Date(t.createdAt);
  return (
    t.status === "success" &&
    t.direction === "out" &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
};

export const monthlySpend = (history: Tx[]): number =>
  history.filter(inThisMonth).reduce((a, t) => a + t.amount, 0);

export const spendByCategory = (history: Tx[]): { label: string; total: number }[] => {
  const map = new Map<string, number>();
  history.filter(inThisMonth).forEach((t) => {
    const key = t.type === "transfer" ? "Transfer" : t.type === "qris" ? "QRIS" : t.category ?? "Layanan";
    map.set(key, (map.get(key) ?? 0) + t.amount);
  });
  return [...map.entries()].map(([label, total]) => ({ label, total })).sort((a, b) => b.total - a.total);
};
