import { DocumentType } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { encryptAndStoreFile } from "@/lib/storage";

const allowedDocumentTypes = new Set<string>(Object.values(DocumentType));

export async function POST(request: Request) {
  const session = await getSession();

  if (!session?.id) {
    return NextResponse.json({ error: "Non autorise." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  const orderId = formData.get("orderId");
  const type = formData.get("type");
  const isFinalDeliverable = formData.get("isFinalDeliverable") === "true";

  if (!(file instanceof File) || typeof orderId !== "string" || typeof type !== "string") {
    return NextResponse.json(
      { error: "Upload incomplet." },
      { status: 400 }
    );
  }

  if (!allowedDocumentTypes.has(type)) {
    return NextResponse.json({ error: "Type de document invalide." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId }
  });

  if (!order) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }

  if (session.role !== "ADMIN" && order.ownerId !== session.id) {
    return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const encrypted = await encryptAndStoreFile(buffer, file.name);

  const asset = await prisma.fileAsset.create({
    data: {
      orderId,
      uploadedById: session.id,
      type: type as DocumentType,
      originalName: file.name,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      storagePath: encrypted.storagePath,
      iv: encrypted.iv,
      authTag: encrypted.authTag,
      isFinalDeliverable
    }
  });

  return NextResponse.json({ asset });
}
