import { Route, Routes, useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import DashboardLayout from "../components/layout/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";

import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import Unauthorized from "../pages/Unauthorized";
import Login from "../features/auth/Login";
import Register from "../features/auth/Register";
import AdminLogin from "../features/auth/adminlogin";
import AdminRegistration from "../features/auth/adminregidtration.jsx";
import VerifyCertificate from "../features/certificates/VerifyCertificate";
import Dashboard from "../features/dashboard/Dashboard";
import WebinarList from "../features/webinars/WebinarList";
import StudentList from "../features/students/StudentList";
import CertificateList from "../features/certificates/CertificateList";

const variants = {
  initial: { opacity: 0, y: 30, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -20, filter: "blur(8px)" },
};

function PublicLayout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  return (
    <>
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.div key={pathname} variants={variants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
          {outlet}
        </motion.div>
      </AnimatePresence>
      <Footer />
    </>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/register" element={<AdminRegistration />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify" element={<VerifyCertificate />} />
        <Route path="/verify/:certificateId" element={<VerifyCertificate />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="webinars" element={<WebinarList />} />
          <Route path="students" element={<StudentList />} />
          <Route path="certificates" element={<CertificateList />} />
        </Route>
      </Route>

      <Route path="*" element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
