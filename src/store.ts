import { create } from "zustand";
import { persist } from "zustand/middleware";
import { makeId, makePlnToken, makeRef } from "./lib/ref";

export type TxType = "transfer" | "service" | "qris" | "topup_saldo";
export type Direction = "in" | "out";
export type Status = "success" | "failed";
export type FailMode = "random" | "success" | "fail";
export type Theme = "system" | "light" | "dark";

export interface Party {
  kind: "phone" | "bank";
  name: string;
  number: string;
  bank?: string;
}

export interface Ticket {
  kind: "transjakarta" | "krl";
  from?: string;
  to?: string;
  /** Kode QR acak untuk mesin gate saat masuk (tap in). */
  qrIn: string;
  /** Kode QR acak untuk mesin gate saat keluar (tap out). */
  qrOut: string;
  /** Sudah menekan "Sudah Tap-In": QR tap out baru ditampilkan. */
  tappedIn?: boolean;
}

export interface Tx {
  id: string;
  type: TxType;
  title: string;
  subtitle: string;
  /** Total yang didebit/dikredit (sudah termasuk biaya admin). */
  amount: number;
  fee?: number;
  direction: Direction;
  status: Status;
  createdAt: number;
  ref: string;
  category?: string;
  note?: string;
  token?: string;
  failReason?: string;
  party?: Party;
  ticket?: Ticket;
}

export interface TxDraft {
  type: TxType;
  title: string;
  subtitle: string;
  /** Nominal tanpa biaya admin. */
  amount: number;
  fee?: number;
  direction: Direction;
  category?: string;
  note?: string;
  withToken?: boolean;
  party?: Party;
  ticket?: Ticket;
}

interface Data {
  onboarded: boolean;
  name: string;
  phone: string;
  pinHash: string;
  pinSalt: string;
  balance: number;
  hideBalance: boolean;
  failMode: FailMode;
  theme: Theme;
  history: Tx[];
}

interface Actions {
  register: (name: string, phone: string, pinHash: string, pinSalt: string) => void;
  setProfile: (name: string, phone: string) => void;
  setPin: (pinHash: string, pinSalt: string) => void;
  setHideBalance: (v: boolean) => void;
  setFailMode: (m: FailMode) => void;
  setTheme: (t: Theme) => void;
  execute: (d: TxDraft) => Tx;
  topUpSaldo: (amount: number) => Tx;
  markTappedIn: (id: string) => void;
  clearHistory: () => void;
  resetAll: () => void;
  exportJson: () => string;
  importJson: (raw: string) => boolean;
}

export const FAIL_CHANCE = 0.08;
export const DAILY_LIMIT = 25_000_000;
export const MIN_TOPUP = 1_000;
export const MAX_TOPUP = 100_000_000_000;

const initial: Data = {
  onboarded: false,
  name: "",
  phone: "",
  pinHash: "",
  pinSalt: "",
  balance: 500_000,
  hideBalance: false,
  failMode: "success",
  theme: "system",
  history: [],
};

export const useStore = create<Data & Actions>()(
  persist(
    (set, get) => ({
      ...initial,

      register: (name, phone, pinHash, pinSalt) =>
        set({ onboarded: true, name: name.trim(), phone: phone.trim(), pinHash, pinSalt }),
      setProfile: (name, phone) => set({ name: name.trim(), phone: phone.trim() }),
      setPin: (pinHash, pinSalt) => set({ pinHash, pinSalt }),
      setHideBalance: (hideBalance) => set({ hideBalance }),
      setFailMode: (failMode) => set({ failMode }),
      setTheme: (theme) => set({ theme }),

      execute: (d) => {
        const s = get();
        const total = d.amount + (d.fee ?? 0);
        let failReason: string | undefined;

        if (d.direction === "out") {
          const today = new Date().toDateString();
          const daily = s.history
            .filter((t) => t.status === "success" && t.direction === "out" && new Date(t.createdAt).toDateString() === today)
            .reduce((a, t) => a + t.amount, 0);

          if (total > s.balance) failReason = "Saldo tidak cukup untuk transaksi ini.";
          else if (daily + total > DAILY_LIMIT) failReason = "Limit transaksi harian tercapai.";
          else if (s.failMode === "fail" || (s.failMode === "random" && Math.random() < FAIL_CHANCE))
            failReason = "Transaksi tidak dapat diproses saat ini. Silakan coba lagi.";
        }

        const ok = !failReason;
        const tx: Tx = {
          id: makeId(),
          type: d.type,
          title: d.title,
          subtitle: d.subtitle,
          amount: total,
          fee: d.fee,
          direction: d.direction,
          status: ok ? "success" : "failed",
          createdAt: Date.now(),
          ref: makeRef(),
          category: d.category,
          note: d.note,
          party: d.party,
          ticket: ok ? d.ticket : undefined,
          token: ok && d.withToken ? makePlnToken() : undefined,
          failReason,
        };

        set((st) => ({
          history: [tx, ...st.history],
          balance: ok ? st.balance + (d.direction === "out" ? -total : total) : st.balance,
        }));
        return tx;
      },

      topUpSaldo: (amount) => {
        const tx: Tx = {
          id: makeId(),
          type: "topup_saldo",
          title: "Top up saldo",
          subtitle: "Penambahan saldo",
          amount,
          direction: "in",
          status: "success",
          createdAt: Date.now(),
          ref: makeRef(),
        };
        set((st) => ({ history: [tx, ...st.history], balance: st.balance + amount }));
        return tx;
      },

      markTappedIn: (id) =>
        set((st) => ({ history: st.history.map((t) => (t.id === id && t.ticket ? { ...t, ticket: { ...t.ticket, tappedIn: true } } : t)) })),

      clearHistory: () => set({ history: [] }),
      resetAll: () => set({ ...initial }),

      exportJson: () => {
        const { name, phone, balance, failMode, theme, history } = get();
        return JSON.stringify({ app: "mydompet", version: 2, name, phone, balance, failMode, theme, history }, null, 2);
      },

      importJson: (raw) => {
        try {
          const o = JSON.parse(raw) as Partial<Data> & { app?: string };
          if ((o.app !== "mydompet" && o.app !== "arta") || typeof o.balance !== "number" || !Array.isArray(o.history)) return false;
          set({
            name: typeof o.name === "string" ? o.name : get().name,
            phone: typeof o.phone === "string" ? o.phone : get().phone,
            balance: o.balance,
            failMode: o.failMode === "random" || o.failMode === "fail" ? o.failMode : "success",
            theme: o.theme === "light" || o.theme === "dark" ? o.theme : "system",
            history: o.history as Tx[],
          });
          return true;
        } catch {
          return false;
        }
      },
    }),
    { name: "arta:v1", version: 1 }
  )
);
