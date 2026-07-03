import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LandingPage } from "./pages/LandingPage";
import { BarberApp } from "./pages/barber/BarberApp";
import { AdminApp } from "./pages/admin/AdminApp";
import { CancelBookingPage } from "./pages/CancelBookingPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/barber" element={<BarberApp />} />
        <Route path="/admin" element={<AdminApp />} />
        <Route path="/cancelar" element={<CancelBookingPage />} />
      </Routes>
    </BrowserRouter>
  );
}
