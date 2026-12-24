import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

// Booking page and its thank-you page: the same header and footer as the rest of the site.
export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header home={false} lang="fr" />
      {children}
      <Footer lang="fr" />
    </>
  );
}
