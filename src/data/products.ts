/**
 * Katalog produk layanan.
 *
 * Harga adalah perkiraan umum pasar (pulsa, paket data, e-money, voucher game, tiket transportasi)
 * dan bisa berbeda dari harga sebenarnya. Token PLN: pecahan Rp20 ribu - Rp1 juta + biaya admin.
 * Tagihan (listrik pascabayar, BPJS, PDAM, internet) memakai nominal yang diisi pengguna.
 */

export interface Product {
  id: string;
  label: string;
  detail?: string;
  price: number;
  provider: string;
}

export type ProviderMode = "detect" | "pick" | "none";

export type Group = "Pulsa & Data" | "Tagihan" | "Hiburan & Transportasi";

export interface Category {
  id: string;
  name: string;
  group: Group;
  icon: string;
  providerMode: ProviderMode;
  /** Daftar penyedia untuk kategori tagihan dengan nominal bebas. */
  providers?: string[];
  inputLabel: string;
  inputPlaceholder: string;
  inputMode: "numeric" | "tel" | "text";
  validate: (v: string) => string | null;
  /** Kolom tambahan (misalnya nama PDAM). */
  extra?: { label: string; placeholder: string };
  /** Jika ada, nominal diisi pengguna (tagihan) dan dikenai biaya admin. */
  freeAmount?: { min: number; adminFee: number; hint: string };
  products: Product[];
}

const phoneOk = (v: string) =>
  /^(\+62|62|0)8\d{8,12}$/.test(v.replace(/[\s-]/g, "")) ? null : "Nomor HP tidak valid. Contoh: 081234567890.";

export const OPERATORS = ["Telkomsel", "Indosat", "XL", "Tri", "Smartfren"] as const;

export const detectOperator = (raw: string): string | null => {
  const n = raw.replace(/[\s+-]/g, "").replace(/^62/, "0");
  const p = n.slice(0, 4);
  if (/^08(11|12|13|21|22|23|52|53|51)$/.test(p)) return "Telkomsel";
  if (/^08(14|15|16|55|56|57|58)$/.test(p)) return "Indosat";
  if (/^08(17|18|19|59|77|78)$/.test(p)) return "XL";
  if (/^08(95|96|97|98|99)$/.test(p)) return "Tri";
  if (/^08(81|82|83|84|85|86|87|88|89)$/.test(p)) return "Smartfren";
  return null;
};

const pulsa = [
  ["5.000", 6500, 5000],
  ["10.000", 11500, 10000],
  ["20.000", 21500, 20000],
  ["25.000", 26500, 25000],
  ["50.000", 51500, 50000],
  ["100.000", 101500, 100000],
] as const;

const data: Product[] = [
  { id: "tsel-1", provider: "Telkomsel", label: "Internet 2 GB", detail: "Berlaku 7 hari", price: 16000 },
  { id: "tsel-2", provider: "Telkomsel", label: "Internet 8 GB", detail: "Berlaku 30 hari", price: 45000 },
  { id: "tsel-3", provider: "Telkomsel", label: "Internet 25 GB", detail: "Berlaku 30 hari", price: 82000 },
  { id: "isat-1", provider: "Indosat", label: "Freedom 2 GB", detail: "Berlaku 7 hari", price: 15000 },
  { id: "isat-2", provider: "Indosat", label: "Freedom 15 GB", detail: "Berlaku 30 hari", price: 55000 },
  { id: "isat-3", provider: "Indosat", label: "Freedom 40 GB", detail: "Berlaku 30 hari", price: 89000 },
  { id: "xl-1", provider: "XL", label: "Xtra Combo 3 GB", detail: "Berlaku 7 hari", price: 18000 },
  { id: "xl-2", provider: "XL", label: "Xtra Combo 16 GB", detail: "Berlaku 30 hari", price: 62000 },
  { id: "xl-3", provider: "XL", label: "Xtra Combo 40 GB", detail: "Berlaku 30 hari", price: 99000 },
  { id: "tri-1", provider: "Tri", label: "Happy 3 GB", detail: "Berlaku 7 hari", price: 14000 },
  { id: "tri-2", provider: "Tri", label: "Happy 20 GB", detail: "Berlaku 30 hari", price: 50000 },
  { id: "tri-3", provider: "Tri", label: "Happy 50 GB", detail: "Berlaku 30 hari", price: 85000 },
  { id: "smf-1", provider: "Smartfren", label: "Unlimited Nonstop 2 GB", detail: "Berlaku 7 hari", price: 13000 },
  { id: "smf-2", provider: "Smartfren", label: "Unlimited Nonstop 15 GB", detail: "Berlaku 30 hari", price: 48000 },
  { id: "smf-3", provider: "Smartfren", label: "Unlimited Nonstop 50 GB", detail: "Berlaku 30 hari", price: 90000 },
];

