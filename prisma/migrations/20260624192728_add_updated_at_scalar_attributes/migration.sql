/*
  Warnings:

  - Added the required column `updatedAt` to the `StorageItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `StorageLocation` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `StorageMovement` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "StorageItem" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "StorageLocation" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "StorageMovement" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
