import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { StorageMovement } from '@prisma/client';
import { StorageMovementRepository } from '../repositories/storageMovement.repository';
import { StoragePositionRepository } from '../../storagePosition/storagePosition.repository';
import { rethrowAsHttpException } from '../../../common/rethrowAsHttpException/rethrowAsHttpException';

@Injectable()
export class StorageMovementService {
  constructor(
    private repository: StorageMovementRepository,
    private positionRepository: StoragePositionRepository,
  ) {}

  async findAll(): Promise<StorageMovement[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find StorageMovements',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async findById(id: string): Promise<StorageMovement> {
    try {
      const movement = await this.repository.findById(id);
      if (!movement) {
        throw new NotFoundException(`StorageMovement with id ${id} not found`);
      }
      return movement;
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find StorageMovement',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async getItemPositionAtLocation(
    itemId: string,
    locationId: string,
  ): Promise<number> {
    try {
      return await this.positionRepository.getItemPositionAtLocation(
        itemId,
        locationId,
      );
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to get item position at location',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }
}
