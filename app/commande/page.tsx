import { OrderWizard } from "@/components/order-wizard";
import { SiteHeader } from "@/components/site-header";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function CommandePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role === "ADMIN") {
    redirect("/admin");
  }

  const initialOrder = await prisma.order.findFirst({
    where: {
      ownerId: session.id
    },
    include: {
      documents: {
        select: {
          id: true,
          type: true,
          originalName: true
        },
        orderBy: {
          createdAt: "desc"
        }
      }
    },
    orderBy: {
      updatedAt: "desc"
    }
  });

  const normalizedInitialOrder = initialOrder
    ? {
        ...initialOrder,
        websiteNeeds: Array.isArray(initialOrder.websiteNeeds)
          ? initialOrder.websiteNeeds.map(String)
          : []
      }
    : null;

  return (
    <main className="pb-20">
      <SiteHeader />
      <section className="section-shell mt-8">
        <div className="mb-8 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Demarrage projet
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Un tunnel de commande unique pour le juridique et le web
          </h1>
          <p className="mt-4 text-base leading-7 text-black/70">
          Cette page traduit le PRD en un parcours compact, mobile-first et
          sauvegardable. Aucun bloc n'affiche de delai, uniquement des etapes
          concretes.
          </p>
        </div>
        <OrderWizard initialOrder={normalizedInitialOrder} />
      </section>
    </main>
  );
}
