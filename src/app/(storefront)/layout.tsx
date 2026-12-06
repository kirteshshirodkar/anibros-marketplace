import Navbar from "@/components/layout/Navbar";
import AIChatbot from "@/components/ai/AIChatbot";

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />

      <main>{children}</main>

      <AIChatbot />
    </>
  );
}
