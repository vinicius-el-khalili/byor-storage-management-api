import { Injectable } from '@nestjs/common';
import { Prisma, StorageMovement } from '@prisma/client';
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

  async findByIdempotencyKey(
    idempotencyKey: string,
  ): Promise<StorageMovement | null> {
    try {
      return await this.prisma.storageMovement.findUnique({
        where: { idempotencyKey },
      });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async create(
    data: Prisma.StorageMovementUncheckedCreateInput,
  ): Promise<StorageMovement> {
    try {
      return await this.prisma.storageMovement.create({ data });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }
}
