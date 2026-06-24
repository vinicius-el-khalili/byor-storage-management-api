-- CreateEnum
CREATE TYPE "StorageMovementType" AS ENUM ('INBOUND', 'OUTBOUND', 'TRANSFER');

-- CreateTable
CREATE TABLE "StorageLocation" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StorageLocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StorageItem" (
    "id" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StorageItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StorageMovement" (
    "id" TEXT NOT NULL,
    "type" "StorageMovementType" NOT NULL,
    "itemId" TEXT NOT NULL,
    "originLocationId" TEXT,
    "destinationLocationId" TEXT,
    "quantity" INTEGER NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StorageMovement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StorageLocation_code_key" ON "StorageLocation"("code");

-- CreateIndex
CREATE UNIQUE INDEX "StorageItem_sku_key" ON "StorageItem"("sku");

-- CreateIndex
CREATE UNIQUE INDEX "StorageMovement_idempotencyKey_key" ON "StorageMovement"("idempotencyKey");

-- CreateIndex
CREATE INDEX "StorageMovement_itemId_originLocationId_idx" ON "StorageMovement"("itemId", "originLocationId");

-- CreateIndex
CREATE INDEX "StorageMovement_itemId_destinationLocationId_idx" ON "StorageMovement"("itemId", "destinationLocationId");

-- AddForeignKey
ALTER TABLE "StorageMovement" ADD CONSTRAINT "StorageMovement_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "StorageItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StorageMovement" ADD CONSTRAINT "StorageMovement_originLocationId_fkey" FOREIGN KEY ("originLocationId") REFERENCES "StorageLocation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StorageMovement" ADD CONSTRAINT "StorageMovement_destinationLocationId_fkey" FOREIGN KEY ("destinationLocationId") REFERENCES "StorageLocation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
