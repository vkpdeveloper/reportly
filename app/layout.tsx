import type { Metadata } from "next";
import "../public/theme.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reportly",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="antialiased">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
