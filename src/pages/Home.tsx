import { useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bus, Eye, EyeSlash, PaperPlaneTilt, Plus, QrCode, SquaresFour, Wallet, type Icon } from "@phosphor-icons/react";
import { useStore } from "../store";
import { BRAND } from "../config";
import { formatRupiah, firstName, formatTime } from "../lib/format";
import { monthlySpend } from "../lib/stats";
import { recentRecipients } from "../lib/recipients";
import { CATEGORIES } from "../data/products";
import { ICONS } from "../components/icons";
import { iconFor } from "../components/txIcon";
import CountUp from "../components/CountUp";
import { Avatar, itemVariants, listVariants, spring } from "../components/ui";

const SHORTCUTS = ["pulsa", "data", "pln", "bpjs", "internet", "emoney"];
const EMPTY_BOX = "rounded-xl2 border border-dashed border-line p-4 text-center text-[13px] text-muted";

export default function Home() {
  const nav = useNavigate();
  const balance = useStore((s) => s.balance);
  const hide = useStore((s) => s.hideBalance);
  const setHide = useStore((s) => s.setHideBalance);
  const name = useStore((s) => s.name);
  const history = useStore((s) => s.history);
  const taps = useRef({ n: 0, last: 0 });

  const recipients = recentRecipients(history, 8);
  const latest = history.slice(0, 4);

  const onBrand = () => {
    const now = Date.now();
    taps.current.n = now - taps.current.last > 2000 ? 1 : taps.current.n + 1;
    taps.current.last = now;
    if (taps.current.n >= 5) {
      taps.current.n = 0;
      nav("/rahasia");
    }
  };

  const action = "flex flex-1 items-center justify-center gap-2 rounded-xl2 bg-onprimary/10 py-3 text-[13px] font-bold transition hover:bg-onprimary/20 active:scale-[0.96]";

  return (
    <div>
      <header className="flex items-center justify-between px-5 pb-3 pt-[max(env(safe-area-inset-top),20px)]">
        <motion.button type="button" onClick={onBrand} whileTap={{ scale: 0.96 }} className="flex select-none items-center gap-2" aria-label={BRAND}>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-onprimary">
            <Wallet size={20} weight="fill" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">{BRAND}</span>
        </motion.button>
        <Link to="/profil" aria-label="Profil">
          <motion.span whileTap={{ scale: 0.9 }} transition={spring} className="block">
            <Avatar name={name} size={40} />
          </motion.span>
        </Link>
      </header>

      <div className="space-y-7 px-4 pb-4">
        <motion.section
          initial={{ y: 14 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-xl3 bg-primary p-5 text-onprimary"
          aria-label="Saldo"
        >
          <p className="text-[13px] opacity-80">Halo, {firstName(name)}</p>
          <div className="mt-3 flex items-center justify-between">
            <div>
              <p className="text-xs opacity-80">Saldo aktif</p>
              <p className="mt-0.5 text-[32px] font-extrabold leading-tight tracking-tight" aria-live="polite">
                {hide ? "Rp ••••••" : <CountUp to={balance} intro />}
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.85 }}
              onClick={() => setHide(!hide)}
              aria-label={hide ? "Tampilkan saldo" : "Sembunyikan saldo"}
              className="grid h-10 w-10 place-items-center rounded-full bg-onprimary/10"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={String(hide)} initial={{ opacity: 0, rotate: -20 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  {hide ? <Eye size={20} /> : <EyeSlash size={20} />}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>
          <p className="mt-3 text-xs opacity-80">Pengeluaran bulan ini {hide ? "Rp ••••" : formatRupiah(monthlySpend(history))}</p>

          <div className="mt-5 flex gap-2.5">
            <Link to="/topup" className={action}>
              <Plus size={18} weight="bold" /> Top up
            </Link>
            <Link to="/transfer" className={action}>
              <PaperPlaneTilt size={18} weight="bold" /> Transfer
            </Link>
            <Link to="/qris" className={action}>
              <QrCode size={18} weight="bold" /> Scan
            </Link>
          </div>
        </motion.section>

        <section aria-label="Layanan">
          <h2 className="mb-3 text-[15px] font-bold">Layanan</h2>
          <motion.ul variants={listVariants} initial="hidden" animate="show" className="grid grid-cols-4 gap-y-5">
            {[
              ...SHORTCUTS.map((id) => CATEGORIES.find((c) => c.id === id)!).map((c): { to: string; label: string; Icon: Icon } => ({ to: `/layanan/${c.id}`, label: c.name.replace("Voucher ", ""), Icon: ICONS[c.icon] })),
              { to: "/transportasi", label: "Transportasi", Icon: Bus },
              { to: "/layanan", label: "Lainnya", Icon: SquaresFour },
            ].map(({ to, label, Icon }) => {
              return (
                <motion.li variants={itemVariants} key={to}>
                  <Link to={to} className="flex flex-col items-center gap-2 text-center text-xs font-semibold leading-tight">
                    <motion.span whileTap={{ scale: 0.9 }} transition={spring} className="grid h-14 w-14 place-items-center rounded-2xl bg-card text-primary shadow-card">
                      <Icon size={26} weight="duotone" />
                    </motion.span>
                    {label}
                  </Link>
                </motion.li>
              );
            })}
          </motion.ul>
        </section>

        <section aria-label="Transfer terakhir">
          <h2 className="mb-3 text-[15px] font-bold">Transfer terakhir</h2>
          {recipients.length === 0 ? (
            <p className={EMPTY_BOX}>Riwayat transfer masih kosong. Penerima transfermu akan muncul di sini.</p>
          ) : (
            <motion.ul variants={listVariants} initial="hidden" animate="show" className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4">
              {recipients.map((r) => (
                <motion.li variants={itemVariants} key={`${r.kind}${r.bank}${r.number}`}>
                  <button type="button" onClick={() => nav("/transfer", { state: { recipient: r } })} className="flex w-[68px] flex-col items-center gap-1.5 text-center text-xs font-medium">
                    <motion.span whileTap={{ scale: 0.9 }} transition={spring}>
                      <Avatar name={r.name} size={52} />
                    </motion.span>
                    <span className="w-full truncate">{r.name.split(" ")[0]}</span>
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </section>

        <section aria-label="Transaksi terbaru">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Transaksi terbaru</h2>
              <Link to="/riwayat" className="text-[13px] font-semibold text-primary">
                Lihat semua
              </Link>
            </div>
            {latest.length === 0 ? (
              <p className={EMPTY_BOX}>Belum ada transaksi. Transaksi terbaru akan muncul di sini.</p>
            ) : (
            <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-line overflow-hidden rounded-xl2 border border-line bg-card shadow-card">
              {latest.map((t) => {
                const I = iconFor(t);
                const failed = t.status === "failed";
                return (
                  <motion.li variants={itemVariants} key={t.id} className="flex items-center gap-3 p-3.5">
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${failed ? "bg-danger/10 text-danger" : "bg-soft text-primary"}`}>
                      <I size={22} weight="duotone" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{t.title}</span>
                      <span className="block text-xs text-muted">
                        {formatTime(t.createdAt)} {failed ? "• Gagal" : ""}
                      </span>
                    </span>
                    <span className={`text-sm font-extrabold ${failed ? "text-muted line-through" : t.direction === "in" ? "text-ok" : ""}`}>
                      {t.direction === "in" ? "+" : "-"}
                      {formatRupiah(t.amount)}
                    </span>
                  </motion.li>
                );
              })}
            </motion.ul>
            )}
          </section>
      </div>
    </div>
  );
}
