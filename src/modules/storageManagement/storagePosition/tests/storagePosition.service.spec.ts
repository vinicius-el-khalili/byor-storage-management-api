import { HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { StorageItem } from '@prisma/client';
import { StoragePositionService } from '../storagePosition.service';
import { StoragePositionRepository } from '../storagePosition.repository';
import { StorageItemService } from '../../storageItem/storageItem.service';

describe('StoragePositionService', () => {
  let service: StoragePositionService;
  let repository: {
    getItemPositions: jest.Mock;
    getAllItemPositions: jest.Mock;
  };
  let itemService: { findById: jest.Mock };

  const ITEM_ID = '11111111-1111-1111-1111-111111111111';

  const item: StorageItem = {
    id: ITEM_ID,
    sku: 'SKU-001',
    name: 'Widget',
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

  beforeEach(() => {
    repository = {
      getItemPositions: jest.fn(),
      getAllItemPositions: jest.fn(),
    };
    itemService = { findById: jest.fn() };
    service = new StoragePositionService(
      repository as unknown as StoragePositionRepository,
      itemService as unknown as StorageItemService,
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
});
