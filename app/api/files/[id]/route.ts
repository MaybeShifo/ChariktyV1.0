import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { decryptStoredFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();

  if (!session?.id) {
    return NextResponse.json({ error: "Non autorise." }, { status: 401 });
  }

  const { id } = await params;
  const asset = await prisma.fileAsset.findUnique({
    where: { id },
    include: {
      order: true
    }
  });

  if (!asset) {
    return NextResponse.json({ error: "Fichier introuvable." }, { status: 404 });
  }

  if (session.role !== "ADMIN" && asset.order.ownerId !== session.id) {
    return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
  }

  if (asset.storagePath.startsWith("seed/")) {
    return new NextResponse("Fichier de demonstration indisponible.", {
      status: 404
    });
  }

  const buffer = await decryptStoredFile(asset);

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Disposition": `attachment; filename="${asset.originalName}"`
    }
  });
}
