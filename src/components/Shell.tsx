import type { ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ChartPieSlice, ClockCounterClockwise, House, QrCode, UserCircle } from "@phosphor-icons/react";
import { spring } from "./ui";

const NAV_PATHS = ["/", "/riwayat", "/qris", "/ringkasan", "/profil"];

const items = [
  { to: "/", label: "Beranda", Icon: House },
  { to: "/riwayat", label: "Riwayat", Icon: ClockCounterClockwise },
  { to: "/qris", label: "Bayar", Icon: QrCode },
  { to: "/ringkasan", label: "Ringkasan", Icon: ChartPieSlice },
  { to: "/profil", label: "Profil", Icon: UserCircle },
];

export default function Shell({ children, nav = true }: { children: ReactNode; nav?: boolean }) {
  const { pathname } = useLocation();
  const showNav = nav && NAV_PATHS.includes(pathname);

  return (
    <div className="flex min-h-[100dvh] justify-center">
      <div className="relative min-h-[100dvh] w-full max-w-[430px] bg-bg sm:border-x sm:border-line">
        <main className={showNav ? "pb-28" : "pb-8"}>{children}</main>

        {showNav && (
          <nav
            aria-label="Navigasi utama"
            className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[430px] border-t border-line bg-card px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2"
          >
            <ul className="grid grid-cols-5 items-end">
              {items.map(({ to, label, Icon }) => {
                const fab = to === "/qris";
                return (
                  <li key={to} className="flex justify-center">
                    <NavLink to={to} end aria-label={label} className="relative flex flex-col items-center">
                      {({ isActive }) =>
                        fab ? (
                          <motion.span
                            whileTap={{ scale: 0.9 }}
                            transition={spring}
                            className="-mt-8 flex flex-col items-center gap-1 text-[11px] font-semibold text-primary"
                          >
                            <span className="grid h-14 w-14 place-items-center rounded-full border-4 border-bg bg-primary text-onprimary shadow-fab">
                              <Icon size={26} weight="bold" />
                            </span>
                            {label}
                          </motion.span>
                        ) : (
                          <motion.span
                            whileTap={{ scale: 0.88 }}
                            transition={spring}
                            className={`relative flex flex-col items-center gap-1 px-3 py-1.5 text-[11px] font-semibold transition-colors ${isActive ? "text-primary" : "text-muted"}`}
                          >
                            {isActive && <span className="absolute inset-x-1 -top-2 h-[3px] rounded-full bg-primary" />}
                            <Icon size={24} weight={isActive ? "fill" : "regular"} />
                            {label}
                          </motion.span>
                        )
                      }
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
