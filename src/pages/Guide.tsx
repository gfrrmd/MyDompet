import { motion } from "framer-motion";
import { GUIDE_STEPS } from "../data/guide";
import { ICONS } from "../components/icons";
import { Card, PageHeader, itemVariants, listVariants } from "../components/ui";

export default function Guide() {
  return (
    <div>
      <PageHeader title="Panduan penggunaan" />
      <motion.div variants={listVariants} initial="hidden" animate="show" className="space-y-3 p-4">
        {GUIDE_STEPS.map((s) => {
          const I = ICONS[s.icon];
          return (
            <motion.div variants={itemVariants} key={s.title}>
              <Card className="flex gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-soft text-primary">{I && <I size={24} weight="duotone" />}</span>
                <div>
                  <h2 className="text-[15px] font-bold">{s.title}</h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">{s.body}</p>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
