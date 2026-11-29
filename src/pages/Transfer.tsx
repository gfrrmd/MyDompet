import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CaretRight, Check } from "@phosphor-icons/react";
import { useStore, type Party } from "../store";
import { BRAND, BANK_FEE, MIN_TRANSFER_BANK, MIN_TRANSFER_PHONE } from "../config";
import { BANKS, type BankInfo } from "../data/banks";
import { formatRupiah, toNumber } from "../lib/format";
import { recentRecipients } from "../lib/recipients";
import { AmountInput, Avatar, BalanceWarning, Button, Chip, Field, PageHeader, SearchInput, Segmented, Sheet, TextInput, inputClass, spring } from "../components/ui";
import PaymentFlow from "../components/PaymentFlow";

type Tab = "phone" | "bank";
const PRESETS = [50_000, 100_000, 250_000, 500_000];
const phoneRe = /^(\+62|62|0)8\d{8,12}$/;
const nameRe = /^[\p{L}\s.'-]{3,60}$/u;

function BankSheet({ open, onClose, onPick, selected }: { open: boolean; onClose: () => void; onPick: (b: BankInfo) => void; selected?: string }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => BANKS.filter((b) => `${b.name} ${b.code}`.toLowerCase().includes(q.trim().toLowerCase())), [q]);
  return (
    <Sheet open={open} onClose={onClose} title="Pilih bank">
      <SearchInput value={q} onChange={setQ} placeholder="Cari nama bank" />
      <ul className="mt-3 max-h-[52dvh] divide-y divide-line overflow-y-auto">
        {list.map((b) => (
          <li key={b.code}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onPick(b);
                setQ("");
                onClose();
              }}
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-10 w-12 shrink-0 place-items-center rounded-lg bg-card2 text-[11px] font-extrabold text-ink">{b.code}</span>
              <span className="flex-1 text-sm font-semibold">{b.name}</span>
              {selected === b.name && <Check size={18} weight="bold" className="text-primary" />}
            </motion.button>
          </li>
        ))}
        {list.length === 0 && <li className="py-8 text-center text-sm text-muted">Bank tidak ditemukan.</li>}
      </ul>
    </Sheet>
  );
}

