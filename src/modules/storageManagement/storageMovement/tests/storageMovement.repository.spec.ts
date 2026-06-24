import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { StorageMovementRepository } from '../repositories/storageMovement.repository';
import { PrismaService } from '../../../prisma/prisma.service';

describe('StorageMovementRepository', () => {
  let repository: StorageMovementRepository;
  let prisma: {
    storageMovement: { aggregate: jest.Mock };
    $transaction: jest.Mock;
  };

  const ITEM_ID = '11111111-1111-1111-1111-111111111111';
  const LOCATION_ID = '22222222-2222-2222-2222-222222222222';

  beforeEach(() => {
    prisma = {
      storageMovement: { aggregate: jest.fn() },
      $transaction: jest.fn(),
    };
    repository = new StorageMovementRepository(
      prisma as unknown as PrismaService,
    );
  });

  describe('getItemPositionAtLocation', () => {
    it('returns the inbound total minus the outbound total', async () => {
      prisma.$transaction.mockResolvedValue([
        { _sum: { quantity: 100 } },
        { _sum: { quantity: 30 } },
      ]);

      await expect(
        repository.getItemPositionAtLocation(ITEM_ID, LOCATION_ID),
      ).resolves.toBe(70);
    });

    it('aggregates inbound by destination and outbound by origin', async () => {
      prisma.$transaction.mockResolvedValue([
        { _sum: { quantity: 0 } },
        { _sum: { quantity: 0 } },
      ]);

      await repository.getItemPositionAtLocation(ITEM_ID, LOCATION_ID);

      expect(prisma.storageMovement.aggregate).toHaveBeenNthCalledWith(1, {
        _sum: { quantity: true },
        where: { itemId: ITEM_ID, destinationLocationId: LOCATION_ID },
      });
      expect(prisma.storageMovement.aggregate).toHaveBeenNthCalledWith(2, {
        _sum: { quantity: true },
        where: { itemId: ITEM_ID, originLocationId: LOCATION_ID },
      });
    });

    it('treats missing sums (no movements) as zero', async () => {
      prisma.$transaction.mockResolvedValue([
        { _sum: { quantity: null } },
        { _sum: { quantity: null } },
      ]);

      await expect(
        repository.getItemPositionAtLocation(ITEM_ID, LOCATION_ID),
      ).resolves.toBe(0);
    });

    it('returns a negative position when more left than arrived', async () => {
      prisma.$transaction.mockResolvedValue([
        { _sum: { quantity: 30 } },
        { _sum: { quantity: 100 } },
      ]);

      await expect(
        repository.getItemPositionAtLocation(ITEM_ID, LOCATION_ID),
      ).resolves.toBe(-70);
    });

    it('maps database failures to an HttpException', async () => {
      jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      prisma.$transaction.mockRejectedValue(new Error('db down'));

      try {
        await repository.getItemPositionAtLocation(ITEM_ID, LOCATION_ID);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.FAILED_DEPENDENCY,
        );
      }
    });
  });
});
