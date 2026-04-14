import { AdminBoard } from "@/components/admin-board";
import { SiteHeader } from "@/components/site-header";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const orders = await prisma.order.findMany({
    include: {
      owner: {
        select: {
          name: true,
          email: true
        }
      },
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

  return (
    <main className="pb-20">
      <SiteHeader />
      <section className="section-shell mt-8">
        <div className="mb-8 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
            Interface de gestion
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Un panel simple pour piloter les statuts et livrer les PDF
          </h1>
          <p className="mt-4 text-base leading-7 text-black/70">
          Le panel admin reprend les besoins critiques du brief: avancer la
          progression client et deposer les documents finaux sans complexite.
          </p>
        </div>
        <AdminBoard orders={orders} />
      </section>
    </main>
  );
}
