"use client";

import { useMemo, useState, useTransition } from "react";
import { DocumentType, OrderStatus } from "@prisma/client";
import { ArrowUpRight, Files, SlidersHorizontal, Upload } from "lucide-react";
import { ProgressBar } from "@/components/progress-bar";
import { documentTypeLabels, orderFlowStatuses, statusLabels } from "@/lib/constants";

type AdminOrder = {
  id: string;
  companyName: string | null;
  city: string | null;
  status: OrderStatus;
  owner: {
    name: string;
    email: string;
  };
  documents: {
    id: string;
    type: DocumentType;
    originalName: string;
    isFinalDeliverable: boolean;
  }[];
};

const finalUploadOptions = [
  { label: "RC final.pdf", type: DocumentType.FINAL_RC },
  { label: "Statuts signes.pdf", type: DocumentType.FINAL_STATUTES },
  { label: "Livraison site.zip", type: DocumentType.FINAL_WEBSITE_PACKAGE }
];

export function AdminBoard({ orders }: { orders: AdminOrder[] }) {
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.id ?? "");
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const selectedOrder = orders.find((item) => item.id === selectedOrderId) ?? orders[0];
  const currentStatus = selectedOrder?.status ?? OrderStatus.DRAFT;
  const progress = useMemo(() => {
    const index = Math.max(orderFlowStatuses.indexOf(currentStatus), 0);
    return currentStatus === OrderStatus.DRAFT ? 10 : ((index + 1) / orderFlowStatuses.length) * 100;
  }, [currentStatus]);

  if (!selectedOrder) {
    return (
      <div className="card-surface p-8">
        <h2 className="font-display text-3xl font-bold">Aucune commande disponible</h2>
      </div>
    );
  }

  function updateStatus(status: OrderStatus) {
    setMessage("");
    startTransition(async () => {
      const response = await fetch(`/api/admin/orders/${selectedOrder.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Impossible de mettre a jour le statut.");
        return;
      }

      selectedOrder.status = data.order.status;
      setMessage("Statut mis a jour.");
    });
  }

  function uploadFinalDocument(type: DocumentType, file: File | null) {
    if (!file) return;
    setMessage("");

    startTransition(async () => {
      const formData = new FormData();
      formData.append("orderId", selectedOrder.id);
      formData.append("type", type);
      formData.append("file", file);
      formData.append("isFinalDeliverable", "true");

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      if (!response.ok) {
        setMessage(data.error || "Upload impossible.");
        return;
      }

      selectedOrder.documents.push(data.asset);
      setMessage("Document final uploadé et chiffre.");
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.38fr_0.62fr]">
      <aside className="card-surface p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <SlidersHorizontal className="h-10 w-10 rounded-2xl bg-teal/10 p-2.5 text-teal" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
              Panel admin
            </p>
            <h2 className="font-display text-2xl font-bold">Commandes et clients</h2>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {orders.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedOrderId(item.id)}
              className="w-full rounded-3xl border border-black/10 bg-white p-4 text-left"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{item.companyName || "Dossier sans nom"}</p>
                  <p className="text-sm text-black/60">
                    {item.owner.name} | {item.city || "Ville non renseignee"}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-black/40" />
              </div>
            </button>
          ))}
        </div>
      </aside>

      <section className="card-surface p-6 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
              Gestionnaire de statuts
            </p>
            <h3 className="mt-2 font-display text-3xl font-bold">
              {selectedOrder.companyName || "Dossier sans nom"}
            </h3>
            <p className="mt-2 text-sm text-black/60">
              {selectedOrder.owner.name} | {selectedOrder.owner.email}
            </p>
          </div>
          <div className="rounded-2xl bg-[#fff9ef] px-4 py-3 text-sm font-medium">
            Statut en cours: {statusLabels[currentStatus]}
          </div>
        </div>

        <div className="mt-6">
          <ProgressBar value={progress} />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {orderFlowStatuses.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => updateStatus(status)}
              disabled={isPending}
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                currentStatus === status
                  ? "border-ink bg-ink text-white"
                  : "border-black/10 bg-white"
              }`}
            >
              {statusLabels[status]}
            </button>
          ))}
        </div>

        {message ? (
          <div className="mt-5 rounded-2xl bg-[#fff9ef] px-4 py-3 text-sm text-ink">
            {message}
          </div>
        ) : null}

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="rounded-[28px] border border-black/10 bg-white p-5">
            <div className="flex items-center gap-3">
              <Files className="h-9 w-9 rounded-2xl bg-coral/10 p-2 text-coral" />
              <h4 className="font-display text-xl font-bold">Pieces recues</h4>
            </div>
            <div className="mt-5 space-y-3">
              {selectedOrder.documents.length ? (
                selectedOrder.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-2xl bg-black/5 px-4 py-3 text-sm font-medium"
                  >
                    {documentTypeLabels[doc.type]} - {doc.originalName}
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-black/5 px-4 py-3 text-sm text-black/60">
                  Aucun document charge pour ce dossier.
                </div>
              )}
            </div>
          </div>
          <div className="rounded-[28px] border border-black/10 bg-white p-5">
            <div className="flex items-center gap-3">
              <Upload className="h-9 w-9 rounded-2xl bg-gold/10 p-2 text-gold" />
              <h4 className="font-display text-xl font-bold">Upload documents finaux</h4>
            </div>
            <div className="mt-5 space-y-4">
              {finalUploadOptions.map((doc) => (
                <label
                  key={doc.type}
                  className="flex items-center justify-between rounded-2xl border border-dashed border-black/10 px-4 py-3"
                >
                  <span className="text-sm font-medium">{doc.label}</span>
                  <input
                    type="file"
                    onChange={(event) =>
                      uploadFinalDocument(doc.type, event.target.files?.[0] ?? null)
                    }
                    className="max-w-[180px] text-xs"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
