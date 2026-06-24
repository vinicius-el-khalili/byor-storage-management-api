import { HttpException, HttpStatus } from '@nestjs/common';
import { StorageLocation } from '@prisma/client';
import { StorageLocationService } from '../storageLocation.service';
import { StorageLocationRepository } from '../storageLocation.repository';
import { CreateStorageLocationRequestDto } from '../dtos/CreateStorageLocation.request.dto';
import { UpdateStorageLocationRequestDto } from '../dtos/UpdateStorageLocation.request.dto';
import { StoragePositionRepository } from '../../storagePosition/storagePosition.repository';

describe('StorageLocationService', () => {
  let service: StorageLocationService;
  let repository: {
    findAll: jest.Mock;
    create: jest.Mock;
    findById: jest.Mock;
    findByCode: jest.Mock;
    update: jest.Mock;
  };
  let positionRepository: {
    getLocationPositions: jest.Mock;
  };

  const location: StorageLocation = {
    id: '11111111-1111-1111-1111-111111111111',
    code: 'WH-001',
    name: 'Main Warehouse',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
      findByCode: jest.fn(),
      update: jest.fn(),
    };
    positionRepository = {
      getLocationPositions: jest.fn(),
    };
    service = new StorageLocationService(
      repository as unknown as StorageLocationRepository,
      positionRepository as unknown as StoragePositionRepository,
    );
  });

  describe('findAll', () => {
    it('returns the storage locations from the repository', async () => {
      repository.findAll.mockResolvedValue([location]);

      await expect(service.findAll()).resolves.toEqual([location]);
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
          'Failed to find StorageLocations | db down',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('create', () => {
    const dto: CreateStorageLocationRequestDto = {
      code: 'WH-001',
      name: 'Main Warehouse',
    };

    it('delegates to the repository and returns the created location', async () => {
      repository.create.mockResolvedValue(location);

      await expect(service.create(dto)).resolves.toEqual(location);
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
          'Failed to create StorageLocation | unique constraint',
        );
      }
    });
  });

  describe('findById', () => {
    it('returns the location when found', async () => {
      repository.findById.mockResolvedValue(location);

      await expect(service.findById(location.id)).resolves.toEqual(location);
      expect(repository.findById).toHaveBeenCalledWith(location.id);
    });

    it('throws a 404 (status preserved) when the location is not found', async () => {
      repository.findById.mockResolvedValue(null);

      try {
        await service.findById('missing-id');
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageLocation | StorageLocation with id missing-id not found',
        );
      }
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findById.mockRejectedValue(new Error('boom'));

      try {
        await service.findById(location.id);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageLocation | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('findByCode', () => {
    it('returns the location when found', async () => {
      repository.findByCode.mockResolvedValue(location);

      await expect(service.findByCode(location.code)).resolves.toEqual(
        location,
      );
      expect(repository.findByCode).toHaveBeenCalledWith(location.code);
    });

    it('throws a 404 (status preserved) when the location is not found', async () => {
      repository.findByCode.mockResolvedValue(null);

      try {
        await service.findByCode('WH-404');
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageLocation | StorageLocation with code WH-404 not found',
        );
      }
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findByCode.mockRejectedValue(new Error('boom'));

      try {
        await service.findByCode(location.code);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageLocation | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('update', () => {
    const dto: UpdateStorageLocationRequestDto = { name: 'Renamed Warehouse' };
    const updated: StorageLocation = { ...location, name: dto.name };

    it('updates the name when the location exists', async () => {
      repository.findById.mockResolvedValue(location);
      repository.update.mockResolvedValue(updated);

      await expect(service.update(location.id, dto)).resolves.toEqual(updated);
      expect(repository.findById).toHaveBeenCalledWith(location.id);
      expect(repository.update).toHaveBeenCalledWith(location.id, dto);
    });

    it('throws a 404 (status preserved) and does not update when the location is not found', async () => {
      repository.findById.mockResolvedValue(null);

      try {
        await service.update('missing-id', dto);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to update StorageLocation | StorageLocation with id missing-id not found',
        );
      }
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findById.mockResolvedValue(location);
      repository.update.mockRejectedValue(new Error('boom'));

      try {
        await service.update(location.id, dto);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to update StorageLocation | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('getLocationPositions', () => {
    const positions = [
      { itemId: 'item-1', sku: 'SKU-001', name: 'Widget', quantity: 70 },
      { itemId: 'item-2', sku: 'SKU-002', name: 'Gadget', quantity: 0 },
    ];

    it('returns the location with its positions when it exists', async () => {
      repository.findById.mockResolvedValue(location);
      positionRepository.getLocationPositions.mockResolvedValue(positions);

      await expect(service.getLocationPositions(location.id)).resolves.toEqual({
        location,
        items: positions,
      });
      expect(positionRepository.getLocationPositions).toHaveBeenCalledWith(
        location.id,
      );
    });

    it('throws a 404 (status preserved) when the location is not found', async () => {
      repository.findById.mockResolvedValue(null);

      try {
        await service.getLocationPositions('missing-id');
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to get StorageLocation positions | StorageLocation with id missing-id not found',
        );
      }
      expect(positionRepository.getLocationPositions).not.toHaveBeenCalled();
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findById.mockResolvedValue(location);
      positionRepository.getLocationPositions.mockRejectedValue(
        new Error('boom'),
      );

      try {
        await service.getLocationPositions(location.id);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to get StorageLocation positions | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });
});
