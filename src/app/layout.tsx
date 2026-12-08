import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getCourses } from "@/lib/content";
import { NavLinks } from "@/components/nav-links";
import { LogoMark } from "@/components/logo";
import { SessionBadge } from "@/components/session-badge";
import { LernstandSync } from "@/components/lernstand-sync-client";

export const metadata: Metadata = {
  title: { default: "Saarcode", template: "%s · Saarcode" },
  description:
    "Lern-Web-App: Websites und Web-Apps selbst programmieren und mit KI-Tools bauen. WINF-Projekt an der htw saar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const navItems = [
    { href: "/", label: "Startseite" },
    ...getCourses().map((c) => ({ href: `/kurse/${c.id}`, label: c.title })),
  ];

  return (
    <html lang="de">
      <body>
        <header className="navbar">
          <div className="navbar-inner">
            <Link href="/" className="brand">
              <LogoMark />
              <span className="brand-name">Saarcode</span>
            </Link>
            <NavLinks items={navItems} />
            <SessionBadge />
          </div>
        </header>
        <main className="page">{children}</main>
        <LernstandSync />
        <footer className="footer">
          <div className="footer-inner">
            Saarcode · Wirtschaftsinformatik-Projekt an der htw saar · Inhalte im Review ·{" "}
            <Link href="/datenschutz">Datenschutz</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
