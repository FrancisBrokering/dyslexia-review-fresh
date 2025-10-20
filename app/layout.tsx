import type { Metadata, Viewport } from "next";
import { Lexend_Deca } from "next/font/google";
import "./globals.css";

const lexendDeca = Lexend_Deca({
  variable: "--font-lexend-deca",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dyslexia Resources",
  description: "Tools and inspiration for dyslexia support",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${lexendDeca.variable} antialiased font-sans`}>
        {/* MOBILE-ONLY VIEW WRAPPER - Remove this div to enable responsive desktop view */}
        <div className="mobile-only-wrapper">
          {children}
        </div>
        {/* END MOBILE-ONLY VIEW WRAPPER */}
      </body>
    </html>
  );
}
