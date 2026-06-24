import { HttpException, HttpStatus } from '@nestjs/common';
import { StorageMovement, StorageMovementType } from '@prisma/client';
import { StorageMovementService } from '../services/storageMovement.service';
import { StorageMovementRepository } from '../repositories/storageMovement.repository';
import { StoragePositionRepository } from '../../storagePosition/storagePosition.repository';

describe('StorageMovementService', () => {
  let service: StorageMovementService;
  let repository: {
    findAll: jest.Mock;
    findById: jest.Mock;
  };
  let positionRepository: {
    getItemPositionAtLocation: jest.Mock;
  };

  const ITEM_ID = '11111111-1111-1111-1111-111111111111';
  const LOCATION_ID = '22222222-2222-2222-2222-222222222222';

  const movement: StorageMovement = {
    id: '33333333-3333-3333-3333-333333333333',
    type: StorageMovementType.INBOUND,
    itemId: ITEM_ID,
    originLocationId: null,
    destinationLocationId: LOCATION_ID,
    quantity: 100,
    idempotencyKey: 'key-1',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      findById: jest.fn(),
    };
    positionRepository = {
      getItemPositionAtLocation: jest.fn(),
    };
    service = new StorageMovementService(
      repository as unknown as StorageMovementRepository,
      positionRepository as unknown as StoragePositionRepository,
    );
  });

  describe('findAll', () => {
    it('returns the movements from the repository', async () => {
      repository.findAll.mockResolvedValue([movement]);

      await expect(service.findAll()).resolves.toEqual([movement]);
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
          'Failed to find StorageMovements | db down',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('findById', () => {
    it('returns the movement when found', async () => {
      repository.findById.mockResolvedValue(movement);

      await expect(service.findById(movement.id)).resolves.toEqual(movement);
      expect(repository.findById).toHaveBeenCalledWith(movement.id);
    });

    it('throws a 404 (status preserved) when the movement is not found', async () => {
      repository.findById.mockResolvedValue(null);

      try {
        await service.findById('missing-id');
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageMovement | StorageMovement with id missing-id not found',
        );
      }
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findById.mockRejectedValue(new Error('boom'));

      try {
        await service.findById(movement.id);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to find StorageMovement | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('getItemPositionAtLocation', () => {
    it('returns the position from the position repository', async () => {
      positionRepository.getItemPositionAtLocation.mockResolvedValue(70);

      await expect(
        service.getItemPositionAtLocation(ITEM_ID, LOCATION_ID),
      ).resolves.toBe(70);
      expect(positionRepository.getItemPositionAtLocation).toHaveBeenCalledWith(
        ITEM_ID,
        LOCATION_ID,
      );
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      positionRepository.getItemPositionAtLocation.mockRejectedValue(
        new Error('boom'),
      );

      try {
        await service.getItemPositionAtLocation(ITEM_ID, LOCATION_ID);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to get item position at location | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });
});
