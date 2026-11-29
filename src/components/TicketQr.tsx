import { useMemo } from "react";
import { motion } from "framer-motion";
import { Bus, Check, Train } from "@phosphor-icons/react";
import qrcode from "qrcode-generator";
import { useStore, type Ticket } from "../store";
import { Button } from "./ui";

function QrSvg({ value }: { value: string }) {
  const { size, d } = useMemo(() => {
    const qr = qrcode(0, "M");
    qr.addData(value);
    qr.make();
    const n = qr.getModuleCount();
    let path = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) path += `M${c + 4} ${r + 4}h1v1h-1z`;
    return { size: n + 8, d: path };
  }, [value]);

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" role="img" aria-label="Kode QR tiket" shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#ffffff" />
      <path d={d} fill="#0E1B2B" />
    </svg>
  );
}

/** Menampilkan QR tap in dulu. Setelah "Sudah Tap-In" ditekan, baru QR tap out muncul. */
export default function TicketQr({ txId, ticket }: { txId: string; ticket: Ticket }) {
  const markTappedIn = useStore((s) => s.markTappedIn);
  const live = useStore((s) => s.history.find((t) => t.id === txId)?.ticket) ?? ticket;
  const tappedIn = !!live.tappedIn;
  const Icon = live.kind === "krl" ? Train : Bus;
  const route = live.kind === "krl" ? `${live.from} - ${live.to}` : "Transjakarta";
  const value = tappedIn ? live.qrOut : live.qrIn;

  return (
    <div className="rounded-xl2 border border-line bg-card p-4 text-center shadow-card">
      <div className="flex items-center justify-center gap-2 text-sm font-bold">
        <Icon size={20} weight="duotone" className="text-primary" />
        <span className="truncate">{route}</span>
      </div>

      <motion.div key={String(tappedIn)} initial={{ scale: 0.96 }} animate={{ scale: 1 }} transition={{ duration: 0.2 }} className="mx-auto mt-4 aspect-square w-full max-w-[240px] overflow-hidden rounded-2xl border border-line bg-white p-2">
        <QrSvg value={value} />
      </motion.div>

      <p className="mt-3 text-[13px] font-semibold">{tappedIn ? "QR keluar (tap out)" : "QR masuk (tap in)"}</p>
      <p className="mt-0.5 text-xs text-muted">{tappedIn ? "Scan di mesin gate saat keluar." : "Scan di mesin gate saat masuk."}</p>
      <p className="mt-2 break-all font-mono text-[10px] text-muted">{value}</p>

      {!tappedIn && (
        <div className="mt-4">
          <Button onClick={() => markTappedIn(txId)}>
            <Check size={18} weight="bold" /> Sudah Tap-In
          </Button>
        </div>
      )}
    </div>
  );
}
