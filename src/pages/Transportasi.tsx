import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowsDownUp, Bus, Check, MapPin, Train } from "@phosphor-icons/react";
import { useStore } from "../store";
import { BRAND } from "../config";
import { STATIONS, TRANSJAKARTA_FARE, krlRoute } from "../data/krl";
import { formatRupiah } from "../lib/format";
import { makeTicket } from "../lib/ticket";
import { BalanceWarning, Button, Field, PageHeader, SearchInput, Segmented, Sheet, spring } from "../components/ui";
import PaymentFlow from "../components/PaymentFlow";

type Mode = "transjakarta" | "krl";
type Pick = "from" | "to";

function StationSheet({ open, title, selected, disabled, onClose, onPick }: { open: boolean; title: string; selected: string; disabled?: string; onClose: () => void; onPick: (name: string) => void }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => STATIONS.filter((s) => s.name.toLowerCase().includes(q.trim().toLowerCase())), [q]);
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <SearchInput value={q} onChange={setQ} placeholder="Cari nama stasiun" />
      <ul className="mt-3 max-h-[52dvh] divide-y divide-line overflow-y-auto">
        {list.map((s) => {
          const off = s.name === disabled;
          return (
            <li key={s.name}>
              <motion.button
                type="button"
                disabled={off}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onPick(s.name);
                  setQ("");
                  onClose();
                }}
                className="flex w-full items-center gap-3 py-3 text-left"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-soft text-primary">
                  <Train size={18} weight="duotone" />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{s.name}</span>
                  <span className="block text-[11px] text-muted">{s.lines}</span>
                </span>
                {selected === s.name && <Check size={18} weight="bold" className="text-primary" />}
              </motion.button>
            </li>
          );
        })}
        {list.length === 0 && <li className="py-8 text-center text-sm text-muted">Stasiun tidak ditemukan.</li>}
      </ul>
    </Sheet>
  );
}

