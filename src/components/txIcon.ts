import { ArrowDownLeft, ArrowUpRight, Bank, Bus, DeviceMobile, QrCode, Train, Wallet, type Icon } from "@phosphor-icons/react";
import type { Tx } from "../store";
import { CATEGORIES } from "../data/products";
import { ICONS } from "./icons";

export const iconFor = (tx: Tx): Icon => {
  if (tx.ticket) return tx.ticket.kind === "krl" ? Train : Bus;
  if (tx.type === "qris") return QrCode;
  if (tx.type === "topup_saldo") return Wallet;
  if (tx.type === "transfer") return tx.party?.kind === "bank" ? Bank : tx.party?.kind === "phone" ? DeviceMobile : ArrowUpRight;
  if (tx.type === "service") {
    const cat = CATEGORIES.find((c) => c.name === tx.category);
    if (cat && ICONS[cat.icon]) return ICONS[cat.icon];
  }
  return tx.direction === "in" ? ArrowDownLeft : ArrowUpRight;
};

export const typeLabel = (tx: Tx): string =>
  tx.type === "transfer"
    ? tx.party?.kind === "bank"
      ? "Transfer bank"
      : "Transfer"
    : tx.type === "qris"
      ? "QRIS"
      : tx.type === "topup_saldo"
        ? "Top up saldo"
        : tx.category ?? "Pembayaran";
