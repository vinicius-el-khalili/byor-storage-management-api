import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { StorageItem } from '@prisma/client';
import { StorageItemRepository } from './storageItem.repository';
import { CreateStorageItemRequestDto } from './dtos/CreateStorageItem.request.dto';
import { UpdateStorageItemRequestDto } from './dtos/UpdateStorageItem.request.dto';
import { rethrowAsHttpException } from '../../common/rethrowAsHttpException/rethrowAsHttpException';

@Injectable()
export class StorageItemService {
  constructor(private repository: StorageItemRepository) {}

  async findAll(): Promise<StorageItem[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find StorageItems',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async create(dto: CreateStorageItemRequestDto): Promise<StorageItem> {
    try {
      return await this.repository.create(dto);
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to create StorageItem',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async findById(id: string): Promise<StorageItem> {
    try {
      const item = await this.repository.findById(id);
      if (!item) {
        throw new NotFoundException(`StorageItem with id ${id} not found`);
      }
      return item;
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find StorageItem',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async findBySku(sku: string): Promise<StorageItem> {
    try {
      const item = await this.repository.findBySku(sku);
      if (!item) {
        throw new NotFoundException(`StorageItem with sku ${sku} not found`);
      }
      return item;
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find StorageItem',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async update(
    id: string,
    dto: UpdateStorageItemRequestDto,
  ): Promise<StorageItem> {
    try {
      const existing = await this.repository.findById(id);
      if (!existing) {
        throw new NotFoundException(`StorageItem with id ${id} not found`);
      }
      return await this.repository.update(id, dto);
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to update StorageItem',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }
}
