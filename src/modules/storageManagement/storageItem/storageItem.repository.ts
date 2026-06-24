import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageItem } from '@prisma/client';
import { CreateStorageItemRequestDto } from './dtos/CreateStorageItem.request.dto';
import { UpdateStorageItemRequestDto } from './dtos/UpdateStorageItem.request.dto';
import { handlePrismaError } from '../../prisma/prisma.errors';

@Injectable()
export class StorageItemRepository {
  entityName: string = 'StorageItem';
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<StorageItem[]> {
    try {
      return await this.prisma.storageItem.findMany();
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async create(data: CreateStorageItemRequestDto): Promise<StorageItem> {
    try {
      return await this.prisma.storageItem.create({ data });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async findById(id: string): Promise<StorageItem | null> {
    try {
      return await this.prisma.storageItem.findUnique({ where: { id } });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async findBySku(sku: string): Promise<StorageItem | null> {
    try {
      return await this.prisma.storageItem.findUnique({ where: { sku } });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async update(
    id: string,
    data: UpdateStorageItemRequestDto,
  ): Promise<StorageItem> {
    try {
      return await this.prisma.storageItem.update({ where: { id }, data });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }
}
