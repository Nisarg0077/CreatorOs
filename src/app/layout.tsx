import type { Metadata } from "next";
import { 
  Inter, 
  Outfit, 
  Plus_Jakarta_Sans, 
  Space_Grotesk, 
  Sora, 
  JetBrains_Mono, 
  Playfair_Display 
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const space = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "CreatorOS - YouTube Channel Operating System",
  description: "Manage the entire content lifecycle from idea to published video.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.variable} ${outfit.variable} ${jakarta.variable} ${space.variable} ${sora.variable} ${mono.variable} ${serif.variable} antialiased text-foreground bg-[var(--bg-canvas,#020204)] transition-colors duration-300`}>
        {children}
      </body>
    </html>
  );
}
