import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Pluto",
  description: "AI Priority & Action Intelligence",
  authors: [{ name: "Phani Marupaka", url: "https://linkedin.com/in/phani-marupaka" }],
  creator: "Phani Marupaka",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex min-h-screen flex-col`}
      >
        <div className="flex-1">{children}</div>
        <footer className="py-4 text-center text-xs text-muted-foreground">
          Created & developed by{" "}
          <a
            href="https://linkedin.com/in/phani-marupaka"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            Phani Marupaka
          </a>
          {" · "}
          © {new Date().getFullYear()} Phani Marupaka
        </footer>
      </body>
    </html>
  );
}
