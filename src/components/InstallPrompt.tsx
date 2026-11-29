import { useEffect, useState } from "react";
import { Export } from "@phosphor-icons/react";
import { BRAND } from "../config";
import { useStore } from "../store";
import { usePwaInstall } from "../lib/pwa";
import { Button, Sheet } from "./ui";

const SEEN_KEY = "mydompet:a2hs-seen";

export function InstallGuide({ open, onClose, ios }: { open: boolean; onClose: () => void; ios: boolean }) {
  const steps = ios
    ? [
        <>Buka {BRAND} di <b>Safari</b>.</>,
        <>Ketuk tombol <b>Bagikan</b> <Export size={16} className="inline -mt-1" /> di bilah bawah (atau di samping kolom alamat).</>,
        <>Gulir, lalu pilih <b>Tambahkan ke Layar Utama</b>.</>,
        <>Ketuk <b>Tambah</b>. Ikon {BRAND} akan muncul di layar utama.</>,
      ]
    : [
        <>Buka menu browser (ikon <b>⋮</b> di kanan atas).</>,
        <>Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.</>,
        <>Ketuk <b>Instal</b> / <b>Tambah</b>. Ikon {BRAND} akan muncul di layar utama.</>,
      ];
  return (
    <Sheet open={open} onClose={onClose} title="Tambahkan ke layar utama">
      <ol className="space-y-3 pb-2 text-sm leading-relaxed">
        {steps.map((t, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-soft text-xs font-bold text-primary">{i + 1}</span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
      <Button onClick={onClose}>Mengerti</Button>
    </Sheet>
  );
}


/** Muncul sekali setelah pengguna selesai mendaftar & membuat PIN (pertama kali membuka app). */
export default function InstallPrompt() {
  const onboarded = useStore((s) => s.onboarded);
  const pwa = usePwaInstall();
  const [view, setView] = useState<"prompt" | "guide" | null>(null);

  useEffect(() => {
    if (!onboarded || pwa.installed) return;
    let seen = false;
    try {
      seen = localStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* abaikan */
    }
    if (seen) return;
    const t = window.setTimeout(() => setView("prompt"), 700);
    return () => window.clearTimeout(t);
  }, [onboarded, pwa.installed]);

  const markSeen = () => {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* abaikan */
    }
  };

  const no = () => {
    markSeen();
    setView(null);
  };

  const yes = async () => {
    markSeen();
    if (pwa.canPrompt) {
      setView(null);
      await pwa.install();
      return;
    }
    setView("guide");
  };

  return (
    <>
      <Sheet open={view === "prompt"} onClose={no} title="Mau tambahkan ke layar utama?">
        <div className="space-y-4 pb-2">
          <div className="flex items-center gap-3">
            <img src="./icon-192.png" alt="" width={56} height={56} className="h-14 w-14 rounded-2xl" />
            <p className="text-sm leading-relaxed text-muted">Buka {BRAND} langsung dari layar utama, seperti aplikasi biasa.</p>
          </div>
          <Button onClick={yes}>Tambahkan ke layar utama</Button>
          <Button variant="ghost" onClick={no}>Tidak</Button>
        </div>
      </Sheet>
      <InstallGuide open={view === "guide"} onClose={no} ios={pwa.ios} />
    </>
  );
}
