"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Check, ChevronLeft, ChevronRight, FileUp, Save } from "lucide-react";
import { DocumentType } from "@prisma/client";
import { ProgressBar } from "@/components/progress-bar";
import { cn } from "@/components/utils";

const STORAGE_KEY = "charikty-order-draft";
const steps = ["Identite", "Structure", "Besoins web", "Documents", "Paiement"];

const featureOptions = [
  "Presentation",
  "Contact",
  "Reservation",
  "Paiement en ligne",
  "Catalogue produits",
  "Blog"
];

type ExistingAsset = {
  id: string;
  type: DocumentType;
  originalName: string;
};

type InitialOrder = {
  id: string;
  companyName: string | null;
  activity: string | null;
  city: string | null;
  legalForm: string | null;
  partnerCount: number | null;
  capital: string | null;
  websiteType: "SHOWCASE" | "ECOMMERCE" | null;
  websiteNeeds: string[];
  logoNeed: string | null;
  paymentMethod: "BANK_TRANSFER" | "CMI" | null;
  documents: ExistingAsset[];
} | null;

type OrderDraft = {
  companyName: string;
  activity: string;
  city: string;
  legalForm: string;
  partnerCount: string;
  capital: string;
  websiteType: string;
  features: string[];
  logoNeed: string;
  paymentMethod: string;
};

const defaultDraft: OrderDraft = {
  companyName: "",
  activity: "",
  city: "",
  legalForm: "SARL",
  partnerCount: "1",
  capital: "",
  websiteType: "Vitrine",
  features: ["Presentation", "Contact"],
  logoNeed: "J'ai deja un logo",
  paymentMethod: "Preuve de virement"
};

