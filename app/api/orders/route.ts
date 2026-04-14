import { NextResponse } from "next/server";
import { PaymentMethod, SiteType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { finalOrderSchema, orderSchema } from "@/lib/validation";

export async function GET() {
  const session = await getSession();

  if (!session?.id) {
    return NextResponse.json({ error: "Non autorise." }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where:
      session.role === "ADMIN"
        ? undefined
        : {
            ownerId: session.id
          },
    include: {
      documents: true,
      owner: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    },
    orderBy: {
      updatedAt: "desc"
    }
  });

  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const session = await getSession();

  if (!session?.id) {
    return NextResponse.json({ error: "Non autorise." }, { status: 401 });
  }

  const body = await request.json();
  const parsed = orderSchema.safeParse({
    ...body,
    websiteType:
      body.websiteType === "E-commerce"
        ? SiteType.ECOMMERCE
        : body.websiteType === "Vitrine"
          ? SiteType.SHOWCASE
          : undefined,
    paymentMethod:
      body.paymentMethod === "CMI"
        ? PaymentMethod.CMI
        : body.paymentMethod
          ? PaymentMethod.BANK_TRANSFER
          : undefined
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Les donnees du dossier sont invalides." },
      { status: 400 }
    );
  }

  if (!parsed.data.isDraft) {
    const finalParsed = finalOrderSchema.safeParse(parsed.data);

    if (!finalParsed.success) {
      return NextResponse.json(
        { error: "Le dossier final doit etre complet." },
        { status: 400 }
      );
    }
  }

  const currentDraft = await prisma.order.findFirst({
    where: {
      ownerId: session.id,
      isDraft: true
    },
    orderBy: {
      updatedAt: "desc"
    }
  });

  const order = currentDraft
    ? await prisma.order.update({
        where: { id: currentDraft.id },
        data: {
          ...parsed.data
        }
      })
    : await prisma.order.create({
        data: {
          ...parsed.data,
          ownerId: session.id
        }
      });

  return NextResponse.json({ order });
}
