import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "adtechgt | Tienda de Tecnología en Guatemala",
    template: "%s | adtechgt",
  },
  description:
    "Laptops, monitores, componentes y periféricos seleccionados con envío a toda Guatemala. Compra rápida sin registro y soporte directo por WhatsApp.",
  keywords: [
    "tienda de tecnologia guatemala",
    "laptops guatemala",
    "monitores gaming guatemala",
    "componentes pc guatemala",
    "perifericos guatemala",
    "adtechgt",
  ],
  openGraph: {
    type: "website",
    locale: "es_GT",
    url: siteUrl,
    siteName: "adtechgt",
    title: "adtechgt | Tienda de Tecnología en Guatemala",
    description:
      "Hardware seleccionado con envío a toda Guatemala. Haz tu pedido en minutos, sube tu boleta y recibe en casa.",
  },
  twitter: {
    card: "summary_large_image",
    title: "adtechgt | Tienda de Tecnología en Guatemala",
    description:
      "Laptops, monitores, componentes y periféricos con envío a toda Guatemala.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} flex min-h-screen flex-col bg-white font-sans text-zinc-950 antialiased`}
      >
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}