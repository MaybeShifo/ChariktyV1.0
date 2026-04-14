import Link from "next/link";
import { getSession } from "@/lib/session";
import { SessionActions } from "@/components/session-actions";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/commande", label: "Commande" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/admin", label: "Admin" }
];

export async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="section-shell pt-5">
      <div className="flex items-center justify-between rounded-full border border-black/5 bg-white/80 px-4 py-3 shadow-card backdrop-blur sm:px-6">
        <Link href="/" className="font-display text-xl font-bold tracking-tight">
          Charikty
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-black/70 transition hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <SessionActions session={session} />
      </div>
    </header>
  );
}