const plnAdmin = 2500;
const pln = [20000, 50000, 100000, 200000, 500000, 1000000].map((n) => ({
  id: `pln-${n}`,
  provider: "PLN",
  label: `Token ${new Intl.NumberFormat("id-ID").format(n)}`,
  detail: "Termasuk biaya admin Rp2.500",
  price: n + plnAdmin,
}));

const emoney: Product[] = [
  ...[20000, 50000, 100000, 200000].flatMap((n) =>
    ["Mandiri e-money", "BCA Flazz", "BNI TapCash", "BRI Brizzi"].map((p) => ({
      id: `${p}-${n}`.replace(/\s/g, "-").toLowerCase(),
      provider: p,
      label: `Saldo ${new Intl.NumberFormat("id-ID").format(n)}`,
      detail: "Biaya admin Rp2.000",
      price: n + 2000,
    }))
  ),
];

const game: Product[] = [
  { id: "ml-wdp", provider: "Mobile Legends", label: "Weekly Diamond Pass", price: 29500 },
  { id: "ml-86", provider: "Mobile Legends", label: "86 Diamond", price: 23000 },
  { id: "ml-172", provider: "Mobile Legends", label: "172 Diamond", price: 45500 },
  { id: "ml-257", provider: "Mobile Legends", label: "257 Diamond", price: 67000 },
  { id: "ml-514", provider: "Mobile Legends", label: "514 Diamond", price: 133000 },
  { id: "ml-706", provider: "Mobile Legends", label: "706 Diamond", price: 182000 },
  { id: "ff-70", provider: "Free Fire", label: "70 Diamond", price: 10500 },
  { id: "ff-140", provider: "Free Fire", label: "140 Diamond", price: 21000 },
  { id: "ff-355", provider: "Free Fire", label: "355 Diamond", price: 51000 },
  { id: "ff-720", provider: "Free Fire", label: "720 Diamond", price: 102000 },
  { id: "ff-1450", provider: "Free Fire", label: "1.450 Diamond", price: 204000 },
  { id: "gi-60", provider: "Genshin Impact", label: "60 Genesis Crystal", price: 16500 },
  { id: "gi-330", provider: "Genshin Impact", label: "300 + 30 Genesis Crystal", price: 79500 },
  { id: "gi-1090", provider: "Genshin Impact", label: "980 + 110 Genesis Crystal", price: 249000 },
  { id: "gi-2240", provider: "Genshin Impact", label: "1.980 + 260 Genesis Crystal", price: 499000 },
  { id: "gi-3880", provider: "Genshin Impact", label: "3.280 + 600 Genesis Crystal", price: 799000 },
  { id: "gi-8080", provider: "Genshin Impact", label: "6.480 + 1.600 Genesis Crystal", price: 1599000 },
];

const digits = (re: RegExp, msg: string) => (v: string) => (re.test(v.replace(/\s/g, "")) ? null : msg);

