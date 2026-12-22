import { Toaster } from "react-hot-toast";
import { motion, useScroll, useSpring } from "framer-motion";
import AnimatedBackground from "./components/layout/AnimatedBackground";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <div className="app-shell">
      <AnimatedBackground />
      <motion.div className="scroll-progress" style={{ scaleX }} />
      <main className="app-main">
        <AppRoutes />
      </main>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: "#121a44", color: "#e9edff", border: "1px solid rgba(160,175,255,0.2)", borderRadius: 14 },
        }}
      />
    </div>
  );
}
