import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./brief.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header home={false} lang="fr" />
      {children}
      <Footer lang="fr" />
    </>
  );
}