export const CATEGORIES: Category[] = [
  {
    id: "pulsa",
    name: "Pulsa",
    group: "Pulsa & Data",
    icon: "DeviceMobile",
    providerMode: "detect",
    inputLabel: "Nomor HP",
    inputPlaceholder: "081234567890",
    inputMode: "tel",
    validate: phoneOk,
    products: pulsa.map(([l, price, n]) => ({
      id: `pulsa-${n}`,
      provider: "Semua operator",
      label: `Pulsa ${l}`,
      detail: "Masa aktif mengikuti operator",
      price,
    })),
  },
  {
    id: "data",
    name: "Paket Data",
    group: "Pulsa & Data",
    icon: "WifiHigh",
    providerMode: "detect",
    inputLabel: "Nomor HP",
    inputPlaceholder: "081234567890",
    inputMode: "tel",
    validate: phoneOk,
    products: data,
  },
  {
    id: "pln",
    name: "Token PLN",
    group: "Tagihan",
    icon: "Lightning",
    providerMode: "none",
    inputLabel: "Nomor meter / ID pelanggan",
    inputPlaceholder: "11 atau 12 digit",
    inputMode: "numeric",
    validate: digits(/^\d{11,12}$/, "Nomor meter harus 11 atau 12 digit."),
    products: pln,
  },
  {
    id: "listrik",
    name: "Listrik Pascabayar",
    group: "Tagihan",
    icon: "Plug",
    providerMode: "none",
    inputLabel: "ID pelanggan PLN",
    inputPlaceholder: "12 digit ID pelanggan",
    inputMode: "numeric",
    validate: digits(/^\d{12}$/, "ID pelanggan PLN harus 12 digit."),
    freeAmount: { min: 10_000, adminFee: 2_500, hint: "Isi nominal sesuai tagihan listrik bulan ini." },
    products: [],
  },
  {
    id: "bpjs",
    name: "BPJS Kesehatan",
    group: "Tagihan",
    icon: "Heartbeat",
    providerMode: "none",
    inputLabel: "Nomor Virtual Account",
    inputPlaceholder: "16 digit nomor VA",
    inputMode: "numeric",
    validate: digits(/^\d{16}$/, "Nomor Virtual Account harus 16 digit."),
    freeAmount: { min: 10_000, adminFee: 2_500, hint: "Isi nominal sesuai iuran yang harus dibayar." },
    products: [],
  },
  {
    id: "pdam",
    name: "PDAM",
    group: "Tagihan",
    icon: "Drop",
    providerMode: "none",
    inputLabel: "Nomor pelanggan",
    inputPlaceholder: "Nomor pelanggan PDAM",
    inputMode: "numeric",
    validate: digits(/^\d{5,16}$/, "Nomor pelanggan harus 5 sampai 16 digit."),
    extra: { label: "Wilayah PDAM", placeholder: "Contoh: PAM Jaya" },
    freeAmount: { min: 10_000, adminFee: 2_500, hint: "Isi nominal sesuai tagihan air bulan ini." },
    products: [],
  },
  {
    id: "internet",
    name: "Internet & TV Kabel",
    group: "Tagihan",
    icon: "Globe",
    providerMode: "pick",
    providers: ["IndiHome", "Biznet", "MyRepublic", "First Media", "Iconnet"],
    inputLabel: "Nomor pelanggan",
    inputPlaceholder: "Nomor pelanggan / ID akun",
    inputMode: "numeric",
    validate: digits(/^\d{6,16}$/, "Nomor pelanggan harus 6 sampai 16 digit."),
    freeAmount: { min: 10_000, adminFee: 2_500, hint: "Isi nominal sesuai tagihan bulan ini." },
    products: [],
  },
  {
    id: "emoney",
    name: "E-money",
    group: "Hiburan & Transportasi",
    icon: "CreditCard",
    providerMode: "pick",
    inputLabel: "Nomor kartu",
    inputPlaceholder: "16 digit nomor kartu",
    inputMode: "numeric",
    validate: digits(/^\d{16}$/, "Nomor kartu harus 16 digit."),
    products: emoney,
  },
  {
    id: "game",
    name: "Voucher Game",
    group: "Hiburan & Transportasi",
    icon: "GameController",
    providerMode: "pick",
    inputLabel: "ID pemain",
    inputPlaceholder: "Contoh: 12345678 (1234)",
    inputMode: "text",
    validate: (v) => (/^\d{5,}/.test(v.trim()) ? null : "ID pemain tidak valid. Mulai dengan minimal 5 angka."),
    products: game,
  },
];

export const getCategory = (id: string | undefined): Category | undefined =>
  CATEGORIES.find((c) => c.id === id);
