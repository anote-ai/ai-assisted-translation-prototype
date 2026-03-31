import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anote AI Translation | IDEC 2026",
  description:
    "Secure, real-time AI-assisted multilingual translation platform for the International Drug Enforcement Conference",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0a1628] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
