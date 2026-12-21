import type { Metadata } from "next";
import { Onest, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { AuthProvider } from "@/shared/context/AuthContext";

const onest = Onest({
  subsets: ["latin"],
  variable: "--font-onest",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Student Hub — Academic Resource Library",
  description:
    "Discover, preview, and share verified lecture notes, previous-year exam papers, lab manuals, and study materials organized by university programme.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("dark h-full antialiased", onest.variable, jetbrainsMono.variable)}
    >
      <body className="flex min-h-full flex-col bg-[#080A12] text-slate-100 font-sans selection:bg-indigo-500/25 selection:text-indigo-200 antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
