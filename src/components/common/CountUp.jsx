import { useEffect, useRef } from "react";
import { animate, useInView } from "framer-motion";

export default function CountUp({ value = 0, duration = 1.6 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const controls = animate(0, Number(value) || 0, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-IN"); },
    });
    return () => controls.stop();
  }, [inView, value, duration]);
  return <span ref={ref}>0</span>;
}
