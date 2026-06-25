import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { handlePrismaError } from '../../prisma/prisma.errors';
import { ItemPosition } from './types/itemPosition';
import { ItemPositionByLocation } from './types/itemPositionByLocation';

@Injectable()
export class StoragePositionRepository {
  entityName: string = 'StoragePosition';
  constructor(private prisma: PrismaService) {}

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

  async getLocationPositions(locationId: string): Promise<ItemPosition[]> {
    try {
      const [items, incoming, outgoing] = await this.prisma.$transaction([
        this.prisma.storageItem.findMany(),
        this.prisma.storageMovement.groupBy({
          by: ['itemId'],
          _sum: { quantity: true },
          where: { destinationLocationId: locationId },
          orderBy: { itemId: 'asc' },
        }),
        this.prisma.storageMovement.groupBy({
          by: ['itemId'],
          _sum: { quantity: true },
          where: { originLocationId: locationId },
          orderBy: { itemId: 'asc' },
        }),
      ]);

      const inByItem = new Map(
        incoming.map((row) => [row.itemId, row._sum?.quantity ?? 0]),
      );
      const outByItem = new Map(
        outgoing.map((row) => [row.itemId, row._sum?.quantity ?? 0]),
      );

      return items.map((item) => ({
        itemId: item.id,
        sku: item.sku,
        name: item.name,
        quantity: (inByItem.get(item.id) ?? 0) - (outByItem.get(item.id) ?? 0),
      }));
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async getItemPositions(itemId: string): Promise<ItemPositionByLocation[]> {
    try {
      const [locations, incoming, outgoing] = await this.prisma.$transaction([
        this.prisma.storageLocation.findMany(),
        this.prisma.storageMovement.groupBy({
          by: ['destinationLocationId'],
          _sum: { quantity: true },
          where: { itemId, destinationLocationId: { not: null } },
          orderBy: { destinationLocationId: 'asc' },
        }),
        this.prisma.storageMovement.groupBy({
          by: ['originLocationId'],
          _sum: { quantity: true },
          where: { itemId, originLocationId: { not: null } },
          orderBy: { originLocationId: 'asc' },
        }),
      ]);

      const inByLocation = new Map(
        incoming.map((row) => [
          row.destinationLocationId,
          row._sum?.quantity ?? 0,
        ]),
      );
      const outByLocation = new Map(
        outgoing.map((row) => [row.originLocationId, row._sum?.quantity ?? 0]),
      );

      return locations.map((location) => ({
        locationId: location.id,
        code: location.code,
        name: location.name,
        quantity:
          (inByLocation.get(location.id) ?? 0) -
          (outByLocation.get(location.id) ?? 0),
      }));
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }
}
