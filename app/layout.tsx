import type { Metadata } from "next";
import { DM_Sans, IBM_Plex_Mono, Syne } from "next/font/google";
import "./globals.css";
import { COMPANY } from "@/lib/constants";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AppToaster } from "@/components/providers/toaster";
import { MockDbProvider } from "@/components/providers/mock-db-provider";
import { hydrateMockDbFromMongo } from "@/lib/mock-db/persist";

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const syne = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: COMPANY.legalName,
    template: `%s · ${COMPANY.legalName}`,
  },
  description: `${COMPANY.tagline} — trusted supply from ${COMPANY.address}.`,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await hydrateMockDbFromMongo();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${dmSans.variable} ${syne.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans text-foreground">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <MockDbProvider>
            {children}
            <AppToaster />
          </MockDbProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
