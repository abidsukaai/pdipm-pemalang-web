import { Navbar } from "@/shared/components/layout/Navbar";
import { Footer } from "@/shared/components/layout/Footer";
import { PageRenderLoader } from "@/shared/components/ui/PageRenderLoader";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageRenderLoader>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </PageRenderLoader>
  );
}