import { StorageItem } from '@prisma/client';

export class StorageItemResponseDto {
  id: string;
  sku: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(source: StorageItem) {
    this.id = source.id;
    this.sku = source.sku;
    this.name = source.name;
    this.createdAt = source.createdAt;
    this.updatedAt = source.updatedAt;
  }
}
