import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import Navbar from "@/components/Navbar";
import MusicPlayer from "@/components/MusicPlayer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Gaana Hub - Digital Music Distribution",
  description: "Upload, manage, and distribute your music worldwide",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-950 text-white min-h-screen`}>
        <SessionProvider>
          <Navbar />
          <main className="pb-20">{children}</main>
          <MusicPlayer />
        </SessionProvider>
      </body>
    </html>
  );
}
