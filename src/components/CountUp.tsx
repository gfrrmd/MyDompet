import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { formatRupiah } from "../lib/format";

let played = false;

/** Angka rupiah yang menghitung naik. `intro` memutar animasi dari nol sekali per sesi. */
export default function CountUp({ to, intro = false }: { to: number; intro?: boolean }) {
  const reduce = useReducedMotion();
  const startFromZero = intro && !played;
  const [value, setValue] = useState(startFromZero ? 0 : to);
  const prev = useRef(startFromZero ? 0 : to);

  useEffect(() => {
    played = true;
    if (reduce) {
      setValue(to);
      prev.current = to;
      return;
    }
    const controls = animate(prev.current, to, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    prev.current = to;
    return () => controls.stop();
  }, [to, reduce]);

  return <>{formatRupiah(value)}</>;
}
