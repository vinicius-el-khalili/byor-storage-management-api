import { HttpStatus, Injectable } from '@nestjs/common';
import { StorageItem, StorageLocation } from '@prisma/client';
import { rethrowAsHttpException } from '../../common/rethrowAsHttpException/rethrowAsHttpException';
import { StoragePositionRepository } from './storagePosition.repository';
import { StorageItemService } from '../storageItem/storageItem.service';
import { StorageLocationService } from '../storageLocation/storageLocation.service';
import { ItemPosition } from './types/itemPosition';
import { ItemPositionByLocation } from './types/itemPositionByLocation';

@Injectable()
export class StoragePositionService {
  constructor(
    private repository: StoragePositionRepository,
    private itemService: StorageItemService,
    private locationService: StorageLocationService,
  ) {}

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

  async getLocationPositions(
    locationId: string,
  ): Promise<{ location: StorageLocation; items: ItemPosition[] }> {
    try {
      const location = await this.locationService.findById(locationId);
      const items = await this.repository.getLocationPositions(locationId);
      return { location, items };
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to get location positions',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async getItemPositions(
    itemId: string,
  ): Promise<{ item: StorageItem; locations: ItemPositionByLocation[] }> {
    try {
      const item = await this.itemService.findById(itemId);
      const locations = await this.repository.getItemPositions(itemId);
      return { item, locations };
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to get item positions',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async getAllItemPositions(): Promise<
    { item: StorageItem; locations: ItemPositionByLocation[] }[]
  > {
    try {
      return await this.repository.getAllItemPositions();
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to list item positions',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async getAllLocationPositions(): Promise<
    { location: StorageLocation; items: ItemPosition[] }[]
  > {
    try {
      return await this.repository.getAllLocationPositions();
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to list location positions',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }
}
