import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roulette Russe - Le Jeu",
  description: "Mini-jeu multijoueur Roulette Russe style casino",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col casino-bg">{children}</body>
    </html>
  );
}
