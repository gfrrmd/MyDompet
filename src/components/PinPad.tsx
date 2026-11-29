import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Backspace } from "@phosphor-icons/react";
import { spring } from "./ui";

interface Props {
  /** Kembalikan pesan error untuk menolak PIN, atau null bila diterima. */
  onComplete: (pin: string) => Promise<string | null> | string | null;
  hint?: string;
}

export default function PinPad({ onComplete, hint }: Props) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [shake, setShake] = useState(0);

  const submit = useCallback(
    async (p: string) => {
      setBusy(true);
      const msg = await onComplete(p);
      setBusy(false);
      if (msg) {
        setErr(msg);
        setShake((n) => n + 1);
        setPin("");
        if (typeof navigator.vibrate === "function") navigator.vibrate(120);
      }
    },
    [onComplete]
  );

  const press = useCallback(
    (d: string) => {
      if (busy || pin.length >= 6) return;
      setErr("");
      const next = pin + d;
      setPin(next);
      if (next.length === 6) window.setTimeout(() => submit(next), 180);
    },
    [busy, pin, submit]
  );
  const del = useCallback(() => !busy && setPin((p) => p.slice(0, -1)), [busy]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") del();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, del]);

  const keyClass = "grid h-16 place-items-center rounded-2xl border border-line bg-card text-2xl font-semibold shadow-card transition-colors active:bg-card2";

  return (
    <div>
      <motion.div
        key={shake}
        animate={shake ? { x: [0, -12, 12, -9, 9, -4, 0] } : { x: 0 }}
        transition={{ duration: 0.45 }}
        className="flex justify-center gap-4"
        role="status"
        aria-label={`${pin.length} dari 6 digit PIN terisi`}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <motion.span
            key={i}
            animate={{ scale: i < pin.length ? [1, 1.35, 1] : 1 }}
            transition={{ duration: 0.22 }}
            className={`h-4 w-4 rounded-full border-2 transition-colors ${
              err ? "border-danger" : i < pin.length ? "border-primary bg-primary" : "border-muted/60"
            } ${err && i < pin.length ? "bg-danger" : ""}`}
          />
        ))}
      </motion.div>

      <div className="mt-4 min-h-[40px] text-center text-sm">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={err || hint || "-"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            role={err ? "alert" : undefined}
            className={err ? "font-semibold text-danger" : "text-muted"}
          >
            {err || hint}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="mx-auto mt-4 grid max-w-[300px] grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((k) => (
          <motion.button key={k} type="button" whileTap={{ scale: 0.9 }} transition={spring} className={keyClass} onClick={() => press(k)} aria-label={`Angka ${k}`}>
            {k}
          </motion.button>
        ))}
        <span />
        <motion.button type="button" whileTap={{ scale: 0.9 }} transition={spring} className={keyClass} onClick={() => press("0")} aria-label="Angka 0">
          0
        </motion.button>
        <motion.button type="button" whileTap={{ scale: 0.9 }} transition={spring} className="grid h-16 place-items-center rounded-2xl text-muted" onClick={del} aria-label="Hapus">
          <Backspace size={26} />
        </motion.button>
      </div>
    </div>
  );
}
