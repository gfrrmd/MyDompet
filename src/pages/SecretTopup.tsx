import { useState } from "react";
import { useStore, MAX_TOPUP, MIN_TOPUP } from "../store";
import { formatRupiah, toNumber } from "../lib/format";
import CountUp from "../components/CountUp";
import { AmountInput, Button, Chip, Field, PageHeader } from "../components/ui";
import { AnimatePresence, motion } from "framer-motion";

const PRESETS: [string, number][] = [
  ["Rp100 ribu", 100_000],
  ["Rp1 juta", 1_000_000],
  ["Rp10 juta", 10_000_000],
  ["Rp1 miliar", 1_000_000_000],
  ["Rp100 miliar", 100_000_000_000],
];

export default function SecretTopup() {
  const balance = useStore((s) => s.balance);
  const topUpSaldo = useStore((s) => s.topUpSaldo);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const value = toNumber(amount);

  const submit = () => {
    if (value < MIN_TOPUP) return setError(`Nominal minimal ${formatRupiah(MIN_TOPUP)}.`);
    if (value > MAX_TOPUP) return setError(`Nominal maksimal ${formatRupiah(MAX_TOPUP)}.`);
    setError("");
    topUpSaldo(value);
    setNotice(`Saldo bertambah ${formatRupiah(value)}.`);
    setAmount("");
  };

  return (
    <div>
      <PageHeader title="Tambah saldo" />
      <div className="space-y-5 p-4">
        <div className="rounded-xl3 bg-primary p-5 text-onprimary">
          <p className="text-xs opacity-80">Saldo saat ini</p>
          <p className="mt-1 break-all text-3xl font-extrabold tracking-tight">
            <CountUp to={balance} />
          </p>
        </div>

        <Field label="Nominal" htmlFor="nominal" error={error}>
          <AmountInput value={amount} onChange={(v) => { setAmount(v); setNotice(""); }} />
          <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4">
            {PRESETS.map(([l, v]) => (
              <Chip key={v} onClick={() => { setAmount(String(v)); setNotice(""); }}>
                {l}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            Minimal {formatRupiah(MIN_TOPUP)}, maksimal {formatRupiah(MAX_TOPUP)}.
          </p>
        </Field>

        <Button onClick={submit}>Tambah saldo</Button>
        <div className="min-h-6 text-center" role="status">
          <AnimatePresence mode="wait">
            {notice && (
              <motion.p key={notice} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm font-semibold text-ok">
                {notice}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
