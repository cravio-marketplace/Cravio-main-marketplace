import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import "./globals.css";
import "./cravio-loader.css";
import { CartProvider } from "@/components/cart-provider";
import { FavoritesProvider } from "@/components/favorites-provider";
import CustomerOnboarding from "@/components/customer-onboarding";
import ServiceWorkerRegistration from "@/components/service-worker-registration";

const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Cravio | Campus food, sorted.", template: "%s | Cravio" },
  description: "Discover campus meals, order ahead, and spend less time in queues with Cravio.",
  manifest: "/manifest.webmanifest",
  applicationName: "Cravio",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Cravio" },
  icons: {
    icon: [{ url: "/brand/favicon.ico" }, { url: "/pwa-icon.svg", type: "image/svg+xml", sizes: "any" }],
    apple: "/brand/favicon-256.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#FF6B00",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${spaceGrotesk.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning><CartProvider><FavoritesProvider>{children}<Suspense fallback={null}><CustomerOnboarding /></Suspense><ServiceWorkerRegistration /></FavoritesProvider></CartProvider></body>
    </html>
  );
}