import { ClientDashboard } from "@/components/client-dashboard";
import { SiteHeader } from "@/components/site-header";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role === "ADMIN") {
    redirect("/admin");
  }

  const orders = await prisma.order.findMany({
    where: {
      ownerId: session.id
    },
    include: {
      documents: {
        select: {
          id: true,
          type: true,
          originalName: true,
          isFinalDeliverable: true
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

  const normalizedOrders = orders.map((order) => ({
    ...order,
    websiteNeeds: Array.isArray(order.websiteNeeds)
      ? order.websiteNeeds.map(String)
      : []
  }));

  return (
    <main className="pb-20">
      <SiteHeader />
      <section className="section-shell mt-8">
        <div className="mb-8 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Espace client
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Le client voit uniquement l'avancement reel de son dossier
          </h1>
          <p className="mt-4 text-base leading-7 text-black/70">
          La logique de suivi est basee sur des statuts. Les documents finaux
          sont proposes dans une zone de telechargement dediee.
          </p>
        </div>
        <ClientDashboard orders={normalizedOrders} />
      </section>
    </main>
  );
}
