import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Furward — AI Predictive Fundraising & Virtual Co-Foster OS for PetFinder.my",
  description:
    "Zero-GPU edge machine learning fundraising system that predicts >100-day shelter long-stay risk, optimizes listing conversion, and turns condo animal lovers into virtual co-fosters.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${fraunces.variable}`}>
      <body className="min-h-screen antialiased selection:bg-[#0E4D3B] selection:text-white">
        {children}
      </body>
    </html>
  );
}
