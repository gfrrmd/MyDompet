import { useMemo } from "react";
import { motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, ChartPieSlice } from "@phosphor-icons/react";
import { useStore } from "../store";
import { spendByCategory } from "../lib/stats";
import { formatRupiah } from "../lib/format";
import { Card, EmptyState } from "../components/ui";
import CountUp from "../components/CountUp";

export default function Summary() {
  const balance = useStore((s) => s.balance);
  const history = useStore((s) => s.history);
  const hide = useStore((s) => s.hideBalance);
  const rows = useMemo(() => spendByCategory(history), [history]);
  const spent = rows.reduce((a, r) => a + r.total, 0);

  const income = useMemo(() => {
    const now = new Date();
    return history
      .filter((t) => t.status === "success" && t.direction === "in" && new Date(t.createdAt).getMonth() === now.getMonth() && new Date(t.createdAt).getFullYear() === now.getFullYear())
      .reduce((a, t) => a + t.amount, 0);
  }, [history]);

  const empty = history.length === 0;
  const mask = (n: number) => (hide ? "Rp ••••" : formatRupiah(n));

  return (
    <div>
      <header className="px-5 pb-3 pt-[max(env(safe-area-inset-top),24px)]">
        <h1 className="text-xl font-extrabold tracking-tight">Ringkasan</h1>
        <p className="mt-1 text-sm text-muted">Arus keuangan bulan ini</p>
      </header>

      <div className="space-y-4 px-4">
        <Card>
          <p className="text-[13px] text-muted">Total saldo</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight">{hide ? "Rp ••••••" : <CountUp to={balance} />}</p>
        </Card>

        {empty && (
          <Card>
            <EmptyState icon={<ChartPieSlice size={30} weight="duotone" />} title="Ringkasan masih kosong" body="Belum ada transaksi. Ringkasan pengeluaran dan pemasukan akan muncul setelah kamu bertransaksi." />
          </Card>
        )}

        {!empty && (<>
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-danger/10 text-danger">
              <ArrowUpRight size={18} weight="bold" />
            </span>
            <p className="mt-3 text-xs text-muted">Pengeluaran</p>
            <p className="text-lg font-extrabold tracking-tight">{mask(spent)}</p>
          </Card>
          <Card>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ok/10 text-ok">
              <ArrowDownLeft size={18} weight="bold" />
            </span>
            <p className="mt-3 text-xs text-muted">Pemasukan</p>
            <p className="text-lg font-extrabold tracking-tight">{mask(income)}</p>
          </Card>
        </div>

        <Card>
          <h2 className="text-[15px] font-bold">Pengeluaran per kategori</h2>
          {rows.length === 0 ? (
            <EmptyState icon={<ChartPieSlice size={30} weight="duotone" />} title="Belum ada pengeluaran bulan ini" body="Pengeluaran bulan ini belum ada. Transfer atau bayar tagihan untuk melihat ringkasannya di sini." />
          ) : (
            <ul className="mt-4 space-y-4">
              {rows.map((r, i) => (
                <li key={r.label}>
                  <div className="mb-1.5 flex justify-between text-[13px]">
                    <span className="font-semibold">{r.label}</span>
                    <span className="text-muted">{hide ? "••••" : formatRupiah(r.total)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-card2">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(4, (r.total / spent) * 100)}%` }}
                      transition={{ duration: 0.7, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        </>)}
      </div>
    </div>
  );
}
