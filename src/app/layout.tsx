import type { Metadata } from "next";
import {
  DM_Serif_Display,
  Manrope,
  Noto_Sans,
  Noto_Sans_JP,
  Playfair_Display,
} from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store-context";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { ToastNotice } from "@/components/ToastNotice";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const notoSans = Noto_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto",
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jp",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-serif-en",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  variable: "--font-serif-mn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AZI MARKET | Since 1999 — Японоос ирсэн жижигхэн гайхамшгууд",
  description:
    "1999 оноос хойш Японы жинхэнэ амттан, гоймон, амтлагч, матча, цай кофе болон өдөр тутмын хэрэгцээт бүтээгдэхүүнүүдийг Монголын хэрэглэгчдэд хүргэж байна.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="mn"
      className={`${manrope.variable} ${notoSans.variable} ${notoSansJp.variable} ${dmSerif.variable} ${playfair.variable}`}
    >
      <body>
        <StoreProvider>
          <div className="az-shell">
            <Header />
            <main className="az-main">{children}</main>
            <Footer />
            <CartDrawer />
            <SearchOverlay />
            <ToastNotice />
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}
