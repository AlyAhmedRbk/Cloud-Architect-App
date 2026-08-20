import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cloud Architect — Visual Cloud Architecture Designer",
  description: "Design, visualize, and understand cloud architectures across AWS, Azure, and GCP. Interactive drag-and-drop architecture builder with validation, scoring, and cost estimation.",
  keywords: [
    "cloud architecture",
    "AWS",
    "Azure",
    "GCP",
    "cloud design",
    "architecture diagram",
    "cloud visualization",
    "infrastructure as code",
  ],
  authors: [{ name: "Cloud Architect" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "Cloud Architect — Visual Cloud Architecture Designer",
    description: "Design, visualize, and understand cloud architectures across AWS, Azure, and GCP.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
