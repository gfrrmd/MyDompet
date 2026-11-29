import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Bus, CaretRight, type Icon } from "@phosphor-icons/react";
import { CATEGORIES, type Group } from "../data/products";
import { ICONS } from "../components/icons";
import { PageHeader, itemVariants, listVariants, spring } from "../components/ui";

const GROUPS: Group[] = ["Pulsa & Data", "Tagihan", "Hiburan & Transportasi"];

export default function AllServices() {
  return (
    <div>
      <PageHeader title="Semua layanan" />
      <div className="space-y-6 p-4">
        {GROUPS.map((g) => (
          <section key={g}>
            <h2 className="mb-2 text-[13px] font-semibold text-muted">{g}</h2>
            <motion.ul variants={listVariants} initial="hidden" animate="show" className="divide-y divide-line overflow-hidden rounded-xl2 border border-line bg-card shadow-card">
              {[
                ...CATEGORIES.filter((c) => c.group === g).map((c): { to: string; name: string; Icon: Icon } => ({ to: `/layanan/${c.id}`, name: c.name, Icon: ICONS[c.icon] })),
                ...(g === "Hiburan & Transportasi" ? [{ to: "/transportasi", name: "Transportasi (Transjakarta & KRL)", Icon: Bus }] : []),
              ].map((c) => {
                const Icon = c.Icon;
                return (
                  <motion.li variants={itemVariants} key={c.to}>
                    <Link to={c.to}>
                      <motion.span whileTap={{ scale: 0.98 }} transition={spring} className="flex items-center gap-3 p-3.5 transition-colors hover:bg-card2">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-soft text-primary">
                          <Icon size={22} weight="duotone" />
                        </span>
                        <span className="flex-1 text-sm font-bold">{c.name}</span>
                        <CaretRight size={18} className="text-muted" />
                      </motion.span>
                    </Link>
                  </motion.li>
                );
              })}
            </motion.ul>
          </section>
        ))}
      </div>
    </div>
  );
}
