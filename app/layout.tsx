import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TypoGen — Typography Video Studio",
  description:
    "Create stunning typography videos with custom fonts, animations, and effects. Export as MP4 or GIF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;900&family=Oswald:wght@300;400;600;700&family=Roboto:wght@300;400;700;900&family=Playfair+Display:wght@400;700;900&family=Merriweather:wght@300;400;700&family=Bebas+Neue&family=Rajdhani:wght@300;400;600;700&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "oklch(0.20 0 0)",
              color: "oklch(0.97 0 0)",
              border: "1px solid oklch(1 0 0 / 10%)",
              fontSize: "13px",
              fontFamily: "var(--font-geist-sans)",
            },
            success: {
              iconTheme: {
                primary: "#22c55e",
                secondary: "oklch(0.20 0 0)",
              },
            },
            error: {
              iconTheme: {
                primary: "#ef4444",
                secondary: "oklch(0.20 0 0)",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
