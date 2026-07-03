import { useState } from "react";
import { Header } from "../components/layout/Header";
import { NavigationDrawer } from "../components/layout/NavigationDrawer";
import { Footer } from "../components/layout/Footer";
import { Hero } from "../components/sections/Hero";
import { Services } from "../components/sections/Services";
import { TeamSquad } from "../components/sections/TeamSquad";
import { Membership } from "../components/sections/Membership";
import { Testimonials } from "../components/sections/Testimonials";
import { BookingModal } from "../components/booking/BookingModal";

interface BookingPreset {
  serviceId?: number;
  barberId?: number;
}

export function LandingPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preset, setPreset] = useState<BookingPreset>({});

  const openBooking = (next: BookingPreset = {}) => {
    setPreset(next);
    setBookingOpen(true);
  };

  return (
    <div className="selection:bg-brass-accent selection:text-on-primary">
      <Header onMenuClick={() => setDrawerOpen(true)} onBookClick={() => openBooking()} />
      <NavigationDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <main>
        <Hero onBookClick={() => openBooking()} />
        <Services onSelectService={(serviceId) => openBooking({ serviceId })} />
        <TeamSquad onSelectBarber={(barberId) => openBooking({ barberId })} />
        <Membership />
        <Testimonials />
      </main>

      <Footer />

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        presetServiceId={preset.serviceId}
        presetBarberId={preset.barberId}
      />
    </div>
  );
}
