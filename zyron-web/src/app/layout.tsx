import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { WorkspaceShell } from "@/components/WorkspaceShell";
import { CommandPalette } from "@/components/CommandPalette";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });
const ibmPlex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "ZYRON Community — Builders, Designers & Gamers",
  description:
    "Indian student-led tech, hackathon, and gaming community. Join 4 squads, compete in ZYRON Forge, and hang out with Ms. Arc on Discord.",
  icons: {
    icon: "/brand/light/zyron.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${bricolage.variable} ${ibmPlex.variable}`}>
      <body suppressHydrationWarning className="antialiased">
        <ThemeProvider>
          <ScrollProgressBar />
          <WorkspaceShell>{children}</WorkspaceShell>
          <CommandPalette />
        </ThemeProvider>
      </body>
    </html>
  );
}
