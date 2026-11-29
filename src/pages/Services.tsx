import { useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { detectOperator, getCategory, type Product } from "../data/products";
import { useStore } from "../store";
import { BRAND } from "../config";
import { formatRupiah, toNumber } from "../lib/format";
import { AmountInput, BalanceWarning, Button, Chip, Field, PageHeader, TextInput, spring } from "../components/ui";
import PaymentFlow from "../components/PaymentFlow";

function ServicesInner({ cat }: { cat: string | undefined }) {
  const category = getCategory(cat);
  const nav = useNavigate();
  const execute = useStore((s) => s.execute);
  const balance = useStore((s) => s.balance);
  const profileName = useStore((s) => s.name);

  const [target, setTarget] = useState("");
  const [extra, setExtra] = useState("");
  const [provider, setProvider] = useState<string | null>(null);
  const [productId, setProductId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [stage, setStage] = useState<"form" | "flow">("form");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const providers = useMemo(
    () => (category ? category.providers ?? [...new Set(category.products.map((p) => p.provider))] : []),
    [category]
  );

  if (!category) return <Navigate to="/layanan" replace />;

  const free = category.freeAmount;
  const detected = category.providerMode === "detect" ? detectOperator(target) : null;
  let visible: Product[] = [];
  if (!free) {
    if (category.id === "data") visible = detected ? category.products.filter((p) => p.provider === detected) : [];
    else if (category.providerMode === "pick") visible = provider ? category.products.filter((p) => p.provider === provider) : [];
    else visible = category.products;
  }
  const product = visible.find((p) => p.id === productId);
  const nominal = free ? toNumber(amount) : product?.price ?? 0;
  const fee = free?.adminFee ?? 0;

  const next = () => {
    const e: Record<string, string> = {};
    const msg = category.validate(target);
    if (msg) e.target = msg;
    if (category.extra && extra.trim().length < 3) e.extra = `Isi ${category.extra.label.toLowerCase()}.`;
    if (category.providerMode === "pick" && !provider) e.provider = "Pilih penyedia terlebih dahulu.";
    if (free) {
      if (nominal < free.min) e.amount = `Nominal minimal ${formatRupiah(free.min)}.`;
    } else if (!product) e.product = "Pilih produk terlebih dahulu.";
    if (!e.amount && !e.product && nominal + fee > balance) e.balance = `Saldo tidak cukup. Total ${formatRupiah(nominal + fee)}, saldo kamu ${formatRupiah(balance)}.`;
    setErrors(e);
    if (Object.keys(e).length === 0) setStage("flow");
  };

  if (stage === "flow") {
    const title = free
      ? `${category.name}${provider ? ` ${provider}` : ""}`
      : category.id === "pulsa" || category.id === "pln"
        ? product!.label
        : `${product!.provider} ${product!.label}`;
    return (
      <PaymentFlow
        title={category.name}
        amount={nominal + fee}
        rows={[
          { label: "Layanan", value: category.name },
          ...(free && provider ? [{ label: "Penyedia", value: provider }] : []),
          { label: category.inputLabel, value: target.trim() },
          ...(category.extra ? [{ label: category.extra.label, value: extra.trim() }] : []),
          { label: free ? "Nominal tagihan" : "Produk", value: free ? formatRupiah(nominal) : title },
          ...(product?.detail ? [{ label: "Keterangan", value: product.detail }] : []),
          ...(free ? [{ label: "Biaya admin", value: formatRupiah(fee) }] : []),
          { label: "Sumber dana", value: `${profileName} (Saldo ${BRAND})` },
        ]}
        execute={() =>
          execute({
            type: "service",
            title,
            subtitle: target.trim(),
            amount: nominal,
            fee: free ? fee : undefined,
            direction: "out",
            category: category.name,
            withToken: category.id === "pln",
          })
        }
        onBack={() => setStage("form")}
        onDone={() => nav("/", { replace: true })}
      />
    );
  }

  return (
    <div>
      <PageHeader title={category.name} />
      <div className="space-y-5 p-4">
        {category.providerMode === "pick" && (
          <Field label="Pilih penyedia" error={errors.provider}>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
              {providers.map((p) => (
                <Chip
                  key={p}
                  active={provider === p}
                  onClick={() => {
                    setProvider(p);
                    setProductId(null);
                  }}
                >
                  {p}
                </Chip>
              ))}
            </div>
          </Field>
        )}

        <Field label={category.inputLabel} htmlFor="tujuan" error={errors.target}>
          <TextInput id="tujuan" value={target} onChange={setTarget} placeholder={category.inputPlaceholder} inputMode={category.inputMode} />
          <AnimatePresence initial={false}>
            {detected && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden pt-1.5 text-[13px] font-semibold text-primary">
                Operator terdeteksi: {detected}
              </motion.p>
            )}
          </AnimatePresence>
        </Field>

        {category.extra && (
          <Field label={category.extra.label} htmlFor="extra" error={errors.extra}>
            <TextInput id="extra" value={extra} onChange={setExtra} placeholder={category.extra.placeholder} />
          </Field>
        )}

        {free ? (
          <Field label="Nominal tagihan" htmlFor="nominal" error={errors.amount}>
            <AmountInput value={amount} onChange={setAmount} />
            <p className="mt-2 text-xs text-muted">
              {free.hint} Biaya admin {formatRupiah(free.adminFee)}.
            </p>
          </Field>
        ) : (
          <Field label="Pilih produk" error={errors.product}>
            {visible.length === 0 ? (
              <p className="rounded-xl2 border border-dashed border-line p-4 text-center text-[13px] text-muted">
                {category.id === "data" ? "Masukkan nomor HP yang valid agar paket data operatornya tampil." : "Pilih penyedia untuk menampilkan produk."}
              </p>
            ) : (
              <motion.ul key={provider ?? detected ?? "all"} initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.03 } } }} className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Daftar produk">
                {visible.map((p) => {
                  const on = productId === p.id;
                  return (
                    <motion.li key={p.id} variants={{ hidden: { y: 8 }, show: { y: 0 } }}>
                      <motion.button
                        type="button"
                        role="radio"
                        aria-checked={on}
                        whileTap={{ scale: 0.96 }}
                        transition={spring}
                        onClick={() => setProductId(p.id)}
                        className={`h-full w-full rounded-xl2 border p-3 text-left transition-colors ${on ? "border-primary bg-soft" : "border-line bg-card hover:bg-card2"}`}
                      >
                        <p className="text-sm font-bold leading-snug">{p.label}</p>
                        {p.detail && <p className="mt-0.5 text-[11px] text-muted">{p.detail}</p>}
                        <p className="mt-2 text-sm font-extrabold text-primary">{formatRupiah(p.price)}</p>
                      </motion.button>
                    </motion.li>
                  );
                })}
              </motion.ul>
            )}
            <p className="mt-2 text-[11px] text-muted">Harga dapat berbeda sewaktu-waktu.</p>
          </Field>
        )}

        <div>
          <p className="text-xs text-muted">Saldo {formatRupiah(balance)}</p>
          <BalanceWarning need={nominal + fee} balance={balance} />
        </div>

        <Button onClick={next}>Lanjut</Button>
      </div>
    </div>
  );
}

export default function Services() {
  const { cat } = useParams();
  return <ServicesInner key={cat} cat={cat} />;
}
