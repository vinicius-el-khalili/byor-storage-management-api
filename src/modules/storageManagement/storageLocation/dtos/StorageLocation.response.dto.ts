import { StorageLocation } from '@prisma/client';

export class StorageLocationResponseDto {
  id: string;
  code: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(source: StorageLocation) {
    this.id = source.id;
    this.code = source.code;
    this.name = source.name;
    this.createdAt = source.createdAt;
    this.updatedAt = source.updatedAt;
  }
}
