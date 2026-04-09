import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Drink Royale — Jeux d'alcool entre amis",
    template: "%s | Drink Royale",
  },
  description:
    "Collection de jeux d'alcool style casino : Purple, King's Cup, Dice Drink, Roulette Russe. Gratuit, sans inscription, sur mobile.",
  keywords: [
    "jeu d'alcool",
    "drinking game",
    "king's cup",
    "purple",
    "dice drink",
    "roulette russe",
    "jeu soirée",
    "jeu entre amis",
    "apéro",
  ],
  authors: [{ name: "Drink Royale" }],
  openGraph: {
    title: "Drink Royale — Jeux d'alcool entre amis",
    description:
      "Purple, King's Cup, Dice Drink, Roulette Russe — tout est gratuit, sur mobile, sans inscription.",
    siteName: "Drink Royale",
    locale: "fr_FR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Drink Royale — Jeux d'alcool entre amis",
    description:
      "Purple, King's Cup, Dice Drink, Roulette Russe — gratuit, mobile, sans inscription.",
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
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
