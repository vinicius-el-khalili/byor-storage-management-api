import 'dotenv/config';
import { Prisma, PrismaClient, StorageMovementType } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const mainWarehouse = await prisma.storageLocation.upsert({
    where: { code: 'WH-001' },
    update: {},
    create: { code: 'WH-001', name: 'Main Warehouse' },
  });

  const storefront = await prisma.storageLocation.upsert({
    where: { code: 'STORE-001' },
    update: {},
    create: { code: 'STORE-001', name: 'Storefront' },
  });

  const widget = await prisma.storageItem.upsert({
    where: { sku: 'SKU-001' },
    update: {},
    create: { sku: 'SKU-001', name: 'Widget' },
  });

  const gadget = await prisma.storageItem.upsert({
    where: { sku: 'SKU-002' },
    update: {},
    create: { sku: 'SKU-002', name: 'Gadget' },
  });

  const movements: Prisma.StorageMovementUncheckedCreateInput[] = [
    {
      idempotencyKey: 'seed-inbound-widget',
      type: StorageMovementType.INBOUND,
      itemId: widget.id,
      destinationLocationId: mainWarehouse.id,
      quantity: 100,
    },
    {
      idempotencyKey: 'seed-inbound-gadget',
      type: StorageMovementType.INBOUND,
      itemId: gadget.id,
      destinationLocationId: mainWarehouse.id,
      quantity: 50,
    },
    {
      idempotencyKey: 'seed-transfer-widget',
      type: StorageMovementType.TRANSFER,
      itemId: widget.id,
      originLocationId: mainWarehouse.id,
      destinationLocationId: storefront.id,
      quantity: 30,
    },
    {
      idempotencyKey: 'seed-outbound-widget',
      type: StorageMovementType.OUTBOUND,
      itemId: widget.id,
      originLocationId: storefront.id,
      quantity: 10,
    },
  ];

  for (const movement of movements) {
    await prisma.storageMovement.upsert({
      where: { idempotencyKey: movement.idempotencyKey },
      update: {},
      create: movement,
    });
  }
}

void main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
