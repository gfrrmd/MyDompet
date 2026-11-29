import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { useStore } from "./store";
import ErrorBoundary from "./components/ErrorBoundary";
import Shell from "./components/Shell";
import InstallPrompt from "./components/InstallPrompt";
import Onboarding from "./components/Onboarding";
import Home from "./pages/Home";
import Summary from "./pages/Summary";
import { QrisPay, QrisScanner } from "./pages/Qris";
import History from "./pages/History";
import Profile from "./pages/Profile";
import Transfer from "./pages/Transfer";
import Services from "./pages/Services";
import AllServices from "./pages/AllServices";
import SecretTopup from "./pages/SecretTopup";
import Info from "./pages/Info";
import Guide from "./pages/Guide";
import Transportasi from "./pages/Transportasi";

function useTheme() {
  const theme = useStore((s) => s.theme);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0A1116" : "#F3F5F7");
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
}

export default function App() {
  const onboarded = useStore((s) => s.onboarded);
  const location = useLocation();
  useTheme();

  useEffect(() => {
    // Kurung kurawal wajib: React memanggil nilai balik effect sebagai fungsi pembersih.
    // Di sebagian Android, window.scrollTo mengembalikan nilai non-fungsi sehingga error "n is not a function".
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (!onboarded)
    return (
      <Shell nav={false}>
        <ErrorBoundary>
          <Onboarding />
        </ErrorBoundary>
      </Shell>
    );

  return (
    <Shell>
      {/* Tanpa animasi pindah halaman: animasi/transform di level halaman memicu layar blank di sebagian Android. */}
      <ErrorBoundary resetKey={location.pathname}>
      <div key={location.pathname}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/ringkasan" element={<Summary />} />
            <Route path="/qris" element={<QrisScanner />} />
            <Route path="/qris/bayar" element={<QrisPay />} />
            <Route path="/riwayat" element={<History />} />
            <Route path="/profil" element={<Profile />} />
            <Route path="/transfer" element={<Transfer />} />
            <Route path="/layanan" element={<AllServices />} />
            <Route path="/transportasi" element={<Transportasi />} />
            <Route path="/layanan/:cat" element={<Services />} />
            <Route path="/rahasia" element={<SecretTopup />} />
            <Route path="/topup" element={<Info title="Top up saldo" message="Metode top up belum tersedia untuk akun ini." />} />
            <Route path="/panduan" element={<Guide />} />
            <Route path="*" element={<Home />} />
          </Routes>
      </div>
      </ErrorBoundary>
      <InstallPrompt />
    </Shell>
  );
}
