import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "dev.78 — Technology Development Studio",
  description:
    "dev.78 engineers full-stack web platforms, AI workflows, cloud infrastructure, and interactive product experiences.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Mona+Sans:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:wght@500;600;700&family=Redacted+Script&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-[#e0fd72] selection:text-[#252525]">
        {children}
      </body>
    </html>
  );
}
