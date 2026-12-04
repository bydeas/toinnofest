import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SwRegister } from "@/components/SwRegister";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic", "cyrillic-ext"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: "QYRAQ AI — Күмәнді байқайды. Сені қорғайды.",
  description:
    "QYRAQ AI — қазақ және орыс тіліндегі алаяқтық SMS, WhatsApp және Telegram хабарламаларын анықтайтын AI көмекші.",
  applicationName: "QYRAQ AI",
  openGraph: {
    title: "QYRAQ AI — Алаяқтықты сенен бұрын байқа",
    description: "Күмәнді байқайды. Сені қорғайды. AI anti-fraud assistant for Kazakhstan.",
    type: "website",
  },
  appleWebApp: { capable: true, title: "QYRAQ AI", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0b1530",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="kk" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <LangProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </LangProvider>
        <SwRegister />
      </body>
    </html>
  );
}
