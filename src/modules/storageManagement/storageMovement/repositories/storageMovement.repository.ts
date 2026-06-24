import { Injectable } from '@nestjs/common';
import { StorageMovement } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { handlePrismaError } from '../../../prisma/prisma.errors';

@Injectable()
export class StorageMovementRepository {
  entityName: string = 'StorageMovement';
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<StorageMovement[]> {
    try {
      return await this.prisma.storageMovement.findMany();
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async findById(id: string): Promise<StorageMovement | null> {
    try {
      return await this.prisma.storageMovement.findUnique({ where: { id } });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async getItemPositionAtLocation(
    itemId: string,
    locationId: string,
  ): Promise<number> {
    try {
      const [totalIn, totalOut] = (
        await this.prisma.$transaction([
          this.prisma.storageMovement.aggregate({
            _sum: { quantity: true },
            where: { itemId, destinationLocationId: locationId },
          }),
          this.prisma.storageMovement.aggregate({
            _sum: { quantity: true },
            where: { itemId, originLocationId: locationId },
          }),
        ])
      ).map((result) => result._sum.quantity ?? 0);

      return totalIn - totalOut;
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }
}
