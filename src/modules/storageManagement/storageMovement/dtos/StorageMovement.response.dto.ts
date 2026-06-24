import { StorageMovement, StorageMovementType } from '@prisma/client';

export class StorageMovementResponseDto {
  id: string;
  type: StorageMovementType;
  itemId: string;
  originLocationId: string | null;
  destinationLocationId: string | null;
  quantity: number;
  idempotencyKey: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(source: StorageMovement) {
    this.id = source.id;
    this.type = source.type;
    this.itemId = source.itemId;
    this.originLocationId = source.originLocationId;
    this.destinationLocationId = source.destinationLocationId;
    this.quantity = source.quantity;
    this.idempotencyKey = source.idempotencyKey;
    this.createdAt = source.createdAt;
    this.updatedAt = source.updatedAt;
  }
}
