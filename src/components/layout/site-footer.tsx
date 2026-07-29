import Link from "next/link";
import { siteConfig } from "@/config/site";

const FOOTER_NAV = [
  { label: "Menu", href: "/menu" },
  { label: "Reservations", href: "/reservations" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "Facebook", href: "https://facebook.com" },
];

export function SiteFooter() {
  return (
    <footer className="border-border bg-background border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-2">
          <span className="font-display text-foreground text-lg font-semibold">
            {siteConfig.name}
          </span>
          <p className="text-muted-foreground max-w-xs font-sans text-sm">
            {siteConfig.description}
          </p>
        </div>

        <nav className="flex flex-col gap-2">
          {FOOTER_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-foreground font-sans text-sm transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex gap-4">
          {SOCIAL_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground hover:text-foreground font-mono text-xs tracking-wide uppercase transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      <div className="border-border text-muted-foreground border-t px-4 py-4 text-center font-mono text-xs">
        © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
      </div>
    </footer>
  );
}
