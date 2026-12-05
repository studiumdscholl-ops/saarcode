import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getCourses } from "@/lib/content";
import { NavLinks } from "@/components/nav-links";

export const metadata: Metadata = {
  title: { default: "WebWerkstatt", template: "%s · WebWerkstatt" },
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
              <span className="brand-mark" aria-hidden="true">
                &lt;/&gt;
              </span>
              <span className="brand-name">
                Web<span>Werkstatt</span>
              </span>
            </Link>
            <NavLinks items={navItems} />
          </div>
        </header>
        <main className="page">{children}</main>
        <footer className="footer">
          <div className="footer-inner">
            WebWerkstatt · Wirtschaftsinformatik-Projekt an der htw saar · Inhalte im Review
          </div>
        </footer>
      </body>
    </html>
  );
}
