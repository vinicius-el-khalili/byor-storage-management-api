import { HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { StorageMovement, StorageMovementType } from '@prisma/client';
import { CreateOutboundMovementService } from '../services/createOutboundMovement.service';
import { StorageMovementRepository } from '../repositories/storageMovement.repository';
import { StoragePositionService } from '../../storagePosition/storagePosition.service';
import { StorageLocationService } from '../../storageLocation/storageLocation.service';
import { StorageItemService } from '../../storageItem/storageItem.service';

describe('CreateOutboundMovementService', () => {
  let service: CreateOutboundMovementService;
  let repository: {
    create: jest.Mock;
    findByIdempotencyKey: jest.Mock;
  };
  let positionService: { getItemPositionAtLocation: jest.Mock };
  let locationService: { findById: jest.Mock };
  let itemService: { findById: jest.Mock };

  const ITEM_ID = '11111111-1111-1111-1111-111111111111';
  const LOCATION_ID = '22222222-2222-2222-2222-222222222222';

  const input = {
    itemId: ITEM_ID,
    originLocationId: LOCATION_ID,
    quantity: 10,
    idempotencyKey: 'key-1',
  };

  const movement: StorageMovement = {
    id: '33333333-3333-3333-3333-333333333333',
    type: StorageMovementType.OUTBOUND,
    itemId: ITEM_ID,
    originLocationId: LOCATION_ID,
    destinationLocationId: null,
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
    positionService = { getItemPositionAtLocation: jest.fn() };
    locationService = { findById: jest.fn() };
    itemService = { findById: jest.fn() };
    service = new CreateOutboundMovementService(
      repository as unknown as StorageMovementRepository,
      positionService as unknown as StoragePositionService,
      locationService as unknown as StorageLocationService,
      itemService as unknown as StorageItemService,
    );
  });

  it('creates an OUTBOUND movement when the origin holds enough stock and the key is new', async () => {
    locationService.findById.mockResolvedValue({});
    itemService.findById.mockResolvedValue({});
    repository.findByIdempotencyKey.mockResolvedValue(null);
    positionService.getItemPositionAtLocation.mockResolvedValue(50);
    repository.create.mockResolvedValue(movement);

    await expect(service.create(input)).resolves.toEqual(movement);
    expect(repository.create).toHaveBeenCalledWith({
      type: StorageMovementType.OUTBOUND,
      itemId: ITEM_ID,
      originLocationId: LOCATION_ID,
      destinationLocationId: null,
      quantity: 10,
      idempotencyKey: 'key-1',
    });
  });

  it('does not create the movement when the origin location is not found', async () => {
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
        `Failed to create outbound movement | Failed to validate outbound movement | StorageLocation with id ${LOCATION_ID} not found`,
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
        `Failed to create outbound movement | Failed to validate outbound movement | StorageItem with id ${ITEM_ID} not found`,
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
        'Failed to create outbound movement | Failed to validate outbound movement | A storageMovement with idempotencyKey key-1 already exists',
      );
    }
    expect(positionService.getItemPositionAtLocation).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rejects with a 409 when the origin does not hold enough stock', async () => {
    locationService.findById.mockResolvedValue({});
    itemService.findById.mockResolvedValue({});
    repository.findByIdempotencyKey.mockResolvedValue(null);
    positionService.getItemPositionAtLocation.mockResolvedValue(5);

    try {
      await service.create(input);
      fail('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(HttpException);
      expect((e as HttpException).getStatus()).toBe(HttpStatus.CONFLICT);
      expect((e as HttpException).message).toBe(
        `Failed to create outbound movement | Failed to validate outbound movement | Cannot remove 10 unit(s) of item ${ITEM_ID} from location ${LOCATION_ID}: only 5 in stock`,
      );
    }
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('rethrows repository create failures with context', async () => {
    locationService.findById.mockResolvedValue({});
    itemService.findById.mockResolvedValue({});
    repository.findByIdempotencyKey.mockResolvedValue(null);
    positionService.getItemPositionAtLocation.mockResolvedValue(50);
    repository.create.mockRejectedValue(new Error('db down'));

    try {
      await service.create(input);
      fail('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(HttpException);
      expect((e as HttpException).message).toBe(
        'Failed to create outbound movement | db down',
      );
      expect((e as HttpException).getStatus()).toBe(
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  });
});
