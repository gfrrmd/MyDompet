import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpenText,
  CaretDown,
  CaretRight,
  DownloadSimple,
  Gear,
  LockKey,
  Palette,
  PencilSimple,
  PlusSquare,
  Trash,
  UploadSimple,
  DeviceMobile,
  type Icon,
} from "@phosphor-icons/react";
import { useStore, type FailMode, type Theme } from "../store";
import { BRAND } from "../config";
import { hashPin, isWeakPin, newSalt, verifyPin } from "../lib/pin";
import { Avatar, Button, Card, ConfirmSheet, Field, Segmented, Sheet, TextInput, spring } from "../components/ui";
import PinPad from "../components/PinPad";
import { usePwaInstall } from "../lib/pwa";
import { InstallGuide } from "../components/InstallPrompt";

const phoneRe = /^(\+62|62|0)8\d{8,12}$/;

const MODES: { id: FailMode; label: string; hint: string }[] = [
  { id: "success", label: "Normal", hint: "Transaksi gagal hanya jika saldo kurang atau limit harian (Rp25 juta) tercapai." },
  { id: "random", label: "Uji acak", hint: "Ada peluang gagal sekitar 8% pada setiap transaksi keluar." },
  { id: "fail", label: "Selalu gagal", hint: "Semua transaksi keluar gagal, untuk menguji tampilan transaksi gagal." },
];

