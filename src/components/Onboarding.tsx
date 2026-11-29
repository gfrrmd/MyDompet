import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, Wallet } from "@phosphor-icons/react";
import { BRAND } from "../config";
import { useStore } from "../store";
import { hashPin, isWeakPin, newSalt } from "../lib/pin";
import { Button, Field, TextInput } from "./ui";
import PinPad from "./PinPad";

const phoneRe = /^(\+62|62|0)8\d{8,12}$/;
const STEPS = 4;

export default function Onboarding() {
  const register = useStore((s) => s.register);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [firstPin, setFirstPin] = useState("");

  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };

  const submitProfile = () => {
    const e: typeof errors = {};
    if (!/^[\p{L}\s.'-]{3,60}$/u.test(name.trim())) e.name = "Isi nama lengkap, minimal 3 huruf.";
    if (!phoneRe.test(phone.replace(/[\s-]/g, ""))) e.phone = "Nomor HP tidak valid. Contoh: 081234567890.";
    setErrors(e);
    if (!e.name && !e.phone) go(2);
  };

  const onCreate = (pin: string) => {
    if (isWeakPin(pin)) return "PIN terlalu mudah ditebak. Hindari angka berurutan atau kembar.";
    setFirstPin(pin);
    go(3);
    return null;
  };

  const onConfirm = async (pin: string) => {
    if (pin !== firstPin) {
      window.setTimeout(() => go(2), 700);
      return "PIN tidak sama. Kamu akan diminta membuat PIN lagi.";
    }
    const salt = newSalt();
    register(name, phone, await hashPin(pin, salt), salt);
    return null;
  };

  const slide = {
    initial: (d: number) => ({ opacity: 0, x: 32 * d }),
    animate: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: -32 * d }),
  };

  return (
    <div className="flex min-h-[100dvh] flex-col px-6 pb-[max(env(safe-area-inset-bottom),24px)] pt-[max(env(safe-area-inset-top),24px)]">
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: STEPS }, (_, i) => (
          <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-line">
            <motion.span className="block h-full rounded-full bg-primary" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.35 }} />
          </span>
        ))}
      </div>

      <div className="relative flex flex-1 flex-col justify-center py-6">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={step} custom={dir} variants={slide} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.24 }}>
            {step === 0 && (
              <div>
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-primary text-onprimary"
                >
                  <Wallet size={34} weight="fill" />
                </motion.span>
                <h1 className="text-3xl font-extrabold tracking-tight">Selamat datang di {BRAND}</h1>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">Transfer ke nomor HP dan rekening bank, bayar QRIS, serta bayar tagihan dalam satu aplikasi.</p>
                <div className="mt-6 flex gap-3 rounded-xl2 border border-line bg-card p-4">
                  <ShieldCheck size={24} weight="duotone" className="mt-0.5 shrink-0 text-primary" />
                  <div>
                    <p className="text-sm font-bold">Informasi penting</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">
                      {BRAND} adalah aplikasi demo. Aplikasi ini tidak terhubung ke bank atau layanan keuangan dan tidak memproses uang sungguhan. Data hanya tersimpan di perangkat ini.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight">Buat akun</h1>
                  <p className="mt-2 text-sm text-muted">Data ini dipakai sebagai identitas akun kamu.</p>
                </div>
                <Field label="Nama lengkap" htmlFor="ob-name" error={errors.name}>
                  <TextInput id="ob-name" value={name} onChange={setName} placeholder="Nama sesuai identitas" />
                </Field>
                <Field label="Nomor HP" htmlFor="ob-phone" error={errors.phone}>
                  <TextInput id="ob-phone" value={phone} onChange={setPhone} placeholder="081234567890" inputMode="tel" />
                </Field>
              </div>
            )}

            {step === 2 && (
              <div>
                <h1 className="text-center text-2xl font-extrabold tracking-tight">Buat PIN</h1>
                <p className="mb-8 mt-2 text-center text-sm text-muted">PIN 6 digit untuk mengonfirmasi setiap transaksi.</p>
                <PinPad onComplete={onCreate} />
              </div>
            )}

            {step === 3 && (
              <div>
                <h1 className="text-center text-2xl font-extrabold tracking-tight">Konfirmasi PIN</h1>
                <p className="mb-8 mt-2 text-center text-sm text-muted">Masukkan PIN yang sama sekali lagi.</p>
                <PinPad onComplete={onConfirm} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {step === 0 && <Button onClick={() => go(1)}>Saya mengerti, lanjut</Button>}
      {step === 1 && (
        <div className="flex gap-3">
          <Button variant="ghost" onClick={() => go(0)} className="!w-1/3">
            Kembali
          </Button>
          <Button onClick={submitProfile}>Lanjut</Button>
        </div>
      )}
      {step === 3 && (
        <Button variant="ghost" onClick={() => go(2)}>
          Ubah PIN
        </Button>
      )}
    </div>
  );
}
