import { useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "../../utils/helpers";

/** Magnetic, ripple-on-click button. `as` lets it render a router <Link>. */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  block = false,
  magnetic = true,
  as,
  className,
  onClick,
  disabled,
  type = "button",
  ...rest
}) {
  const ref = useRef(null);
  const [ripples, setRipples] = useState([]);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 });
  const sy = useSpring(y, { stiffness: 220, damping: 16 });

  const Tag = useMemo(() => (as ? motion.create(as) : motion.button), [as]);

  const onMove = (e) => {
    if (!magnetic || disabled) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.22);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.3);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  const handleClick = (e) => {
    const r = ref.current.getBoundingClientRect();
    const id = Date.now() + Math.random();
    const size = Math.max(r.width, r.height);
    setRipples((p) => [...p, { id, left: e.clientX - r.left - size / 2, top: e.clientY - r.top - size / 2, size }]);
    setTimeout(() => setRipples((p) => p.filter((q) => q.id !== id)), 700);
    onClick?.(e);
  };

  const props = as ? rest : { type, disabled: disabled || loading, ...rest };

  return (
    <Tag
      ref={ref}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.94 }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onClick={handleClick}
      className={cn("btn", variant !== "primary" && `btn-${variant}`, size !== "md" && `btn-${size}`, block && "btn-block", className)}
      {...props}
    >
      {loading && <span className="spinner-sm" />}
      {children}
      {ripples.map((r) => (
        <span key={r.id} className="ripple" style={{ left: r.left, top: r.top, width: r.size, height: r.size }} />
      ))}
    </Tag>
  );
}
