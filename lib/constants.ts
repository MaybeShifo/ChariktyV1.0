import { DocumentType, OrderStatus, PaymentMethod, SiteType } from "@prisma/client";

export const orderSteps = [
  "Dossier valide par Charikty",
  "Procedure OMPIC lancee",
  "Redaction des statuts effectuee",
  "Immatriculation finale",
  "Developpement du site web"
] as const;

export const statusLabels: Record<OrderStatus, string> = {
  DRAFT: "Brouillon",
  VALIDATED: "Dossier valide par Charikty",
  OMPIC_STARTED: "Procedure OMPIC lancee",
  STATUTES_DONE: "Redaction des statuts effectuee",
  FINAL_REGISTRATION: "Immatriculation finale",
  WEBSITE_DEVELOPMENT: "Developpement du site web"
};

export const orderFlowStatuses: OrderStatus[] = [
  OrderStatus.VALIDATED,
  OrderStatus.OMPIC_STARTED,
  OrderStatus.STATUTES_DONE,
  OrderStatus.FINAL_REGISTRATION,
  OrderStatus.WEBSITE_DEVELOPMENT
];

export const websiteTypeLabels: Record<SiteType, string> = {
  SHOWCASE: "Vitrine",
  ECOMMERCE: "E-commerce"
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  BANK_TRANSFER: "Preuve de virement",
  CMI: "CMI"
};

export const documentTypeLabels: Record<DocumentType, string> = {
  CIN_FRONT: "CIN recto",
  CIN_BACK: "CIN verso",
  ADDRESS_PROOF: "Justificatif de domicile",
  TRANSFER_PROOF: "Preuve de virement",
  FINAL_RC: "RC final",
  FINAL_STATUTES: "Statuts signes",
  FINAL_WEBSITE_PACKAGE: "Livraison site web",
  OTHER: "Autre document"
};
