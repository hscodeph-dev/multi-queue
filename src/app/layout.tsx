import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Multi-Queue | Queue management for every business", template: "%s | Multi-Queue" },
  description: "One platform where each business runs its own queue: QR check-in, live counters and a customer portal.",
};

// Light mode is the default. Dark mode is used only if the visitor chose it (set before paint to avoid a flash).
const themeScript = `try{if(localStorage.getItem("mq-theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
