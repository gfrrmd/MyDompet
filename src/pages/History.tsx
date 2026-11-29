import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Receipt } from "@phosphor-icons/react";
import { useStore, type Tx } from "../store";
import { formatDateGroup, formatDateTime, formatRupiah, formatTime } from "../lib/format";
import { iconFor, typeLabel } from "../components/txIcon";
import TicketQr from "../components/TicketQr";
import { Chip, EmptyState, PageHeader, SearchInput, itemVariants, listVariants, spring } from "../components/ui";

type Filter = "all" | "in" | "out" | "failed";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "in", label: "Masuk" },
  { id: "out", label: "Keluar" },
  { id: "failed", label: "Gagal" },
];

function Detail({ tx, onClose }: { tx: Tx | null; onClose: () => void }) {
  const rows: [string, string][] = tx
    ? [
        ["Jenis", typeLabel(tx)],
        ...(tx.party ? ([["Penerima", tx.party.name]] as [string, string][]) : []),
        ["Keterangan", tx.subtitle],
        ...(tx.fee ? ([["Nominal", formatRupiah(tx.amount - tx.fee)], ["Biaya admin", formatRupiah(tx.fee)]] as [string, string][]) : []),
        ...(tx.note ? ([["Catatan", tx.note]] as [string, string][]) : []),
        ["No. referensi", tx.ref],
        ["Waktu", formatDateTime(tx.createdAt)],
      ]
    : [];
  return (
    <AnimatePresence>
      {tx && (
        <motion.div
          key="detail"
          role="dialog"
          aria-modal="true"
          aria-label="Detail transaksi"
          className="fixed inset-0 z-50 overflow-y-auto bg-bg"
          initial={{ y: 24 }}
          animate={{ y: 0 }}
          exit={{ y: 24 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="mx-auto min-h-full w-full max-w-[430px] bg-bg pb-8">
            <PageHeader title="Detail transaksi" onBack={onClose} />
            <div className="p-4">
              <div className="rounded-xl2 border border-line bg-card p-5 shadow-card">
                <p className="text-sm font-bold">{tx.title}</p>
                <p className={`text-xs font-semibold ${tx.status === "success" ? "text-ok" : "text-danger"}`}>{tx.status === "success" ? "Berhasil" : "Gagal"}</p>
                <p className="mt-3 text-3xl font-extrabold tracking-tight">
                  {tx.direction === "in" ? "+" : "-"}
                  {formatRupiah(tx.amount)}
                </p>
                <dl className="mt-3 divide-y divide-line text-sm">
                  {rows.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5">
                      <dt className="text-muted">{k}</dt>
                      <dd className="max-w-[62%] break-words text-right font-semibold">{v}</dd>
                    </div>
                  ))}
                  {tx.token && (
                    <div className="py-2.5">
                      <dt className="text-muted">Token listrik</dt>
                      <dd className="mt-1 rounded-xl bg-card2 px-3 py-2 text-center font-extrabold tracking-wider text-primary">{tx.token}</dd>
                    </div>
                  )}
                  {tx.failReason && (
                    <div className="py-2.5">
                      <dt className="text-muted">Penyebab gagal</dt>
                      <dd className="mt-1 font-semibold text-danger">{tx.failReason}</dd>
                    </div>
                  )}
                </dl>
              </div>
              {tx.ticket && tx.status === "success" && (
                <div className="mt-4">
                  <TicketQr txId={tx.id} ticket={tx.ticket} />
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function History() {
  const history = useStore((s) => s.history);
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Tx | null>(null);

  const groups = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = history.filter((t) => {
      if (filter === "in" && !(t.direction === "in" && t.status === "success")) return false;
      if (filter === "out" && !(t.direction === "out" && t.status === "success")) return false;
      if (filter === "failed" && t.status !== "failed") return false;
      if (!term) return true;
      return `${t.title} ${t.subtitle} ${t.ref} ${typeLabel(t)}`.toLowerCase().includes(term);
    });
    const map = new Map<string, Tx[]>();
    list.forEach((t) => {
      const k = formatDateGroup(t.createdAt);
      map.set(k, [...(map.get(k) ?? []), t]);
    });
    return [...map.entries()];
  }, [history, filter, q]);

  return (
    <div>
      <header className="sticky top-0 z-20 space-y-3 bg-bg px-4 pb-3 pt-[max(env(safe-area-inset-top),24px)]">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-extrabold tracking-tight">Riwayat</h1>
        </div>
        <SearchInput value={q} onChange={setQ} placeholder="Cari nama, nomor, atau referensi" />
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          {FILTERS.map((f) => (
            <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </Chip>
          ))}
        </div>
      </header>

      <div className="px-4 pt-2">
        {groups.length === 0 ? (
          history.length === 0 ? (
            <EmptyState icon={<Receipt size={30} weight="duotone" />} title="Riwayat masih kosong" body="Belum ada transaksi. Riwayat transfer dan pembayaranmu akan muncul di sini." />
          ) : (
            <EmptyState icon={<Receipt size={30} weight="duotone" />} title="Tidak ada hasil" body="Tidak ada transaksi yang cocok dengan filter atau pencarian ini." />
          )
        ) : (
          <motion.div key={filter} variants={listVariants} initial="hidden" animate="show">
            {groups.map(([date, items]) => (
              <section key={date} className="mb-4">
                <h2 className="mb-2 text-xs font-bold text-muted">{date}</h2>
                <ul className="divide-y divide-line overflow-hidden rounded-xl2 border border-line bg-card shadow-card">
                  {items.map((t) => {
                    const I = iconFor(t);
                    const failed = t.status === "failed";
                    return (
                      <motion.li variants={itemVariants} key={t.id}>
                        <motion.button type="button" whileTap={{ scale: 0.985 }} transition={spring} onClick={() => setOpen(t)} className="flex w-full items-center gap-3 p-3.5 text-left transition-colors hover:bg-card2">
                          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${failed ? "bg-danger/10 text-danger" : "bg-soft text-primary"}`}>
                            <I size={22} weight="duotone" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold">{t.title}</span>
                            <span className="block text-xs text-muted">
                              {formatTime(t.createdAt)} • {failed ? "Gagal" : "Berhasil"}
                            </span>
                          </span>
                          <span className={`text-sm font-extrabold ${failed ? "text-muted line-through" : t.direction === "in" ? "text-ok" : ""}`}>
                            {t.direction === "in" ? "+" : "-"}
                            {formatRupiah(t.amount)}
                          </span>
                        </motion.button>
                      </motion.li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </motion.div>
        )}
      </div>

      <Detail tx={open} onClose={() => setOpen(null)} />
    </div>
  );
}
