import { HttpException, HttpStatus } from '@nestjs/common';
import { StorageItem } from '@prisma/client';
import { StorageItemService } from '../storageItem.service';
import { StorageItemRepository } from '../storageItem.repository';
import { CreateStorageItemRequestDto } from '../dtos/CreateStorageItem.request.dto';
import { UpdateStorageItemRequestDto } from '../dtos/UpdateStorageItem.request.dto';

describe('StorageItemService', () => {
  let service: StorageItemService;
  let repository: {
    findAll: jest.Mock;
    create: jest.Mock;
    findById: jest.Mock;
    findBySku: jest.Mock;
    update: jest.Mock;
  };

  const item: StorageItem = {
    id: '11111111-1111-1111-1111-111111111111',
    sku: 'SKU-001',
    name: 'Widget',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      findBySku: jest.fn(),
      update: jest.fn(),
    };
    service = new StorageItemService(
      repository as unknown as StorageItemRepository,
    );
  });

  describe('findAll', () => {
    it('returns the storage items from the repository', async () => {
      repository.findAll.mockResolvedValue([item]);

      await expect(service.findAll()).resolves.toEqual([item]);
      expect(repository.findAll).toHaveBeenCalledTimes(1);
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findAll.mockRejectedValue(new Error('db down'));

      try {
        await service.findAll();
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageItems | db down',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('create', () => {
    const dto: CreateStorageItemRequestDto = {
      sku: 'SKU-001',
      name: 'Widget',
    };

    it('delegates to the repository and returns the created item', async () => {
      repository.create.mockResolvedValue(item);

      await expect(service.create(dto)).resolves.toEqual(item);
      expect(repository.create).toHaveBeenCalledWith(dto);
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.create.mockRejectedValue(new Error('unique constraint'));

      try {
        await service.create(dto);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to create StorageItem | unique constraint',
        );
      }
    });
  });

  describe('findById', () => {
    it('returns the item when found', async () => {
      repository.findById.mockResolvedValue(item);

      await expect(service.findById(item.id)).resolves.toEqual(item);
      expect(repository.findById).toHaveBeenCalledWith(item.id);
    });

    it('throws a 404 (status preserved) when the item is not found', async () => {
      repository.findById.mockResolvedValue(null);

      try {
        await service.findById('missing-id');
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageItem | StorageItem with id missing-id not found',
        );
      }
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findById.mockRejectedValue(new Error('boom'));

      try {
        await service.findById(item.id);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageItem | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('findBySku', () => {
    it('returns the item when found', async () => {
      repository.findBySku.mockResolvedValue(item);

      await expect(service.findBySku(item.sku)).resolves.toEqual(item);
      expect(repository.findBySku).toHaveBeenCalledWith(item.sku);
    });

    it('throws a 404 (status preserved) when the item is not found', async () => {
      repository.findBySku.mockResolvedValue(null);

      try {
        await service.findBySku('SKU-404');
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageItem | StorageItem with sku SKU-404 not found',
        );
      }
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findBySku.mockRejectedValue(new Error('boom'));

      try {
        await service.findBySku(item.sku);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageItem | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('update', () => {
    const dto: UpdateStorageItemRequestDto = { name: 'Renamed Widget' };
    const updated: StorageItem = { ...item, name: dto.name };

    it('updates the name when the item exists', async () => {
      repository.findById.mockResolvedValue(item);
      repository.update.mockResolvedValue(updated);

      await expect(service.update(item.id, dto)).resolves.toEqual(updated);
      expect(repository.findById).toHaveBeenCalledWith(item.id);
      expect(repository.update).toHaveBeenCalledWith(item.id, dto);
    });

    it('throws a 404 (status preserved) and does not update when the item is not found', async () => {
      repository.findById.mockResolvedValue(null);

      try {
        await service.update('missing-id', dto);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to update StorageItem | StorageItem with id missing-id not found',
        );
      }
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findById.mockResolvedValue(item);
      repository.update.mockRejectedValue(new Error('boom'));

      try {
        await service.update(item.id, dto);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to update StorageItem | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });
});
