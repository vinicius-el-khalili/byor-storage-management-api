import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageLocation } from '@prisma/client';
import { CreateStorageLocationRequestDto } from './dtos/CreateStorageLocation.request.dto';
import { UpdateStorageLocationRequestDto } from './dtos/UpdateStorageLocation.request.dto';
import { handlePrismaError } from '../../prisma/prisma.errors';

@Injectable()
export class StorageLocationRepository {
  entityName: string = 'StorageLocation';
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<StorageLocation[]> {
    try {
      return await this.prisma.storageLocation.findMany();
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async create(
    data: CreateStorageLocationRequestDto,
  ): Promise<StorageLocation> {
    try {
      return await this.prisma.storageLocation.create({ data });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async findById(id: string): Promise<StorageLocation | null> {
    try {
      return await this.prisma.storageLocation.findUnique({ where: { id } });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async findByCode(code: string): Promise<StorageLocation | null> {
    try {
      return await this.prisma.storageLocation.findUnique({ where: { code } });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async update(
    id: string,
    data: UpdateStorageLocationRequestDto,
  ): Promise<StorageLocation> {
    try {
      return await this.prisma.storageLocation.update({ where: { id }, data });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }
}
