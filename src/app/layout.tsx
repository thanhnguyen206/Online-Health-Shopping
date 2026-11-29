import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { HealthChatbot } from "@/components/HealthChatbot";

export const metadata: Metadata = {
  title: "VitaCare Health | Online Health & Wellness Shopping",
  description:
    "Mua sắm vitamin, thực phẩm bảo vệ sức khỏe và thiết bị y tế chính hãng chuẩn GMP. Authentic vitamins, supplements, and medical devices.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <Providers>
          <Navbar />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
          <HealthChatbot />
        </Providers>
      </body>
    </html>
  );
}
