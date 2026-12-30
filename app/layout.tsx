import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter } from "next/font/google";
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

export const metadata: Metadata = {
  title: "Selyo.PH — Electronic Notarization & Legal Consultation (Philippines)",
  description:
    "Supreme Court A.M. No. 24-10-14-SC compliant Remote & In-Person Electronic Notarization (REN / IEN), Electronic Notarial Book, and Public QR Verification for the Philippines.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <AuthProvider>
          <RoleProvider>
            <Suspense
              fallback={
                <header className="sticky top-0 z-40 h-24 w-full border-b border-slate-200 bg-white" />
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
