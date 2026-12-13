import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import Header from "@/components/Header"; // Headerコンポーネント
import Footer from "@/components/Footer"; // Footerコンポーネント
import { getAuthUser } from "@/lib/auth";
import { CartProvider } from '@/hooks/useCart';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SAMURAI Store",
  description: "最新のトレンドとテクノロジーを取り入れたアイテムをお届けします。",
};

async function HeaderWithUser() {
  const user = await getAuthUser();
  return <Header user={user} />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
      <CartProvider>
        <Suspense fallback={<header className="h-28 bg-white shadow-md" aria-hidden="true" />}>
          <HeaderWithUser />
        </Suspense>
        <Suspense fallback={<main className="container mx-auto px-4 py-8" aria-busy="true">読み込み中...</main>}>
          {children}
        </Suspense>
        <Footer />
      </CartProvider>
      </body>
    </html>
  );
}