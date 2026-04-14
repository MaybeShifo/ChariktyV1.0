import { OrderStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

const allowedStatuses = new Set<string>(Object.values(OrderStatus));

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();

  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Acces admin requis." }, { status: 403 });
  }

  const body = await request.json();
  const { id } = await params;

  if (!body.status || !allowedStatuses.has(body.status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }

  const order = await prisma.order.update({
    where: { id },
    data: {
      status: body.status as OrderStatus,
      isDraft: body.status === OrderStatus.DRAFT
    }
  });

  return NextResponse.json({ order });
}
