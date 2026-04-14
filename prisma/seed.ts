import { PrismaClient, Role, OrderStatus, PaymentMethod, SiteType, DocumentType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash("admin1234", 10);
  const clientPasswordHash = await bcrypt.hash("client1234", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@charikty.ma" },
    update: {},
    create: {
      name: "Admin Charikty",
      email: "admin@charikty.ma",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
      city: "Casablanca"
    }
  });

  const client = await prisma.user.upsert({
    where: { email: "client@charikty.ma" },
    update: {},
    create: {
      name: "Client Demo",
      email: "client@charikty.ma",
      passwordHash: clientPasswordHash,
      role: Role.CLIENT,
      city: "Rabat"
    }
  });

  const order = await prisma.order.upsert({
    where: { id: "seed-order-1" },
    update: {},
    create: {
      id: "seed-order-1",
      companyName: "Atlas Studio",
      activity: "Conseil et creation digitale",
      city: "Casablanca",
      legalForm: "SARL",
      partnerCount: 2,
      capital: "10000 MAD",
      websiteType: SiteType.SHOWCASE,
      websiteNeeds: ["Presentation", "Contact", "Blog"],
      logoNeed: "Je veux commander un logo",
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      status: OrderStatus.FINAL_REGISTRATION,
      isDraft: false,
      ownerId: client.id
    }
  });

  await prisma.fileAsset.upsert({
    where: { id: "seed-file-1" },
    update: {},
    create: {
      id: "seed-file-1",
      orderId: order.id,
      uploadedById: admin.id,
      type: DocumentType.FINAL_STATUTES,
      originalName: "Statuts signes.pdf",
      mimeType: "application/pdf",
      size: 1024,
      storagePath: "seed/placeholder.bin",
      iv: "seed-iv",
      authTag: "seed-tag",
      isFinalDeliverable: true
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
