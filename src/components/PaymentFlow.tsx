import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ShareNetwork, X } from "@phosphor-icons/react";
import type { Tx } from "../store";
import { BRAND } from "../config";
import { formatDateTime, formatRupiah } from "../lib/format";
import { verifyPin } from "../lib/pin";
import { Button, PageHeader, itemVariants, listVariants } from "./ui";
import PinPad from "./PinPad";
import TicketQr from "./TicketQr";

export interface Row {
  label: string;
  value: string;
}

interface Props {
  title: string;
  rows: Row[];
  /** Total yang dibayar (sudah termasuk biaya admin). */
  amount: number;
  execute: () => Tx;
  onBack: () => void;
  onDone: () => void;
}

type Stage = "confirm" | "pin" | "loading" | "result";

function ResultMark({ ok }: { ok: boolean }) {
  return (
    <div className="relative grid h-24 w-24 place-items-center">
      {ok && (
        <motion.span
          className="absolute inset-0 rounded-full bg-ok/25"
          initial={{ scale: 0.6, opacity: 0.8 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
        />
      )}
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={ok ? { scale: 1, opacity: 1 } : { scale: 1, opacity: 1, x: [0, -10, 10, -7, 7, 0] }}
        transition={ok ? { type: "spring", stiffness: 260, damping: 16 } : { duration: 0.5 }}
        className={`grid h-24 w-24 place-items-center rounded-full ${ok ? "bg-ok text-onprimary" : "bg-danger text-white"}`}
      >
        {ok ? (
          <motion.svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.25, duration: 0.4 }} />
          </motion.svg>
        ) : (
          <X size={44} weight="bold" />
        )}
      </motion.div>
    </div>
  );
}

const fade = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.22 } };

export default function PaymentFlow({ title, rows, amount, execute, onBack, onDone }: Props) {
  const [stage, setStage] = useState<Stage>("confirm");
  const [tx, setTx] = useState<Tx | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onPin = async (pin: string): Promise<string | null> => {
    const err = await verifyPin(pin);
    if (err) return err;
    setStage("loading");
    timer.current = window.setTimeout(() => {
      const result = execute();
      setTx(result);
      setStage("result");
      if (typeof navigator.vibrate === "function") navigator.vibrate(result.status === "success" ? [30, 40, 30] : [180]);
    }, 1300);
    return null;
  };

  const share = () => {
    if (!tx) return;
    const text = `Resi ${BRAND}\n${tx.title}\n${tx.subtitle}\nTotal: ${formatRupiah(tx.amount)}\nNo. referensi: ${tx.ref}\n${formatDateTime(tx.createdAt)}`;
    if (typeof navigator.share === "function") navigator.share({ title: `Resi ${BRAND}`, text }).catch(() => undefined);
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => setCopied(true)).catch(() => undefined);
  };

  const rowsView = (extra?: Row[]) => (
    <motion.dl variants={listVariants} initial="hidden" animate="show" className="divide-y divide-line text-sm">
      {[...rows, ...(extra ?? [])].map((r) => (
        <motion.div variants={itemVariants} key={r.label} className="flex justify-between gap-4 py-3">
          <dt className="text-muted">{r.label}</dt>
          <dd className="max-w-[60%] break-words text-right font-semibold">{r.value}</dd>
        </motion.div>
      ))}
    </motion.dl>
  );

  const ok = tx?.status === "success";

  return (
    <AnimatePresence mode="wait" initial={false}>
      {stage === "confirm" && (
        <motion.div key="confirm" {...fade}>
          <PageHeader title="Konfirmasi" onBack={onBack} />
          <div className="space-y-5 p-4">
            <div className="rounded-xl2 border border-line bg-card p-5 shadow-card">
              <p className="text-[13px] text-muted">{title}</p>
              <p className="mt-1 text-3xl font-extrabold tracking-tight">{formatRupiah(amount)}</p>
              <div className="mt-3">{rowsView()}</div>
            </div>
            <Button onClick={() => setStage("pin")}>Bayar {formatRupiah(amount)}</Button>
          </div>
        </motion.div>
      )}

      {stage === "pin" && (
        <motion.div key="pin" {...fade}>
          <PageHeader title="Masukkan PIN" onBack={() => setStage("confirm")} />
          <div className="px-4 pt-8">
            <p className="mb-8 text-center text-[15px] font-semibold">Masukkan 6 digit PIN kamu</p>
            <PinPad onComplete={onPin} />
          </div>
        </motion.div>
      )}

      {stage === "loading" && (
        <motion.div key="loading" {...fade} className="grid min-h-[70dvh] place-items-center" role="status" aria-live="polite">
          <div className="text-center">
            <motion.div className="mx-auto h-14 w-14 rounded-full border-4 border-line border-t-primary" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} />
            <p className="mt-5 text-sm font-semibold">Memproses transaksi</p>
          </div>
        </motion.div>
      )}

      {stage === "result" && tx && (
        <motion.div key="result" {...fade} className="px-4 pb-6 pt-[max(env(safe-area-inset-top),48px)] text-center" aria-live="polite">
          <div className="flex justify-center">
            <ResultMark ok={ok} />
          </div>
          <h2 className="mt-5 text-xl font-extrabold tracking-tight">{ok ? "Transaksi berhasil" : "Transaksi gagal"}</h2>
          <p className="mt-1 text-sm text-muted">{ok ? (tx.ticket ? "Tiket siap dipakai. Scan QR di mesin gate." : "Saldo kamu sudah diperbarui.") : tx.failReason}</p>

          {ok && tx.ticket && (
            <div className="mt-6">
              <TicketQr txId={tx.id} ticket={tx.ticket} />
            </div>
          )}

          <div className="mt-6 rounded-xl2 border border-line bg-card p-4 text-left shadow-card">
            <p className="text-center text-2xl font-extrabold tracking-tight">{formatRupiah(tx.amount)}</p>
            <div className="mt-2">
              {rowsView([
                ...(tx.token ? [{ label: "Token listrik", value: tx.token }] : []),
                { label: "No. referensi", value: tx.ref },
                { label: "Waktu", value: formatDateTime(tx.createdAt) },
              ])}
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {ok ? (
              <>
                <Button variant="ghost" onClick={share}>
                  <ShareNetwork size={18} weight="bold" /> {copied ? "Resi disalin" : "Bagikan resi"}
                </Button>
                <Button onClick={onDone}>
                  <Check size={18} weight="bold" /> Selesai
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => setStage("pin")}>Coba lagi</Button>
                <Button variant="ghost" onClick={onDone}>
                  Tutup
                </Button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
