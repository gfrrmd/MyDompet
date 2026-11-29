import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Info as InfoIcon } from "@phosphor-icons/react";
import { Button, PageHeader } from "../components/ui";

export default function Info({ title, message }: { title: string; message: string }) {
  const nav = useNavigate();
  return (
    <div>
      <PageHeader title={title} />
      <motion.div initial={{ y: 12 }} animate={{ y: 0 }} className="px-6 pt-16 text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-soft text-primary">
          <InfoIcon size={40} weight="duotone" />
        </span>
        <h2 className="mt-5 text-xl font-extrabold tracking-tight">{title} belum tersedia</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
        <div className="mt-8">
          <Button onClick={() => nav("/", { replace: true })}>Kembali ke Beranda</Button>
        </div>
      </motion.div>
    </div>
  );
}
