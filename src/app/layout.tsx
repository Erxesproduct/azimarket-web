import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AZI MARKET | Since 1999 — Японы жинхэнэ бүтээгдэхүүнүүд",
  description:
    "1999 оноос хойш Японы жинхэнэ амттан, гоймон, амтлагч, матча, ундаа болон өдөр тутмын бүтээгдэхүүнүүдийг Монголын хэрэглэгчдэд хүргэж байна.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
