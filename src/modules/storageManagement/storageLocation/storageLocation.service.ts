import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { StorageLocation } from '@prisma/client';
import { StorageLocationRepository } from './storageLocation.repository';
import { CreateStorageLocationRequestDto } from './dtos/CreateStorageLocation.request.dto';
import { UpdateStorageLocationRequestDto } from './dtos/UpdateStorageLocation.request.dto';
import { StoragePositionService } from '../storagePosition/storagePosition.service';
import { ItemPosition } from '../storagePosition/types/itemPosition';
import { rethrowAsHttpException } from '../../common/rethrowAsHttpException/rethrowAsHttpException';

@Injectable()
export class StorageLocationService {
  constructor(
    private repository: StorageLocationRepository,
    private positionService: StoragePositionService,
  ) {}

  async findAll(): Promise<StorageLocation[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find StorageLocations',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async create(dto: CreateStorageLocationRequestDto): Promise<StorageLocation> {
    try {
      return await this.repository.create(dto);
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to create StorageLocation',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async findById(id: string): Promise<StorageLocation> {
    try {
      const location = await this.repository.findById(id);
      if (!location) {
        throw new NotFoundException(`StorageLocation with id ${id} not found`);
      }
      return location;
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find StorageLocation',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async findByCode(code: string): Promise<StorageLocation> {
    try {
      const location = await this.repository.findByCode(code);
      if (!location) {
        throw new NotFoundException(
          `StorageLocation with code ${code} not found`,
        );
      }
      return location;
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find StorageLocation',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async update(
    id: string,
    dto: UpdateStorageLocationRequestDto,
  ): Promise<StorageLocation> {
    try {
      const existing = await this.repository.findById(id);
      if (!existing) {
        throw new NotFoundException(`StorageLocation with id ${id} not found`);
      }
      return await this.repository.update(id, dto);
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to update StorageLocation',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async getLocationPositions(
    id: string,
  ): Promise<{ location: StorageLocation; items: ItemPosition[] }> {
    try {
      const location = await this.repository.findById(id);
      if (!location) {
        throw new NotFoundException(`StorageLocation with id ${id} not found`);
      }
      const items = await this.positionService.getLocationPositions(id);
      return { location, items };
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to get StorageLocation positions',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }
}