export default function Transfer() {
  const nav = useNavigate();
  const location = useLocation();
  const execute = useStore((s) => s.execute);
  const balance = useStore((s) => s.balance);
  const profileName = useStore((s) => s.name);
  const history = useStore((s) => s.history);
  const recipients = useMemo(() => recentRecipients(history, 8), [history]);

  const preset = (location.state as { recipient?: Party } | null)?.recipient;
  const [tab, setTab] = useState<Tab>(preset?.kind ?? "phone");
  const [name, setName] = useState(preset?.name ?? "");
  const [number, setNumber] = useState(preset?.number ?? "");
  const [bank, setBank] = useState<string>(preset?.bank ?? "");
  const [bankOpen, setBankOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [stage, setStage] = useState<"form" | "flow">("form");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const value = toNumber(amount);
  const fee = tab === "bank" ? BANK_FEE : 0;
  const min = tab === "bank" ? MIN_TRANSFER_BANK : MIN_TRANSFER_PHONE;

  const pickRecipient = (r: Party) => {
    setTab(r.kind);
    setName(r.name);
    setNumber(r.number);
    setBank(r.bank ?? "");
    setErrors({});
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!nameRe.test(name.trim())) e.name = "Isi nama penerima, minimal 3 huruf.";
    if (tab === "phone") {
      if (!phoneRe.test(number.replace(/[\s-]/g, ""))) e.number = "Nomor HP tidak valid. Contoh: 081234567890.";
    } else {
      if (!bank) e.bank = "Pilih bank tujuan.";
      if (!/^\d{6,20}$/.test(number.replace(/\s/g, ""))) e.number = "Nomor rekening harus 6 sampai 20 digit.";
    }
    if (value < min) e.amount = `Nominal minimal ${formatRupiah(min)}.`;
    else if (value + fee > balance) e.amount = `Saldo tidak cukup. Total ${formatRupiah(value + fee)}, saldo kamu ${formatRupiah(balance)}.`;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const cleanNumber = tab === "bank" ? number.replace(/\s/g, "") : number.replace(/[\s-]/g, "");
  const dest = tab === "bank" ? `${bank} • ${cleanNumber}` : cleanNumber;
  const party: Party = { kind: tab, name: name.trim(), number: cleanNumber, bank: tab === "bank" ? bank : undefined };

  if (stage === "flow")
    return (
      <PaymentFlow
        title={tab === "bank" ? "Transfer ke rekening bank" : "Transfer ke nomor HP"}
        amount={value + fee}
        rows={[
          { label: "Penerima", value: party.name },
          ...(tab === "bank" ? [{ label: "Bank", value: bank }] : []),
          { label: tab === "bank" ? "No. rekening" : "Nomor HP", value: cleanNumber },
          { label: "Nominal", value: formatRupiah(value) },
          { label: "Biaya admin", value: fee ? formatRupiah(fee) : "Gratis" },
          ...(note.trim() ? [{ label: "Catatan", value: note.trim() }] : []),
          { label: "Sumber dana", value: `${profileName} (Saldo ${BRAND})` },
        ]}
        execute={() =>
          execute({ type: "transfer", title: `Transfer ke ${party.name}`, subtitle: dest, amount: value, fee, direction: "out", note: note.trim() || undefined, party })
        }
        onBack={() => setStage("form")}
        onDone={() => nav("/", { replace: true })}
      />
    );

  return (
    <div>
      <PageHeader title="Transfer" />
      <div className="space-y-5 p-4">
        <Segmented<Tab>
          options={[
            { id: "phone", label: "Nomor HP" },
            { id: "bank", label: "Rekening bank" },
          ]}
          value={tab}
          onChange={(t) => {
            if (t === tab) return;
            setTab(t);
            setNumber("");
            setBank("");
            setErrors({});
          }}
        />

        {recipients.length === 0 && <p className="rounded-xl2 border border-dashed border-line p-3 text-center text-[13px] text-muted">Belum ada riwayat transfer.</p>}

        {recipients.length > 0 && (
          <section>
            <p className="mb-2 text-[13px] font-semibold text-muted">Transfer terakhir</p>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
              {recipients.map((r) => (
                <motion.button
                  key={`${r.kind}${r.bank}${r.number}`}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={spring}
                  onClick={() => pickRecipient(r)}
                  className="flex shrink-0 items-center gap-2.5 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-4"
                >
                  <Avatar name={r.name} size={32} />
                  <span className="text-left">
                    <span className="block text-[13px] font-semibold leading-tight">{r.name.split(" ")[0]}</span>
                    <span className="block text-[11px] leading-tight text-muted">{r.kind === "bank" ? (r.bank ?? "").replace(/^Bank /, "").split(" (")[0] : "Nomor HP"}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </section>
        )}

        {tab === "bank" && (
          <Field label="Bank tujuan" error={errors.bank}>
            <motion.button type="button" whileTap={{ scale: 0.99 }} onClick={() => setBankOpen(true)} className={`${inputClass} flex items-center justify-between text-left`}>
              <span className={bank ? "font-semibold" : "text-muted/70"}>{bank || "Pilih bank"}</span>
              <CaretRight size={18} className="text-muted" />
            </motion.button>
          </Field>
        )}

        <Field label={tab === "bank" ? "Nomor rekening" : "Nomor HP penerima"} htmlFor="tujuan" error={errors.number}>
          <TextInput id="tujuan" value={number} onChange={setNumber} inputMode={tab === "bank" ? "numeric" : "tel"} placeholder={tab === "bank" ? "Nomor rekening tujuan" : "081234567890"} />
        </Field>

        <Field label="Nama penerima" htmlFor="nama" error={errors.name}>
          <TextInput id="nama" value={name} onChange={setName} placeholder="Nama sesuai pemilik nomor atau rekening" />
        </Field>

        <Field label="Nominal" htmlFor="nominal" error={errors.amount}>
          <AmountInput value={amount} onChange={setAmount} />
          <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
            {PRESETS.map((p) => (
              <Chip key={p} onClick={() => setAmount(String(p))}>
                {formatRupiah(p)}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            Saldo {formatRupiah(balance)}
            {fee ? ` • Biaya admin ${formatRupiah(fee)}` : " • Tanpa biaya admin"}
          </p>
          <BalanceWarning need={value + fee} balance={balance} />
        </Field>

        <Field label="Catatan (opsional)" htmlFor="catatan">
          <TextInput id="catatan" value={note} onChange={setNote} maxLength={60} placeholder="Contoh: patungan makan" />
        </Field>

        <Button onClick={() => validate() && setStage("flow")}>Lanjut</Button>
      </div>
      <BankSheet open={bankOpen} onClose={() => setBankOpen(false)} onPick={(b) => setBank(b.name)} selected={bank} />
    </div>
  );
}