export function OrderWizard({
  initialOrder
}: {
  initialOrder: InitialOrder;
}) {
  const [step, setStep] = useState(0);
  const [orderId, setOrderId] = useState(initialOrder?.id ?? "");
  const [draft, setDraft] = useState<OrderDraft>(() =>
    initialOrder
      ? {
          companyName: initialOrder.companyName ?? "",
          activity: initialOrder.activity ?? "",
          city: initialOrder.city ?? "",
          legalForm: initialOrder.legalForm ?? "SARL",
          partnerCount: initialOrder.partnerCount?.toString() ?? "1",
          capital: initialOrder.capital ?? "",
          websiteType:
            initialOrder.websiteType === "ECOMMERCE" ? "E-commerce" : "Vitrine",
          features: initialOrder.websiteNeeds.length
            ? initialOrder.websiteNeeds
            : ["Presentation", "Contact"],
          logoNeed: initialOrder.logoNeed ?? "J'ai deja un logo",
          paymentMethod:
            initialOrder.paymentMethod === "CMI" ? "CMI" : "Preuve de virement"
        }
      : defaultDraft
  );
  const [hydrated, setHydrated] = useState(false);
  const [lastSaved, setLastSaved] = useState(
    initialOrder ? "Brouillon charge depuis la base" : "Pas encore sauvegarde"
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();
  const [files, setFiles] = useState<Partial<Record<DocumentType, File | null>>>({});
  const draftTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && !initialOrder) {
      try {
        setDraft({ ...defaultDraft, ...JSON.parse(raw) });
        setLastSaved("Brouillon local recupere");
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setHydrated(true);
  }, [initialOrder]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));

    if (draftTimeout.current) {
      clearTimeout(draftTimeout.current);
    }

    draftTimeout.current = setTimeout(() => {
      const hasContent = Object.values(draft).some((value) =>
        Array.isArray(value) ? value.length > 0 : value.trim?.() ? true : false
      );

      if (!hasContent) {
        return;
      }

      void saveOrder(true);
    }, 900);

    return () => {
      if (draftTimeout.current) {
        clearTimeout(draftTimeout.current);
      }
    };
  }, [draft, hydrated]);

  const completion = useMemo(() => ((step + 1) / steps.length) * 100, [step]);

  const updateField = <K extends keyof OrderDraft>(key: K, value: OrderDraft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const toggleFeature = (feature: string) => {
    setDraft((current) => {
      const exists = current.features.includes(feature);
      return {
        ...current,
        features: exists
          ? current.features.filter((item) => item !== feature)
          : [...current.features, feature]
      };
    });
  };

  async function saveOrder(isDraft: boolean) {
    setError("");
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...draft,
        partnerCount: Number(draft.partnerCount),
        paymentMethod: draft.paymentMethod,
        isDraft
      })
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Impossible d'enregistrer le dossier.");
      return null;
    }

    setOrderId(data.order.id);
    setLastSaved(
      isDraft
        ? "Brouillon sauvegarde en base"
        : "Commande enregistree"
    );
    if (!isDraft) {
      setSuccess("Votre dossier a ete enregistre.");
      window.localStorage.removeItem(STORAGE_KEY);
    }
    return data.order.id as string;
  }

  async function uploadSelectedFiles(targetOrderId: string) {
    const fileEntries = Object.entries(files).filter((entry): entry is [DocumentType, File] =>
      Boolean(entry[1])
    );

    for (const [type, file] of fileEntries) {
      const formData = new FormData();
      formData.append("orderId", targetOrderId);
      formData.append("type", type);
      formData.append("file", file);
      formData.append("isFinalDeliverable", "false");

      const response = await fetch("/api/uploads", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Upload impossible.");
      }
    }
  }

  function handleFinalize() {
    setError("");
    setSuccess("");

    startTransition(async () => {
      try {
        const targetOrderId = await saveOrder(false);
        if (!targetOrderId) return;
        await uploadSelectedFiles(targetOrderId);
        setSuccess("Commande finalisee et documents envoyes de maniere securisee.");
      } catch (uploadError) {
        setError(
          uploadError instanceof Error
            ? uploadError.message
            : "Erreur pendant l'upload."
        );
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.36fr_0.64fr]">
      <aside className="card-surface h-fit p-5 sm:p-6">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
          Tunnel de commande
        </p>
        <h2 className="mt-3 font-display text-2xl font-bold">
          Un formulaire guide, pense pour mobile
        </h2>
        <p className="mt-3 text-sm leading-7 text-black/70">
          Le brouillon est persiste en base pour reprise ulterieure, avec une
          copie locale de secours sur l'appareil.
        </p>
        <div className="mt-6">
          <ProgressBar value={completion} />
        </div>
        <div className="mt-6 space-y-3">
          {steps.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(index)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition",
                index === step ? "bg-ink text-white" : "bg-black/5 text-ink"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold",
                  index === step ? "bg-white text-ink" : "bg-white"
                )}
              >
                {index < step ? <Check className="h-4 w-4" /> : index + 1}
              </span>
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-dashed border-black/10 bg-[#fff9ef] p-4 text-sm text-black/70">
          <div className="flex items-center gap-2 font-medium text-ink">
            <Save className="h-4 w-4 text-gold" />
            {lastSaved}
          </div>
          <p className="mt-2 leading-6">
            Les fichiers sont chiffrés côté serveur avant stockage.
          </p>
        </div>
      </aside>

      <section className="card-surface p-5 sm:p-7">
        {step === 0 ? (
          <div className="space-y-5">
            <StepHeader
              title="Identite du projet"
              text="On collecte les elements de base de la future societe."
            />
            <Input label="Nom de la future societe" value={draft.companyName} onChange={(value) => updateField("companyName", value)} placeholder="Ex: Atlas Studio" />
            <Input label="Secteur d'activite" value={draft.activity} onChange={(value) => updateField("activity", value)} placeholder="Ex: Commerce, conseil, restauration..." />
            <Input label="Ville" value={draft.city} onChange={(value) => updateField("city", value)} placeholder="Ex: Casablanca" />
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-5">
            <StepHeader title="Structure juridique" text="Le dossier reste modifiable tant qu'il n'est pas finalise." />
            <Select label="Forme juridique" value={draft.legalForm} onChange={(value) => updateField("legalForm", value)} options={["SARL", "SAS", "SA", "Auto-entrepreneur"]} />
            <Select label="Nombre d'associes" value={draft.partnerCount} onChange={(value) => updateField("partnerCount", value)} options={["1", "2", "3", "4"]} />
            <Input label="Capital" value={draft.capital} onChange={(value) => updateField("capital", value)} placeholder="Ex: 10000 MAD" />
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-5">
            <StepHeader title="Besoins web" text="Le volet digital est enregistre dans le meme dossier client." />
            <Select label="Type de site" value={draft.websiteType} onChange={(value) => updateField("websiteType", value)} options={["Vitrine", "E-commerce"]} />
            <div>
              <label className="text-sm font-semibold text-ink">Fonctionnalites souhaitees</label>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {featureOptions.map((feature) => {
                  const active = draft.features.includes(feature);
                  return (
                    <button
                      key={feature}
                      type="button"
                      onClick={() => toggleFeature(feature)}
                      className={cn(
                        "rounded-2xl border px-4 py-3 text-left text-sm font-medium transition",
                        active ? "border-teal bg-teal text-white" : "border-black/10 bg-white"
                      )}
                    >
                      {feature}
                    </button>
                  );
                })}
              </div>
            </div>
            <Select
              label="Logo"
              value={draft.logoNeed}
              onChange={(value) => updateField("logoNeed", value)}
              options={["J'ai deja un logo", "Je veux uploader mon logo", "Je veux commander un logo"]}
            />
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-5">
            <StepHeader
              title="Documents"
              text="Ces pieces sont transferees via un upload chiffre cote serveur."
            />
            <FileField label="CIN recto" onChange={(file) => setFiles((current) => ({ ...current, CIN_FRONT: file }))} />
            <FileField label="CIN verso" onChange={(file) => setFiles((current) => ({ ...current, CIN_BACK: file }))} />
            <FileField label="Justificatif de domicile" onChange={(file) => setFiles((current) => ({ ...current, ADDRESS_PROOF: file }))} />
            {initialOrder?.documents?.length ? (
              <div className="rounded-2xl border border-black/10 bg-white p-4">
                <p className="text-sm font-semibold">Documents deja envoyes</p>
                <div className="mt-3 space-y-2">
                  {initialOrder.documents.map((document) => (
                    <div key={document.id} className="text-sm text-black/65">
                      {document.originalName}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-5">
            <StepHeader
              title="Paiement"
              text="Le recu de virement peut etre joint ici, ou bien le paiement peut passer par CMI."
            />
            <Select label="Methode" value={draft.paymentMethod} onChange={(value) => updateField("paymentMethod", value)} options={["Preuve de virement", "CMI"]} />
            {draft.paymentMethod === "Preuve de virement" ? (
              <FileField
                label="Recu de virement"
                onChange={(file) =>
                  setFiles((current) => ({ ...current, TRANSFER_PROOF: file }))
                }
              />
            ) : null}
            <div className="rounded-3xl bg-ink p-5 text-white">
              <p className="text-sm uppercase tracking-[0.24em] text-white/60">Resume</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <SummaryItem label="Societe" value={draft.companyName || "A definir"} />
                <SummaryItem label="Ville" value={draft.city || "A definir"} />
                <SummaryItem label="Forme" value={draft.legalForm || "A definir"} />
                <SummaryItem label="Site" value={draft.websiteType || "A definir"} />
              </div>
            </div>
          </div>
        ) : null}

        {error ? (
          <div className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        ) : null}
        {success ? (
          <div className="mt-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        ) : null}

        <div className="mt-8 flex flex-col gap-3 border-t border-black/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => setStep((current) => Math.max(current - 1, 0))}
            disabled={step === 0 || isPending}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Retour
          </button>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => void saveOrder(true)}
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-black/10 px-5 py-3 text-sm font-semibold"
            >
              <Save className="h-4 w-4" />
              Sauvegarder
            </button>
            {step === steps.length - 1 ? (
              <button
                type="button"
                onClick={handleFinalize}
                disabled={isPending}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                <FileUp className="h-4 w-4" />
                {isPending ? "Envoi..." : "Finaliser la commande"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStep((current) => Math.min(current + 1, steps.length - 1))}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white"
              >
                Continuer
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        {orderId ? (
          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-black/45">
            Reference dossier: {orderId}
          </p>
        ) : null}
      </section>
    </div>
  );
}

function StepHeader({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">Etape</p>
      <h3 className="mt-2 font-display text-3xl font-bold">{title}</h3>
      <p className="mt-3 text-sm leading-7 text-black/70">{text}</p>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal"
      />
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal"
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
}

function FileField({
  label,
  onChange
}: {
  label: string;
  onChange: (file: File | null) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <input
        type="file"
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        className="mt-2 block w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm"
      />
    </label>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-white/60">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}
