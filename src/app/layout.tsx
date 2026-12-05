import type { Metadata } from "next";
import { Geist, Kantumruy_Pro } from "next/font/google";
import { LanguageRoot } from "@/components/language";
import { Toaster } from "@/components/ui/sonner";
import { BRAND } from "@/lib/constants";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const kantumruy = Kantumruy_Pro({ variable: "--font-khmer", subsets: ["khmer", "latin"] });

export const metadata: Metadata = {
  title: { default: `${BRAND} — Service marketplace prototype`, template: `%s · ${BRAND}` },
  description: "Interactive prototype of the THAE service marketplace using fictional data.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${kantumruy.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <LanguageRoot>
          {children}
          <Toaster position="top-center" />
        </LanguageRoot>
      </body>
    </html>
  );
}
