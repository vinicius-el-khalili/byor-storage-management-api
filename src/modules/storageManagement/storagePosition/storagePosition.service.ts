import { HttpStatus, Injectable } from '@nestjs/common';
import { rethrowAsHttpException } from '../../common/rethrowAsHttpException/rethrowAsHttpException';
import {
  ItemPosition,
  StoragePositionRepository,
} from './storagePosition.repository';

export type { ItemPosition };

@Injectable()
export class StoragePositionService {
  constructor(private repository: StoragePositionRepository) {}

  async getItemPositionAtLocation(
    itemId: string,
    locationId: string,
  ): Promise<number> {
    try {
      return await this.repository.getItemPositionAtLocation(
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

  async getLocationPositions(locationId: string): Promise<ItemPosition[]> {
    try {
      return await this.repository.getLocationPositions(locationId);
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to get location positions',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }
}
