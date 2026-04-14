import Link from "next/link";
import { DocumentType, OrderStatus } from "@prisma/client";
import { Download, FolderOpenDot } from "lucide-react";
import { ProgressBar } from "@/components/progress-bar";
import { cn } from "@/components/utils";
import { documentTypeLabels, orderFlowStatuses, statusLabels, websiteTypeLabels } from "@/lib/constants";

type DashboardOrder = {
  id: string;
  companyName: string | null;
  city: string | null;
  status: OrderStatus;
  legalForm: string | null;
  websiteType: "SHOWCASE" | "ECOMMERCE" | null;
  documents: {
    id: string;
    type: DocumentType;
    originalName: string;
    isFinalDeliverable: boolean;
  }[];
};

export function ClientDashboard({ orders }: { orders: DashboardOrder[] }) {
  if (!orders.length) {
    return (
      <div className="card-surface p-8">
        <h2 className="font-display text-3xl font-bold">Aucun dossier pour le moment</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/70">
          Creez votre premier dossier depuis le tunnel de commande pour commencer
          la collecte juridique et web.
        </p>
        <Link
          href="/commande"
          className="mt-6 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white"
        >
          Demarrer un dossier
        </Link>
      </div>
    );
  }

  const order = orders[0];
  const flowIndex = Math.max(orderFlowStatuses.indexOf(order.status), 0);
  const progress = order.status === "DRAFT" ? 10 : ((flowIndex + 1) / orderFlowStatuses.length) * 100;
  const deliverables = order.documents.filter((document) => document.isFinalDeliverable);

  return (
    <div className="grid gap-6 lg:grid-cols-[0.62fr_0.38fr]">
      <section className="card-surface p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
              Dossier client
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold">
              {order.companyName || "Dossier en preparation"}
            </h2>
            <p className="mt-2 text-sm text-black/60">
              {order.city || "Ville a confirmer"} | {order.legalForm || "Structure en cours"} |{" "}
              {order.websiteType ? websiteTypeLabels[order.websiteType] : "Site a definir"}
            </p>
          </div>
          <div className="rounded-2xl bg-[#fff9ef] px-4 py-3 text-sm font-medium text-ink">
            Statut actuel: {statusLabels[order.status]}
          </div>
        </div>
        <div className="mt-6">
          <ProgressBar value={progress} />
        </div>
        <div className="mt-8 space-y-4">
          {orderFlowStatuses.map((status, index) => {
            const active = index <= flowIndex && order.status !== "DRAFT";
            return (
              <div
                key={status}
                className={cn(
                  "rounded-3xl border px-5 py-4 transition",
                  active ? "border-teal/20 bg-teal/5" : "border-black/10 bg-white"
                )}
              >
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold",
                      active ? "bg-teal text-white" : "bg-black/5 text-black/60"
                    )}
                  >
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{statusLabels[status]}</p>
                    <p className="text-sm text-black/60">
                      {active ? "Etat confirme" : "A venir"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <aside className="card-surface p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <FolderOpenDot className="h-10 w-10 rounded-2xl bg-coral/10 p-2.5 text-coral" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
              Telechargements
            </p>
            <h3 className="font-display text-2xl font-bold">Documents finaux</h3>
          </div>
        </div>
        <div className="mt-6 space-y-4">
          {deliverables.length ? (
            deliverables.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl border border-black/10 bg-white p-4"
              >
                <p className="font-semibold">{item.originalName}</p>
                <p className="mt-2 text-sm text-black/60">
                  {documentTypeLabels[item.type]}
                </p>
                <Link
                  href={`/api/files/${item.id}`}
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
                >
                  <Download className="h-4 w-4" />
                  Telecharger
                </Link>
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-dashed border-black/10 bg-white p-5 text-sm text-black/60">
              Aucun document final n'a encore ete depose par l'admin.
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
