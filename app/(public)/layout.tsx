import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import FloatingContacts from "@/components/site/FloatingContacts";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <FloatingContacts />
    </>
  );
}
