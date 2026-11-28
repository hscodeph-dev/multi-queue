import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Multi-Queue | Queue management for every business", template: "%s | Multi-Queue" },
  description: "One platform where each business runs its own queue: QR check-in, live counters and a customer portal.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
