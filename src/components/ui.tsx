import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useDragControls, type Variants } from "framer-motion";
import { CaretLeft, MagnifyingGlass, WarningCircle } from "@phosphor-icons/react";
import { digitsOnly, formatRupiah, groupDigits, initials } from "../lib/format";

export const spring = { type: "spring", stiffness: 420, damping: 34 } as const;
const ease = [0.22, 1, 0.36, 1] as const;

export const listVariants: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
export const itemVariants: Variants = {
  hidden: { y: 12 },
  show: { y: 0, transition: { duration: 0.3, ease } },
};

export function PageHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  const nav = useNavigate();
  return (
    <header className="sticky top-0 z-20 flex items-center gap-1 bg-bg px-3 pb-2 pt-[max(env(safe-area-inset-top),12px)]">
      <motion.button
        type="button"
        aria-label="Kembali"
        whileTap={{ scale: 0.88 }}
        onClick={onBack ?? (() => nav(-1))}
        className="grid h-11 w-11 place-items-center rounded-full text-ink transition-colors hover:bg-card2"
      >
        <CaretLeft size={22} weight="bold" />
      </motion.button>
      <h1 className="flex-1 truncate text-lg font-bold tracking-tight">{title}</h1>
      {right}
    </header>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl2 border border-line bg-card p-4 shadow-card ${className}`}>{children}</div>;
}

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full bg-soft font-bold text-primary"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

type Variant = "solid" | "soft" | "ghost" | "danger";
const VARIANTS: Record<Variant, string> = {
  solid: "bg-primary text-onprimary hover:opacity-90",
  soft: "bg-soft text-primary hover:opacity-90",
  ghost: "border border-line bg-card text-ink hover:bg-card2",
  danger: "border border-danger/30 bg-card text-danger hover:bg-danger/10",
};

export function Button({
  children,
  onClick,
  disabled,
  type = "button",
  variant = "solid",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit";
  variant?: Variant;
  className?: string;
}) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={spring}
      className={`flex w-full items-center justify-center gap-2 rounded-xl2 px-4 py-3.5 text-[15px] font-bold transition-colors ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}

export const inputClass =
  "w-full rounded-xl2 border border-line bg-card px-4 py-3.5 text-base text-ink placeholder:text-muted/70 transition focus:border-primary focus:ring-4 focus:ring-primary/15";

export function Field({ label, htmlFor, error, children }: { label: string; htmlFor?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-muted">
        {label}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden pt-1.5 text-[13px] font-medium text-danger"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  inputMode = "text",
  maxLength,
  autoFocus,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  inputMode?: "numeric" | "tel" | "text";
  maxLength?: number;
  autoFocus?: boolean;
}) {
  return (
    <input
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      inputMode={inputMode}
      maxLength={maxLength}
      autoFocus={autoFocus}
      autoComplete="off"
      autoCorrect="off"
      className={inputClass}
    />
  );
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <MagnifyingGlass size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder}
        placeholder={placeholder}
        autoComplete="off"
        className={`${inputClass} !pl-10`}
      />
    </div>
  );
}

export function AmountInput({ value, onChange, id = "nominal" }: { value: string; onChange: (digits: string) => void; id?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl2 border border-line bg-card px-4 py-3 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
      <span className="text-lg font-bold text-muted">Rp</span>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        aria-label="Nominal dalam rupiah"
        placeholder="0"
        value={groupDigits(value)}
        onChange={(e) => onChange(digitsOnly(e.target.value).slice(0, 12))}
        className="w-full bg-transparent text-2xl font-extrabold tracking-tight text-ink outline-none placeholder:text-muted/50"
      />
    </div>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <motion.button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      transition={spring}
      className={`whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors ${
        active ? "border-primary bg-primary text-onprimary" : "border-line bg-card text-ink hover:bg-card2"
      }`}
    >
      {children}
    </motion.button>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="tablist" className="relative grid rounded-xl2 bg-card2 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={`relative z-10 rounded-[12px] py-2.5 text-sm font-bold transition-colors ${value === o.id ? "text-ink" : "text-muted"}`}
        >
          {value === o.id && (
            <span className="absolute inset-0 -z-10 rounded-[12px] bg-card shadow-card" />
          )}
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  const controls = useDragControls();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="relative max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] bg-card px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-3 text-ink"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            drag="y"
            dragListener={false}
            dragControls={controls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => (info.offset.y > 110 || info.velocity.y > 600) && onClose()}
          >
            <div onPointerDown={(e) => controls.start(e)} className="-mt-3 cursor-grab touch-none py-3">
              <div className="mx-auto h-1.5 w-10 rounded-full bg-line" />
            </div>
            {title && <h2 className="mb-3 text-lg font-bold tracking-tight">{title}</h2>}
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function ConfirmSheet({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <p className="mb-5 text-sm leading-relaxed text-muted">{message}</p>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="ghost" onClick={onClose}>
          Batal
        </Button>
        <Button
          variant="solid"
          className="!bg-danger !text-white"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Sheet>
  );
}

/** Peringatan sebelum transaksi: muncul jika total yang harus dibayar melebihi saldo. */
export function BalanceWarning({ need, balance }: { need: number; balance: number }) {
  const short = need > balance;
  return (
    <AnimatePresence initial={false}>
      {short && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="overflow-hidden"
        >
          <p className="mt-2 flex items-start gap-2 rounded-xl2 bg-danger/10 px-3.5 py-2.5 text-[13px] font-semibold leading-snug text-danger">
            <WarningCircle size={18} weight="bold" className="mt-px shrink-0" />
            <span>
              Saldo tidak cukup. Total {formatRupiah(need)}, saldo kamu {formatRupiah(balance)} (kurang {formatRupiah(need - balance)}).
            </span>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
  return (
    <motion.div initial={{ y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.3, ease }} className="px-6 py-14 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-soft text-primary">{icon}</span>
      <p className="mt-4 text-base font-bold">{title}</p>
      <p className="mt-1 text-sm text-muted">{body}</p>
    </motion.div>
  );
}
