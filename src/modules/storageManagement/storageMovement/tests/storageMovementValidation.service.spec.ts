import { BadRequestException } from '@nestjs/common';
import { StorageMovementType } from '@prisma/client';
import { StorageMovementValidationService } from '../services/storageMovementValidation.service';
import { CreateStorageMovementRequestDto } from '../dtos/CreateStorageMovement.request.dto';

describe('StorageMovementValidationService', () => {
  let service: StorageMovementValidationService;

  const ITEM_ID = '11111111-1111-1111-1111-111111111111';
  const LOCATION_A = '22222222-2222-2222-2222-222222222222';
  const LOCATION_B = '33333333-3333-3333-3333-333333333333';

  const build = (
    overrides: Partial<CreateStorageMovementRequestDto>,
  ): CreateStorageMovementRequestDto => ({
    type: StorageMovementType.INBOUND,
    itemId: ITEM_ID,
    quantity: 10,
    idempotencyKey: 'key-1',
    ...overrides,
  });

  beforeEach(() => {
    service = new StorageMovementValidationService();
  });

  describe('INBOUND', () => {
    it('accepts a destination without an origin', () => {
      const dto = build({
        type: StorageMovementType.INBOUND,
        destinationLocationId: LOCATION_A,
      });

      expect(() => service.validateMovementTypeCoherence(dto)).not.toThrow();
    });

    it('rejects when an origin is provided', () => {
      const dto = build({
        type: StorageMovementType.INBOUND,
        originLocationId: LOCATION_A,
        destinationLocationId: LOCATION_B,
      });

      expect(() => service.validateMovementTypeCoherence(dto)).toThrow(
        new BadRequestException(
          'INBOUND movement must not have an origin location',
        ),
      );
    });

    it('rejects when a destination is missing', () => {
      const dto = build({ type: StorageMovementType.INBOUND });

      expect(() => service.validateMovementTypeCoherence(dto)).toThrow(
        new BadRequestException(
          'INBOUND movement requires a destination location',
        ),
      );
    });
  });

  describe('OUTBOUND', () => {
    it('accepts an origin without a destination', () => {
      const dto = build({
        type: StorageMovementType.OUTBOUND,
        originLocationId: LOCATION_A,
      });

      expect(() => service.validateMovementTypeCoherence(dto)).not.toThrow();
    });

    it('rejects when an origin is missing', () => {
      const dto = build({ type: StorageMovementType.OUTBOUND });

      expect(() => service.validateMovementTypeCoherence(dto)).toThrow(
        new BadRequestException(
          'OUTBOUND movement requires an origin location',
        ),
      );
    });

    it('rejects when a destination is provided', () => {
      const dto = build({
        type: StorageMovementType.OUTBOUND,
        originLocationId: LOCATION_A,
        destinationLocationId: LOCATION_B,
      });

      expect(() => service.validateMovementTypeCoherence(dto)).toThrow(
        new BadRequestException(
          'OUTBOUND movement must not have a destination location',
        ),
      );
    });
  });

  describe('TRANSFER', () => {
    it('accepts a distinct origin and destination', () => {
      const dto = build({
        type: StorageMovementType.TRANSFER,
        originLocationId: LOCATION_A,
        destinationLocationId: LOCATION_B,
      });

      expect(() => service.validateMovementTypeCoherence(dto)).not.toThrow();
    });

    it('rejects when an origin is missing', () => {
      const dto = build({
        type: StorageMovementType.TRANSFER,
        destinationLocationId: LOCATION_B,
      });

      expect(() => service.validateMovementTypeCoherence(dto)).toThrow(
        new BadRequestException(
          'TRANSFER movement requires an origin location',
        ),
      );
    });

    it('rejects when a destination is missing', () => {
      const dto = build({
        type: StorageMovementType.TRANSFER,
        originLocationId: LOCATION_A,
      });

      expect(() => service.validateMovementTypeCoherence(dto)).toThrow(
        new BadRequestException(
          'TRANSFER movement requires a destination location',
        ),
      );
    });

    it('rejects when origin and destination are the same', () => {
      const dto = build({
        type: StorageMovementType.TRANSFER,
        originLocationId: LOCATION_A,
        destinationLocationId: LOCATION_A,
      });

      expect(() => service.validateMovementTypeCoherence(dto)).toThrow(
        new BadRequestException(
          'TRANSFER movement origin and destination must differ',
        ),
      );
    });
  });
});
