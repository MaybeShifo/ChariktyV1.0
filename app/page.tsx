import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  FileText,
  Globe,
  Lock,
  MessageCircleMore,
  ReceiptText,
  ShieldCheck
} from "lucide-react";
import { SectionTitle } from "@/components/section-title";
import { SiteHeader } from "@/components/site-header";
import { cn } from "@/components/utils";

const packs = [
  {
    name: "Pack Lancement",
    subtitle: "Pour cadrer vite le juridique et le digital.",
    price: "Sur devis",
    items: ["Creation de societe", "Tunnel de collecte documentaire", "Site vitrine"]
  },
  {
    name: "Pack Croissance",
    subtitle: "Pour une presence digitale plus complete.",
    price: "Sur devis",
    items: ["Constitution + suivi", "Identite web", "Site vitrine avance"]
  },
  {
    name: "Pack Commerce",
    subtitle: "Pour vendre en ligne des le demarrage.",
    price: "Sur devis",
    items: ["Structure juridique", "Configuration catalogue", "Site e-commerce"]
  }
];

const faq = [
  {
    q: "Que voit le client apres sa commande ?",
    a: "Un dashboard simple avec une barre de progression par etapes reelles, sans estimation de delai."
  },
  {
    q: "Peut-on reprendre un dossier non termine ?",
    a: "Oui, les informations du tunnel sont sauvegardees en brouillon pour reprendre plus tard."
  },
  {
    q: "Comment les documents sensibles sont-ils traites ?",
    a: "Le parcours prevoit un stockage securise et une architecture compatible avec le chiffrement des pieces d'identite."
  }
];

export default function HomePage() {
  return (
    <main className="pb-20">
      <SiteHeader />
      <section className="section-shell pt-6 sm:pt-8">
        <div className="card-surface overflow-hidden">
          <div className="grid gap-10 px-6 py-8 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-12 lg:py-14">
            <div className="space-y-8">
              <div className="flex flex-wrap gap-3">
                <span className="pill">
                  <ShieldCheck className="h-4 w-4 text-gold" />
                  Legal-tech pour le marche marocain
                </span>
                <span className="pill">
                  <Lock className="h-4 w-4 text-teal" />
                  Parcours securise et mobile-first
                </span>
              </div>
              <div className="space-y-4">
                <p className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                  Creez votre societe et votre presence digitale depuis un seul parcours.
                </p>
                <p className="max-w-2xl text-base leading-7 text-black/70 sm:text-lg">
                  Charikty centralise vos besoins juridiques et web dans une
                  experience claire, rassurante et sans promesse de delai.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/commande"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
                >
                  Demarrer mon projet
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#packs"
                  className="inline-flex items-center justify-center rounded-full border border-black/10 bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:border-black/20"
                >
                  Voir les packs
                </Link>
              </div>
            </div>
            <div className="grid gap-4 rounded-[28px] bg-ink p-5 text-white sm:p-6">
              <div className="rounded-[24px] bg-white/10 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-white/60">
                  Parcours client
                </p>
                <div className="mt-4 space-y-3">
                  {[
                    "Identite du projet",
                    "Structure juridique",
                    "Besoins web",
                    "Documents",
                    "Paiement"
                  ].map((item, index) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold text-sm font-bold text-ink">
                        {index + 1}
                      </span>
                      <span className="font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    icon: FileText,
                    title: "Dossier structure",
                    text: "Collecte juridique propre et centralisee."
                  },
                  {
                    icon: Globe,
                    title: "Presence digitale",
                    text: "Site vitrine ou e-commerce selon vos besoins."
                  },
                  {
                    icon: MessageCircleMore,
                    title: "WhatsApp + email",
                    text: "Architecture prevue pour les relances et notifications."
                  },
                  {
                    icon: ReceiptText,
                    title: "Paiement flexible",
                    text: "Preuve de virement ou integration CMI."
                  }
                ].map(({ icon: Icon, title, text }) => (
                  <div key={title} className="rounded-[24px] bg-white/10 p-5">
                    <Icon className="h-5 w-5 text-gold" />
                    <p className="mt-4 font-semibold">{title}</p>
                    <p className="mt-2 text-sm leading-6 text-white/70">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell mt-16">
        <div className="card-surface mb-8 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Comptes de demo
          </p>
          <p className="mt-3 text-sm leading-7 text-black/70">
            Admin: <span className="font-semibold">admin@charikty.ma</span> /
            <span className="font-semibold"> admin1234</span>. Client:{" "}
            <span className="font-semibold">client@charikty.ma</span> /
            <span className="font-semibold"> client1234</span>.
          </p>
        </div>
        <SectionTitle
          eyebrow="Services"
          title="Une plateforme one-stop shop, pensee pour la confiance"
          description="Chaque brique du service a ete pensee pour simplifier le parcours, fluidifier la collecte des informations et faciliter le suivi dossier."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {[
            {
              icon: BriefcaseBusiness,
              title: "Creation juridique",
              text: "Collecte structuree des donnees de constitution, pieces administratives et preuves de paiement."
            },
            {
              icon: Globe,
              title: "Creation web",
              text: "Capture des besoins site vitrine ou e-commerce dans le meme tunnel, sans rupture de parcours."
            },
            {
              icon: BadgeCheck,
              title: "Suivi centralise",
              text: "Dashboard client et panel admin relies a la meme progression de dossier."
            }
          ].map(({ icon: Icon, title, text }) => (
            <article key={title} className="card-surface p-6">
              <Icon className="h-10 w-10 rounded-2xl bg-coral/10 p-2.5 text-coral" />
              <h3 className="mt-5 font-display text-2xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-black/70">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="packs" className="section-shell mt-16">
        <SectionTitle
          eyebrow="Packs"
          title="Une grille claire pour orienter la conversion"
          description="Le site met en avant des packs lisibles. Le tarif final peut rester flexible tout en gardant une presentation haut de gamme."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {packs.map((pack, index) => (
            <article
              key={pack.name}
              className={cn(
                "card-surface p-6",
                index === 1 && "border-gold/40 bg-[#fff9ef]"
              )}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-display text-2xl font-semibold">{pack.name}</h3>
                {index === 1 ? (
                  <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white">
                    Recommande
                  </span>
                ) : null}
              </div>
              <p className="mt-3 text-sm leading-6 text-black/70">{pack.subtitle}</p>
              <p className="mt-6 text-3xl font-bold">{pack.price}</p>
              <div className="mt-6 space-y-3">
                {pack.items.map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm">
                    <span className="h-2.5 w-2.5 rounded-full bg-teal" />
                    {item}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell mt-16">
        <SectionTitle
          eyebrow="FAQ"
          title="Une communication volontairement sobre"
          description="Le ton du produit valorise le resultat et l'avancement reel, sans jamais afficher de promesse calendaire."
        />
        <div className="mt-8 grid gap-4">
          {faq.map((item, index) => (
            <article key={item.q} className="card-surface p-6">
              <div className="flex items-start gap-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-sm font-semibold text-white">
                  0{index + 1}
                </span>
                <div>
                  <h3 className="font-semibold">{item.q}</h3>
                  <p className="mt-2 text-sm leading-7 text-black/70">{item.a}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
