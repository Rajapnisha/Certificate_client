import { motion } from "framer-motion";

export default function Loader({ fullscreen = false, text = "" }) {
  const body = (
    <div>
      <div className="orbit" style={{ margin: "0 auto" }}>
        <span /><span /><span />
      </div>
      {text && <p className="loader-text">{text}</p>}
    </div>
  );
  if (fullscreen) {
    return (
      <motion.div className="loader-full" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
        {body}
      </motion.div>
    );
  }
  return <div className="loader-inline">{body}</div>;
}
