import { HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { StorageItem, StorageLocation } from '@prisma/client';
import { StoragePositionService } from '../storagePosition.service';
import { StoragePositionRepository } from '../storagePosition.repository';
import { StorageItemService } from '../../storageItem/storageItem.service';
import { StorageLocationService } from '../../storageLocation/storageLocation.service';

describe('StoragePositionService', () => {
  let service: StoragePositionService;
  let repository: {
    getItemPositions: jest.Mock;
    getAllItemPositions: jest.Mock;
    getLocationPositions: jest.Mock;
    getAllLocationPositions: jest.Mock;
  };
  let itemService: { findById: jest.Mock };
  let locationService: { findById: jest.Mock };

  const ITEM_ID = '11111111-1111-1111-1111-111111111111';
  const LOCATION_ID = '22222222-2222-2222-2222-222222222222';

  const item: StorageItem = {
    id: ITEM_ID,
    sku: 'SKU-001',
    name: 'Widget',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  const location: StorageLocation = {
    id: LOCATION_ID,
    code: 'WH-001',
    name: 'Main Warehouse',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  const locations = [
    {
      locationId: 'loc-1',
      code: 'WH-001',
      name: 'Main Warehouse',
      quantity: 70,
    },
    { locationId: 'loc-2', code: 'STORE-001', name: 'Storefront', quantity: 0 },
  ];

  const items = [
    { itemId: 'item-1', sku: 'SKU-001', name: 'Widget', quantity: 70 },
    { itemId: 'item-2', sku: 'SKU-002', name: 'Gadget', quantity: 0 },
  ];

  beforeEach(() => {
    repository = {
      getItemPositions: jest.fn(),
      getAllItemPositions: jest.fn(),
      getLocationPositions: jest.fn(),
      getAllLocationPositions: jest.fn(),
    };
    itemService = { findById: jest.fn() };
    locationService = { findById: jest.fn() };
    service = new StoragePositionService(
      repository as unknown as StoragePositionRepository,
      itemService as unknown as StorageItemService,
      locationService as unknown as StorageLocationService,
    );
  });

  describe('getItemPositions', () => {
    it('returns the item with its positions across locations', async () => {
      itemService.findById.mockResolvedValue(item);
      repository.getItemPositions.mockResolvedValue(locations);

      await expect(service.getItemPositions(ITEM_ID)).resolves.toEqual({
        item,
        locations,
      });
      expect(itemService.findById).toHaveBeenCalledWith(ITEM_ID);
      expect(repository.getItemPositions).toHaveBeenCalledWith(ITEM_ID);
    });

    it('does not query positions when the item is not found', async () => {
      itemService.findById.mockRejectedValue(
        new NotFoundException(`StorageItem with id ${ITEM_ID} not found`),
      );

      try {
        await service.getItemPositions(ITEM_ID);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          `Failed to get item positions | StorageItem with id ${ITEM_ID} not found`,
        );
      }
      expect(repository.getItemPositions).not.toHaveBeenCalled();
    });

    it('rethrows repository failures with context', async () => {
      itemService.findById.mockResolvedValue(item);
      repository.getItemPositions.mockRejectedValue(new Error('boom'));

      try {
        await service.getItemPositions(ITEM_ID);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to get item positions | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('getAllItemPositions', () => {
    it('returns all items with their positions from the repository', async () => {
      const all = [{ item, locations }];
      repository.getAllItemPositions.mockResolvedValue(all);

      await expect(service.getAllItemPositions()).resolves.toEqual(all);
      expect(itemService.findById).not.toHaveBeenCalled();
    });

    it('rethrows repository failures with context', async () => {
      repository.getAllItemPositions.mockRejectedValue(new Error('boom'));

      try {
        await service.getAllItemPositions();
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to list item positions | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('getLocationPositions', () => {
    it('returns the location with its item positions when it exists', async () => {
      locationService.findById.mockResolvedValue(location);
      repository.getLocationPositions.mockResolvedValue(items);

      await expect(service.getLocationPositions(LOCATION_ID)).resolves.toEqual({
        location,
        items,
      });
      expect(locationService.findById).toHaveBeenCalledWith(LOCATION_ID);
      expect(repository.getLocationPositions).toHaveBeenCalledWith(LOCATION_ID);
    });

    it('does not query positions when the location is not found', async () => {
      locationService.findById.mockRejectedValue(
        new NotFoundException(
          `StorageLocation with id ${LOCATION_ID} not found`,
        ),
      );

      try {
        await service.getLocationPositions(LOCATION_ID);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          `Failed to get location positions | StorageLocation with id ${LOCATION_ID} not found`,
        );
      }
      expect(repository.getLocationPositions).not.toHaveBeenCalled();
    });

    it('rethrows repository failures with context', async () => {
      locationService.findById.mockResolvedValue(location);
      repository.getLocationPositions.mockRejectedValue(new Error('boom'));

      try {
        await service.getLocationPositions(LOCATION_ID);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to get location positions | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('getAllLocationPositions', () => {
    it('returns all locations with their positions from the repository', async () => {
      const all = [{ location, items }];
      repository.getAllLocationPositions.mockResolvedValue(all);

      await expect(service.getAllLocationPositions()).resolves.toEqual(all);
      expect(locationService.findById).not.toHaveBeenCalled();
    });

    it('rethrows repository failures with context', async () => {
      repository.getAllLocationPositions.mockRejectedValue(new Error('boom'));

      try {
        await service.getAllLocationPositions();
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to list location positions | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });
});