function Row({ icon: I, label, value, onClick, to, danger }: { icon: Icon; label: string; value?: string; onClick?: () => void; to?: string; danger?: boolean }) {
  const inner = (
    <motion.span whileTap={{ scale: 0.985 }} transition={spring} className={`flex w-full items-center gap-3 p-3.5 text-left transition-colors hover:bg-card2 ${danger ? "text-danger" : ""}`}>
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${danger ? "bg-danger/10" : "bg-soft text-primary"}`}>
        <I size={20} weight="duotone" />
      </span>
      <span className="flex-1 text-sm font-semibold">{label}</span>
      {value && <span className="text-xs text-muted">{value}</span>}
      {!danger && <CaretRight size={16} className="text-muted" />}
    </motion.span>
  );
  return <li>{to ? <Link to={to}>{inner}</Link> : <button type="button" onClick={onClick} className="block w-full">{inner}</button>}</li>;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-[13px] font-semibold text-muted">{title}</h2>
      <ul className="divide-y divide-line overflow-hidden rounded-xl2 border border-line bg-card shadow-card">{children}</ul>
    </section>
  );
}

function ChangePin({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const setPin = useStore((s) => s.setPin);
  const [step, setStep] = useState<"old" | "new" | "confirm">("old");
  const [first, setFirst] = useState("");

  const close = () => {
    onClose();
    window.setTimeout(() => setStep("old"), 300);
  };

  const titles = { old: "Masukkan PIN lama", new: "Masukkan PIN baru", confirm: "Konfirmasi PIN baru" };

  const onComplete = async (pin: string): Promise<string | null> => {
    if (step === "old") {
      const err = await verifyPin(pin);
      if (!err) setStep("new");
      return err;
    }
    if (step === "new") {
      if (isWeakPin(pin)) return "PIN terlalu mudah ditebak. Hindari angka berurutan atau kembar.";
      setFirst(pin);
      setStep("confirm");
      return null;
    }
    if (pin !== first) {
      window.setTimeout(() => setStep("new"), 700);
      return "PIN tidak sama. Kamu akan diminta membuat PIN baru lagi.";
    }
    const salt = newSalt();
    setPin(await hashPin(pin, salt), salt);
    close();
    onDone();
    return null;
  };

  return (
    <Sheet open={open} onClose={close} title="Ubah PIN">
      <p className="mb-6 text-center text-sm text-muted">{titles[step]}</p>
      <div className="pb-4" key={step}>
        <PinPad onComplete={onComplete} />
      </div>
    </Sheet>
  );
}

function EditProfile({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const s = useStore();
  const [name, setName] = useState(s.name);
  const [phone, setPhone] = useState(s.phone);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  useEffect(() => {
    if (open) {
      setName(s.name);
      setPhone(s.phone);
      setErrors({});
    }
  }, [open, s.name, s.phone]);

  const save = () => {
    const e: typeof errors = {};
    if (!/^[\p{L}\s.'-]{3,60}$/u.test(name.trim())) e.name = "Isi nama lengkap, minimal 3 huruf.";
    if (!phoneRe.test(phone.replace(/[\s-]/g, ""))) e.phone = "Nomor HP tidak valid. Contoh: 081234567890.";
    setErrors(e);
    if (e.name || e.phone) return;
    s.setProfile(name, phone);
    onClose();
    onDone();
  };

  return (
    <Sheet open={open} onClose={onClose} title="Ubah profil">
      <div className="space-y-4 pb-2">
        <Field label="Nama lengkap" htmlFor="p-name" error={errors.name}>
          <TextInput id="p-name" value={name} onChange={setName} />
        </Field>
        <Field label="Nomor HP" htmlFor="p-phone" error={errors.phone}>
          <TextInput id="p-phone" value={phone} onChange={setPhone} inputMode="tel" />
        </Field>
        <Button onClick={save}>Simpan</Button>
      </div>
    </Sheet>
  );
}

export default function Profile() {
  const s = useStore();
  const [msg, setMsg] = useState("");
  const [sheet, setSheet] = useState<"profile" | "pin" | null>(null);
  const [confirm, setConfirm] = useState<"reset" | null>(null);
  const [adv, setAdv] = useState(false);
  const [guide, setGuide] = useState(false);
  const pwa = usePwaInstall();
  const fileRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const say = (m: string) => {
    setMsg(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(""), 3000);
  };

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([s.exportJson()], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "mydompet-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    say("Data diekspor ke mydompet-backup.json.");
  };

  const importData = async (file: File | undefined) => {
    if (!file) return;
    say(s.importJson(await file.text()) ? "Data berhasil diimpor." : `File tidak valid. Gunakan file hasil ekspor ${BRAND}.`);
    if (fileRef.current) fileRef.current.value = "";
  };

  const addToHome = async () => {
    if (pwa.canPrompt) {
      const r = await pwa.install();
      if (r === "accepted") say("Berhasil ditambahkan ke layar utama.");
      return;
    }
    setGuide(true);
  };

  const mode = MODES.find((m) => m.id === s.failMode) ?? MODES[0];

  return (
    <div>
      <header className="px-5 pb-4 pt-[max(env(safe-area-inset-top),24px)]">
        <h1 className="text-xl font-extrabold tracking-tight">Profil</h1>
      </header>

      <div className="space-y-5 px-4">
        <motion.div initial={{ y: 12 }} animate={{ y: 0 }}>
          <Card className="flex items-center gap-4">
            <Avatar name={s.name} size={60} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-extrabold tracking-tight">{s.name}</p>
              <p className="text-sm text-muted">{s.phone}</p>
            </div>
            <motion.button type="button" whileTap={{ scale: 0.88 }} onClick={() => setSheet("profile")} aria-label="Ubah profil" className="grid h-10 w-10 place-items-center rounded-full bg-card2">
              <PencilSimple size={18} />
            </motion.button>
          </Card>
        </motion.div>

        {!pwa.installed && (
          <Group title="Aplikasi">
            <Row icon={PlusSquare} label="Tambahkan ke layar utama" onClick={addToHome} />
          </Group>
        )}

        <Group title="Keamanan">
          <Row icon={LockKey} label="Ubah PIN" onClick={() => setSheet("pin")} />
        </Group>

        <section>
          <h2 className="mb-2 px-1 text-[13px] font-semibold text-muted">Tampilan</h2>
          <Card>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
              <Palette size={18} className="text-primary" /> Tema
            </div>
            <Segmented<Theme>
              options={[
                { id: "system", label: "Sistem" },
                { id: "light", label: "Terang" },
                { id: "dark", label: "Gelap" },
              ]}
              value={s.theme}
              onChange={s.setTheme}
            />
          </Card>
        </section>

        <Group title="Bantuan">
          <Row icon={BookOpenText} label="Panduan penggunaan" to="/panduan" />
        </Group>

        <Group title="Data di perangkat ini">
          <Row icon={DownloadSimple} label="Ekspor data (JSON)" onClick={exportData} />
          <Row icon={UploadSimple} label="Impor data (JSON)" onClick={() => fileRef.current?.click()} />
          <Row icon={Trash} label="Reset semua data" danger onClick={() => setConfirm("reset")} />
        </Group>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => importData(e.target.files?.[0])} aria-label="Pilih file JSON untuk diimpor" />

        <section>
          <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={() => setAdv((v) => !v)} aria-expanded={adv} className="flex w-full items-center gap-2 px-1 py-1 text-[13px] font-semibold text-muted">
            <Gear size={16} /> Pengaturan lanjutan
            <motion.span animate={{ rotate: adv ? 180 : 0 }} className="ml-auto">
              <CaretDown size={16} />
            </motion.span>
          </motion.button>
          <AnimatePresence initial={false}>
            {adv && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                <Card className="mt-2">
                  <p className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <DeviceMobile size={18} className="text-primary" /> Perilaku transaksi
                  </p>
                  <Segmented<FailMode> options={MODES.map(({ id, label }) => ({ id, label }))} value={s.failMode} onChange={s.setFailMode} />
                  <p className="mt-3 text-xs leading-relaxed text-muted">{mode.hint}</p>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <div className="min-h-5 text-center text-xs font-semibold text-primary" role="status">
          <AnimatePresence mode="wait">
            {msg && (
              <motion.p key={msg} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {msg}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <p className="pb-2 text-center text-[11px] text-muted">{BRAND} 2.0 • build 5</p>
      </div>

      <InstallGuide open={guide} onClose={() => setGuide(false)} ios={pwa.ios} />
      <EditProfile open={sheet === "profile"} onClose={() => setSheet(null)} onDone={() => say("Profil disimpan.")} />
      <ChangePin open={sheet === "pin"} onClose={() => setSheet(null)} onDone={() => say("PIN berhasil diubah.")} />
      <ConfirmSheet open={confirm === "reset"} title="Reset semua data?" message="Saldo, riwayat, PIN, dan profil akan dihapus. Kamu akan diminta mendaftar ulang." confirmLabel="Reset" onConfirm={s.resetAll} onClose={() => setConfirm(null)} />
    </div>
  );
}
