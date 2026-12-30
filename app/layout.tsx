import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Newsreader, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { RoleProvider } from "@/lib/role-context";
import { AuthProvider } from "@/lib/auth-context";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Selyo.PH — Electronic Notarization & Legal Consultation (Philippines)",
  description:
    "Supreme Court A.M. No. 24-10-14-SC compliant Remote & In-Person Electronic Notarization (REN / IEN), Electronic Notarial Book, and Public QR Verification for the Philippines.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-[#0B1220] selection:bg-[#0B1220] selection:text-white">
        <AuthProvider>
          <RoleProvider>
            <Suspense
              fallback={
                <header className="sticky top-0 z-40 h-16 w-full border-b border-stone-200/80 bg-[#FAF9F6]/90" />
              }
            >
              <Navbar />
            </Suspense>
            <main className="flex-1 flex flex-col">{children}</main>
            <Footer />
          </RoleProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
