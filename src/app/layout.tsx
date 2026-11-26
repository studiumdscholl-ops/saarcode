import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "WebWerkstatt", template: "%s · WebWerkstatt" },
  description:
    "Lern-Web-App: Websites und Web-Apps selbst programmieren und mit KI-Tools bauen. WINF-Projekt an der htw saar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de">
      <body>
        <header className="navbar">
          <div className="navbar-inner">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                &lt;/&gt;
              </span>
              <span className="brand-name">WebWerkstatt</span>
            </Link>
            <nav className="navbar-links" aria-label="Hauptnavigation">
              <Link href="/">Meine Kurse</Link>
            </nav>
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
