export interface BankInfo {
  name: string;
  code: string;
}

/** Bank-bank di Indonesia yang umum dipakai untuk transfer. */
export const BANKS: BankInfo[] = [
  { name: "Bank Central Asia (BCA)", code: "BCA" },
  { name: "Bank Mandiri", code: "MDR" },
  { name: "Bank Negara Indonesia (BNI)", code: "BNI" },
  { name: "Bank Rakyat Indonesia (BRI)", code: "BRI" },
  { name: "Bank Syariah Indonesia (BSI)", code: "BSI" },
  { name: "CIMB Niaga", code: "CIMB" },
  { name: "Bank Permata", code: "PMT" },
  { name: "Bank Danamon", code: "DNM" },
  { name: "Bank Tabungan Negara (BTN)", code: "BTN" },
  { name: "Bank Jago", code: "JGO" },
  { name: "SeaBank", code: "SEA" },
  { name: "Allo Bank", code: "ALO" },
  { name: "Bank Neo Commerce", code: "NEO" },
  { name: "blu by BCA Digital", code: "BLU" },
  { name: "Jenius (Bank BTPN)", code: "JNS" },
  { name: "Bank OCBC", code: "OCBC" },
  { name: "Bank Maybank Indonesia", code: "MBK" },
  { name: "Bank UOB Indonesia", code: "UOB" },
  { name: "Bank Panin", code: "PNN" },
  { name: "Bank Mega", code: "MEG" },
  { name: "Bank Syariah Mandiri", code: "BSM" },
  { name: "Bank Muamalat", code: "MMT" },
  { name: "Bank Sinarmas", code: "SMS" },
  { name: "Bank Bukopin (KB Bukopin)", code: "KBB" },
  { name: "Bank Commonwealth", code: "CWB" },
  { name: "Bank BJB", code: "BJB" },
  { name: "Bank DKI", code: "DKI" },
  { name: "Bank Jatim", code: "JTM" },
  { name: "Bank Jateng", code: "JTG" },
  { name: "Bank Nagari", code: "NGR" },
  { name: "Bank Sumut", code: "SMT" },
  { name: "Bank Kalsel", code: "KLS" },
  { name: "Bank Papua", code: "PPA" },
];
