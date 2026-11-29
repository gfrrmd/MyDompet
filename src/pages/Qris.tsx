import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import jsQR from "jsqr";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, ImageSquare, Storefront, WarningCircle } from "@phosphor-icons/react";
import { useStore } from "../store";
import { BRAND } from "../config";
import { parseQris, type QrisInfo } from "../lib/qris";
import { formatRupiah, toNumber } from "../lib/format";
import { AmountInput, BalanceWarning, Button, Field, PageHeader } from "../components/ui";
import PaymentFlow from "../components/PaymentFlow";

type Status = "starting" | "scanning" | "denied" | "nocamera" | "unsupported";

const MESSAGES: Record<Exclude<Status, "starting" | "scanning">, string> = {
  denied: "Izin kamera ditolak. Aktifkan izin kamera untuk situs ini di pengaturan browser, lalu coba lagi.",
  nocamera: "Kamera tidak ditemukan di perangkat ini.",
  unsupported: "Kamera tidak bisa diakses. Pastikan halaman dibuka lewat https, atau pilih gambar QRIS dari galeri.",
};

export function QrisScanner() {
  const nav = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  const noticeTimer = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<Status>("starting");
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);

  const flash = useCallback((msg: string) => {
    setNotice(msg);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 2600);
  }, []);

  const handle = useCallback(
    (text: string): boolean => {
      if (done.current) return true;
      const info = parseQris(text);
      if (!info) {
        flash("Kode QR ini bukan QRIS yang valid.");
        return false;
      }
      done.current = true;
      if (typeof navigator.vibrate === "function") navigator.vibrate(40);
      nav("/qris/bayar", { state: { info } });
      return true;
    },
    [flash, nav]
  );

  useEffect(() => {
    done.current = false;
    let raf = 0;
    let last = 0;
    let alive = true;
    let stream: MediaStream | null = null;

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (t - last < 120 || done.current) return;
      last = t;
      const v = videoRef.current;
      const c = canvasRef.current;
      if (!v || !c || v.readyState < 2 || !v.videoWidth) return;
      const scale = Math.min(1, 720 / v.videoWidth);
      c.width = Math.round(v.videoWidth * scale);
      c.height = Math.round(v.videoHeight * scale);
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(v, 0, 0, c.width, c.height);
      const img = ctx.getImageData(0, 0, c.width, c.height);
      const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
      if (code?.data) handle(code.data);
    };

    (async () => {
      setStatus("starting");
      if (!navigator.mediaDevices?.getUserMedia) return setStatus("unsupported");
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (!alive) return stream.getTracks().forEach((tr) => tr.stop());
        const v = videoRef.current;
        if (!v) return;
        v.srcObject = stream;
        v.muted = true;
        v.setAttribute("playsinline", "true");
        await v.play();
        setStatus("scanning");
        raf = requestAnimationFrame(tick);
      } catch (e) {
        const n = (e as DOMException).name;
        setStatus(n === "NotAllowedError" || n === "SecurityError" ? "denied" : n === "NotFoundError" || n === "OverconstrainedError" ? "nocamera" : "unsupported");
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((tr) => tr.stop());
    };
  }, [attempt, handle]);

  const scanFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * scale);
      c.height = Math.round(bmp.height * scale);
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("no ctx");
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      const img = ctx.getImageData(0, 0, c.width, c.height);
      const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
      if (code?.data) handle(code.data);
      else flash("QR tidak terbaca pada gambar. Coba gambar yang lebih jelas.");
    } catch {
      flash("Gambar tidak bisa dibaca.");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const problem = status === "denied" || status === "nocamera" || status === "unsupported" ? status : null;
  const corner = "absolute h-10 w-10 border-white";

  return (
    <div className="px-5 pb-4 pt-[max(env(safe-area-inset-top),24px)]">
      <h1 className="text-xl font-extrabold tracking-tight">Bayar dengan QRIS</h1>
      <p className="mt-1 text-sm text-muted">Arahkan kamera ke kode QRIS di kasir atau merchant.</p>

      <div className="relative mx-auto mt-6 aspect-square w-full max-w-[340px] overflow-hidden rounded-3xl bg-black">
        <video ref={videoRef} className="h-full w-full object-cover" playsInline muted aria-label="Pratinjau kamera" />
        <canvas ref={canvasRef} className="hidden" />

        {status === "scanning" && (
          <>
            <span className={`${corner} left-4 top-4 rounded-tl-2xl border-l-4 border-t-4`} />
            <span className={`${corner} right-4 top-4 rounded-tr-2xl border-r-4 border-t-4`} />
            <span className={`${corner} bottom-4 left-4 rounded-bl-2xl border-b-4 border-l-4`} />
            <span className={`${corner} bottom-4 right-4 rounded-br-2xl border-b-4 border-r-4`} />
            <motion.span
              className="absolute inset-x-6 h-0.5 rounded-full bg-white/90 shadow-[0_0_14px_rgba(255,255,255,0.9)]"
              initial={{ top: "10%" }}
              animate={{ top: "88%" }}
              transition={{ duration: 1.8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            />
          </>
        )}

        <AnimatePresence>
          {status === "starting" && (
            <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-black text-white">
              <div className="text-center">
                <motion.div className="mx-auto h-10 w-10 rounded-full border-4 border-white/20 border-t-white" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} />
                <p className="mt-3 text-sm">Mengaktifkan kamera</p>
              </div>
            </motion.div>
          )}
          {problem && (
            <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-card2 p-6 text-center">
              <div>
                <Camera size={40} weight="duotone" className="mx-auto text-muted" />
                <p className="mt-3 text-sm leading-relaxed text-ink">{MESSAGES[problem]}</p>
                {problem !== "nocamera" && (
                  <div className="mt-4">
                    <Button variant="soft" onClick={() => setAttempt((n) => n + 1)}>
                      Coba lagi
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 min-h-[44px]">
        <AnimatePresence mode="wait">
          {notice && (
            <motion.p
              key={notice}
              role="alert"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-2 rounded-xl2 bg-danger/10 px-4 py-2.5 text-[13px] font-semibold text-danger"
            >
              <WarningCircle size={18} weight="bold" /> {notice}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-2">
        <Button variant="ghost" onClick={() => fileRef.current?.click()}>
          <ImageSquare size={20} /> Pilih gambar QRIS dari galeri
        </Button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Pilih gambar QRIS" onChange={(e) => scanFile(e.target.files?.[0])} />
      </div>
    </div>
  );
}

function QrisPayInner({ info }: { info: QrisInfo }) {
  const nav = useNavigate();
  const execute = useStore((s) => s.execute);
  const balance = useStore((s) => s.balance);
  const profileName = useStore((s) => s.name);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [stage, setStage] = useState<"form" | "flow">("form");

  const nominal = info.amount ?? toNumber(amount);
  const fee = info.fee ?? 0;
  const where = [info.city, info.nmid && `NMID ${info.nmid}`].filter(Boolean).join(" • ");

  if (stage === "flow")
    return (
      <PaymentFlow
        title="Pembayaran QRIS"
        amount={nominal + fee}
        rows={[
          { label: "Merchant", value: info.merchant },
          ...(info.city ? [{ label: "Kota", value: info.city }] : []),
          ...(info.nmid ? [{ label: "NMID", value: info.nmid }] : []),
          { label: "Nominal", value: formatRupiah(nominal) },
          ...(fee ? [{ label: "Biaya layanan", value: formatRupiah(fee) }] : []),
          { label: "Sumber dana", value: `${profileName} (Saldo ${BRAND})` },
        ]}
        execute={() => execute({ type: "qris", title: `QRIS ${info.merchant}`, subtitle: where || "Pembayaran QRIS", amount: nominal, fee: fee || undefined, direction: "out" })}
        onBack={() => setStage("form")}
        onDone={() => nav("/", { replace: true })}
      />
    );

  return (
    <div>
      <PageHeader title="Bayar QRIS" onBack={() => nav("/qris", { replace: true })} />
      <div className="space-y-5 p-4">
        <div className="flex items-center gap-3 rounded-xl2 border border-line bg-card p-4 shadow-card">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-soft text-primary">
            <Storefront size={26} weight="duotone" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-base font-bold">{info.merchant}</p>
            {where && <p className="truncate text-xs text-muted">{where}</p>}
          </div>
        </div>

        {info.amount ? (
          <div className="rounded-xl2 border border-line bg-card p-4 text-center shadow-card">
            <p className="text-[13px] text-muted">Nominal pembayaran</p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">{formatRupiah(info.amount)}</p>
            {fee > 0 && <p className="mt-1 text-xs text-muted">+ biaya layanan {formatRupiah(fee)}</p>}
          </div>
        ) : (
          <Field label="Nominal" htmlFor="nominal" error={error}>
            <AmountInput value={amount} onChange={setAmount} />
          </Field>
        )}
        <div>
          <p className="text-xs text-muted">Saldo {formatRupiah(balance)}</p>
          <BalanceWarning need={nominal + fee} balance={balance} />
        </div>

        <Button
          onClick={() => {
            if (nominal < 1000) setError("Nominal minimal Rp1.000.");
            else if (nominal + fee > balance) setError(`Saldo tidak cukup. Total ${formatRupiah(nominal + fee)}, saldo kamu ${formatRupiah(balance)}.`);
            else {
              setError("");
              setStage("flow");
            }
          }}
        >
          Lanjut
        </Button>
      </div>
    </div>
  );
}

export function QrisPay() {
  const info = (useLocation().state as { info?: QrisInfo } | null)?.info;
  if (!info) return <Navigate to="/qris" replace />;
  return <QrisPayInner info={info} />;
}