export default function Transportasi() {
  const nav = useNavigate();
  const execute = useStore((s) => s.execute);
  const balance = useStore((s) => s.balance);
  const name = useStore((s) => s.name);

  const [mode, setMode] = useState<Mode>("transjakarta");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [picking, setPicking] = useState<Pick | null>(null);
  const [stage, setStage] = useState<"form" | "flow">("form");
  const [error, setError] = useState("");

  const route = useMemo(() => krlRoute(from, to), [from, to]);
  const price = mode === "transjakarta" ? TRANSJAKARTA_FARE : route?.fare ?? 0;
  const sameStation = mode === "krl" && !!from && from === to;

  const buy = () => {
    if (mode === "krl") {
      if (!from || !to) return setError("Pilih stasiun asal dan stasiun tujuan.");
      if (from === to) return setError("Stasiun asal dan tujuan tidak boleh sama.");
      if (!route) return setError("Rute antar stasiun ini belum tersedia.");
    }
    if (price > balance) return setError("Saldo tidak cukup untuk membeli tiket ini.");
    setError("");
    setStage("flow");
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
    setError("");
  };

  if (stage === "flow")
    return (
      <PaymentFlow
        title={mode === "krl" ? "Tiket KRL Commuter Line" : "Tiket Transjakarta"}
        amount={price}
        rows={[
          { label: "Layanan", value: mode === "krl" ? "KRL Commuter Line" : "Transjakarta" },
          ...(mode === "krl"
            ? [
                { label: "Stasiun asal", value: from },
                { label: "Stasiun tujuan", value: to },
                { label: "Jarak (estimasi)", value: `${route?.km ?? 0} km` },
              ]
            : [{ label: "Jenis tiket", value: "1 perjalanan" }]),
          { label: "Tarif", value: formatRupiah(price) },
          { label: "Sumber dana", value: `${name} (Saldo ${BRAND})` },
        ]}
        execute={() =>
          execute({
            type: "service",
            title: mode === "krl" ? `Tiket KRL ${from} - ${to}` : "Tiket Transjakarta",
            subtitle: mode === "krl" ? `${from} - ${to}` : "1 perjalanan • Tarif flat",
            amount: price,
            direction: "out",
            category: "Transportasi",
            ticket: makeTicket(mode, from, to),
          })
        }
        onBack={() => setStage("form")}
        onDone={() => nav("/", { replace: true })}
      />
    );

  const stationBtn = "flex w-full items-center gap-3 rounded-xl2 border border-line bg-card py-3.5 pl-4 pr-14 text-left";

  return (
    <div>
      <PageHeader title="Transportasi" />
      <div className="space-y-5 p-4">
        <Segmented<Mode>
          options={[
            { id: "transjakarta", label: "Transjakarta" },
            { id: "krl", label: "KRL" },
          ]}
          value={mode}
          onChange={(m) => {
            setMode(m);
            setError("");
          }}
        />

        {mode === "transjakarta" ? (
          <div className="rounded-xl2 border border-line bg-card p-5 shadow-card">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-soft text-primary">
                <Bus size={26} weight="duotone" />
              </span>
              <div>
                <p className="text-base font-bold">Transjakarta</p>
                <p className="text-xs text-muted">1 perjalanan • Tarif flat</p>
              </div>
            </div>
            <p className="mt-4 text-[13px] text-muted">Harga tiket</p>
            <p className="text-3xl font-extrabold tracking-tight">{formatRupiah(TRANSJAKARTA_FARE)}</p>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <Field label="Stasiun asal">
                <motion.button type="button" whileTap={{ scale: 0.99 }} transition={spring} onClick={() => setPicking("from")} className={stationBtn}>
                  <MapPin size={20} weight="duotone" className="shrink-0 text-primary" />
                  <span className={`flex-1 text-base ${from ? "font-semibold" : "text-muted/70"}`}>{from || "Pilih stasiun asal"}</span>
                </motion.button>
              </Field>
              <Field label="Stasiun tujuan">
                <div className="relative">
                  <motion.button type="button" whileTap={{ scale: 0.99 }} transition={spring} onClick={() => setPicking("to")} className={stationBtn}>
                    <MapPin size={20} weight="fill" className="shrink-0 text-primary" />
                    <span className={`flex-1 text-base ${to ? "font-semibold" : "text-muted/70"}`}>{to || "Pilih stasiun tujuan"}</span>
                  </motion.button>
                  {/* Posisi memakai top + margin (bukan translate) agar tidak ditimpa transform framer-motion saat ditekan. */}
                  <motion.button
                    type="button"
                    aria-label="Tukar stasiun asal dan tujuan"
                    whileTap={{ scale: 0.88, rotate: 180 }}
                    onClick={swap}
                    style={{ top: "50%", marginTop: -18 }}
                    className="absolute right-3 grid h-9 w-9 place-items-center rounded-full border border-line bg-card text-primary shadow-card"
                  >
                    <ArrowsDownUp size={18} weight="bold" />
                  </motion.button>
                </div>
              </Field>
            </div>

            {sameStation && <p role="alert" className="text-[13px] font-medium text-danger">Stasiun asal dan tujuan tidak boleh sama.</p>}

            {route ? (
              <div className="rounded-xl2 border border-line bg-card p-5 shadow-card">
                <p className="text-[13px] text-muted">Tarif perjalanan</p>
                <p className="text-3xl font-extrabold tracking-tight">{formatRupiah(route.fare)}</p>
                <p className="mt-1 text-xs text-muted">
                  {from} - {to} • sekitar {route.km} km
                </p>
              </div>
            ) : (
              !sameStation && <p className="rounded-xl2 border border-dashed border-line p-4 text-center text-[13px] text-muted">Pilih stasiun asal dan tujuan untuk melihat tarif.</p>
            )}
            <p className="text-[11px] text-muted">Tarif Rp3.000 untuk 25 km pertama, lalu tambah Rp1.000 setiap 10 km. Jarak antar stasiun adalah estimasi.</p>
          </>
        )}

        <div>
          <p className="text-xs text-muted">Saldo {formatRupiah(balance)}</p>
          <BalanceWarning need={price} balance={balance} />
        </div>
        {error && (
          <p role="alert" className="text-[13px] font-medium text-danger">
            {error}
          </p>
        )}

        <Button onClick={buy}>Beli tiket{price > 0 ? ` ${formatRupiah(price)}` : ""}</Button>
      </div>

      <StationSheet open={picking === "from"} title="Stasiun asal" selected={from} disabled={to} onClose={() => setPicking(null)} onPick={(s) => { setFrom(s); setError(""); }} />
      <StationSheet open={picking === "to"} title="Stasiun tujuan" selected={to} disabled={from} onClose={() => setPicking(null)} onPick={(s) => { setTo(s); setError(""); }} />
    </div>
  );
}
