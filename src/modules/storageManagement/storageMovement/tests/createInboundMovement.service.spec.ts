import { HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { StorageMovement, StorageMovementType } from '@prisma/client';
import { CreateInboundMovementService } from '../services/createInboundMovement.service';
import { StorageMovementRepository } from '../repositories/storageMovement.repository';
import { StorageLocationService } from '../../storageLocation/storageLocation.service';
import { StorageItemService } from '../../storageItem/storageItem.service';

describe('CreateInboundMovementService', () => {
  let service: CreateInboundMovementService;
  let repository: {
    create: jest.Mock;
    findByIdempotencyKey: jest.Mock;
  };
  let locationService: { findById: jest.Mock };
  let itemService: { findById: jest.Mock };

  const ITEM_ID = '11111111-1111-1111-1111-111111111111';
  const LOCATION_ID = '22222222-2222-2222-2222-222222222222';

  const input = {
    itemId: ITEM_ID,
    destinationLocationId: LOCATION_ID,
    quantity: 10,
    idempotencyKey: 'key-1',
  };

  const movement: StorageMovement = {
    id: '33333333-3333-3333-3333-333333333333',
    type: StorageMovementType.INBOUND,
    itemId: ITEM_ID,
    originLocationId: null,
    destinationLocationId: LOCATION_ID,
    quantity: 10,
    idempotencyKey: 'key-1',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(() => {
    repository = {
      create: jest.fn(),
      findByIdempotencyKey: jest.fn(),
    };
    locationService = { findById: jest.fn() };
    itemService = { findById: jest.fn() };
    service = new CreateInboundMovementService(
      repository as unknown as StorageMovementRepository,
      locationService as unknown as StorageLocationService,
      itemService as unknown as StorageItemService,
    );
  });

  it('creates an INBOUND movement when the location and item exist and the key is new', async () => {
    locationService.findById.mockResolvedValue({});
    itemService.findById.mockResolvedValue({});
    repository.findByIdempotencyKey.mockResolvedValue(null);
    repository.create.mockResolvedValue(movement);

    await expect(service.create(input)).resolves.toEqual(movement);
    expect(repository.create).toHaveBeenCalledWith({
      type: StorageMovementType.INBOUND,
      itemId: ITEM_ID,
      originLocationId: null,
      destinationLocationId: LOCATION_ID,
      quantity: 10,
      idempotencyKey: 'key-1',
    });
  });

  it('does not create the movement when the destination location is not found', async () => {
    locationService.findById.mockRejectedValue(
      new NotFoundException(`StorageLocation with id ${LOCATION_ID} not found`),
    );

    try {
      await service.create(input);
      fail('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(HttpException);
      expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
      expect((e as HttpException).message).toBe(
        `Failed to create inbound movement | Failed to validate INBOUND movement | StorageLocation with id ${LOCATION_ID} not found`,
      );
    }
    expect(itemService.findById).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('does not create the movement when the item is not found', async () => {
    locationService.findById.mockResolvedValue({});
    itemService.findById.mockRejectedValue(
      new NotFoundException(`StorageItem with id ${ITEM_ID} not found`),
    );

    try {
      await service.create(input);
      fail('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(HttpException);
      expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
      expect((e as HttpException).message).toBe(
        `Failed to create inbound movement | Failed to validate INBOUND movement | StorageItem with id ${ITEM_ID} not found`,
      );
    }
    expect(repository.findByIdempotencyKey).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rejects with a 409 when the idempotency key already exists', async () => {
    locationService.findById.mockResolvedValue({});
    itemService.findById.mockResolvedValue({});
    repository.findByIdempotencyKey.mockResolvedValue(movement);

    try {
      await service.create(input);
      fail('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(HttpException);
      expect((e as HttpException).getStatus()).toBe(HttpStatus.CONFLICT);
      expect((e as HttpException).message).toBe(
        'Failed to create inbound movement | Failed to validate INBOUND movement | A storageMovement with idempotencyKey key-1 already exists',
      );
    }
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rethrows repository create failures with context', async () => {
    locationService.findById.mockResolvedValue({});
    itemService.findById.mockResolvedValue({});
    repository.findByIdempotencyKey.mockResolvedValue(null);
    repository.create.mockRejectedValue(new Error('db down'));

    try {
      await service.create(input);
      fail('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(HttpException);
      expect((e as HttpException).message).toBe(
        'Failed to create inbound movement | db down',
      );
      expect((e as HttpException).getStatus()).toBe(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  });
});
