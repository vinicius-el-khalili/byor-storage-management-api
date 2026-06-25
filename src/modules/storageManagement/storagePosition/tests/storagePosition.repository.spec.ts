import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { StoragePositionRepository } from '../storagePosition.repository';
import { PrismaService } from '../../../prisma/prisma.service';

describe('StoragePositionRepository', () => {
  let repository: StoragePositionRepository;
  let prisma: {
    storageItem: { findMany: jest.Mock };
    storageLocation: { findMany: jest.Mock };
    storageMovement: { aggregate: jest.Mock; groupBy: jest.Mock };
    $transaction: jest.Mock;
  };

  const ITEM_ID = '11111111-1111-1111-1111-111111111111';
  const LOCATION_ID = '22222222-2222-2222-2222-222222222222';

  beforeEach(() => {
    prisma = {
      storageItem: { findMany: jest.fn() },
      storageLocation: { findMany: jest.fn() },
      storageMovement: { aggregate: jest.fn(), groupBy: jest.fn() },
      $transaction: jest.fn(),
    };
    repository = new StoragePositionRepository(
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

    it('treats missing sums (no movements) as zero', async () => {
      prisma.$transaction.mockResolvedValue([
        { _sum: { quantity: null } },
        { _sum: { quantity: null } },
      ]);

      await expect(
        repository.getItemPositionAtLocation(ITEM_ID, LOCATION_ID),
      ).resolves.toBe(0);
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

  describe('getLocationPositions', () => {
    const items = [
      { id: 'item-1', sku: 'SKU-001', name: 'Widget' },
      { id: 'item-2', sku: 'SKU-002', name: 'Gadget' },
      { id: 'item-3', sku: 'SKU-003', name: 'Gizmo' },
    ];

    it('returns every item with its net quantity, including zero positions', async () => {
      prisma.$transaction.mockResolvedValue([
        items,
        [
          { itemId: 'item-1', _sum: { quantity: 100 } },
          { itemId: 'item-2', _sum: { quantity: 50 } },
        ],
        [{ itemId: 'item-1', _sum: { quantity: 30 } }],
      ]);

      await expect(
        repository.getLocationPositions(LOCATION_ID),
      ).resolves.toEqual([
        { itemId: 'item-1', sku: 'SKU-001', name: 'Widget', quantity: 70 },
        { itemId: 'item-2', sku: 'SKU-002', name: 'Gadget', quantity: 50 },
        { itemId: 'item-3', sku: 'SKU-003', name: 'Gizmo', quantity: 0 },
      ]);
    });

    it('maps database failures to an HttpException', async () => {
      jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      prisma.$transaction.mockRejectedValue(new Error('db down'));

      try {
        await repository.getLocationPositions(LOCATION_ID);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.FAILED_DEPENDENCY,
        );
      }
    });
  });

  describe('getItemPositions', () => {
    const locations = [
      { id: 'loc-1', code: 'WH-001', name: 'Main Warehouse' },
      { id: 'loc-2', code: 'STORE-001', name: 'Storefront' },
      { id: 'loc-3', code: 'WH-002', name: 'Secondary Warehouse' },
    ];

    it('returns the item net quantity at every location, including zero positions', async () => {
      prisma.$transaction.mockResolvedValue([
        locations,
        [
          { destinationLocationId: 'loc-1', _sum: { quantity: 100 } },
          { destinationLocationId: 'loc-2', _sum: { quantity: 30 } },
        ],
        [{ originLocationId: 'loc-1', _sum: { quantity: 30 } }],
      ]);

      await expect(repository.getItemPositions(ITEM_ID)).resolves.toEqual([
        {
          locationId: 'loc-1',
          code: 'WH-001',
          name: 'Main Warehouse',
          quantity: 70,
        },
        {
          locationId: 'loc-2',
          code: 'STORE-001',
          name: 'Storefront',
          quantity: 30,
        },
        {
          locationId: 'loc-3',
          code: 'WH-002',
          name: 'Secondary Warehouse',
          quantity: 0,
        },
      ]);
    });

    it('maps database failures to an HttpException', async () => {
      jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      prisma.$transaction.mockRejectedValue(new Error('db down'));

      try {
        await repository.getItemPositions(ITEM_ID);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.FAILED_DEPENDENCY,
        );
      }
    });
  });

  describe('getAllItemPositions', () => {
    const items = [
      { id: 'item-1', sku: 'SKU-001', name: 'Widget' },
      { id: 'item-2', sku: 'SKU-002', name: 'Gadget' },
    ];
    const locations = [
      { id: 'loc-1', code: 'WH-001', name: 'Main Warehouse' },
      { id: 'loc-2', code: 'STORE-001', name: 'Storefront' },
    ];

    it('returns every item with its quantity at every location, including zeros', async () => {
      prisma.$transaction.mockResolvedValue([
        items,
        locations,
        [
          {
            itemId: 'item-1',
            destinationLocationId: 'loc-1',
            _sum: { quantity: 100 },
          },
          {
            itemId: 'item-1',
            destinationLocationId: 'loc-2',
            _sum: { quantity: 30 },
          },
          {
            itemId: 'item-2',
            destinationLocationId: 'loc-1',
            _sum: { quantity: 50 },
          },
        ],
        [
          {
            itemId: 'item-1',
            originLocationId: 'loc-1',
            _sum: { quantity: 30 },
          },
        ],
      ]);

      await expect(repository.getAllItemPositions()).resolves.toEqual([
        {
          item: items[0],
          locations: [
            {
              locationId: 'loc-1',
              code: 'WH-001',
              name: 'Main Warehouse',
              quantity: 70,
            },
            {
              locationId: 'loc-2',
              code: 'STORE-001',
              name: 'Storefront',
              quantity: 30,
            },
          ],
        },
        {
          item: items[1],
          locations: [
            {
              locationId: 'loc-1',
              code: 'WH-001',
              name: 'Main Warehouse',
              quantity: 50,
            },
            {
              locationId: 'loc-2',
              code: 'STORE-001',
              name: 'Storefront',
              quantity: 0,
            },
          ],
        },
      ]);
    });

    it('maps database failures to an HttpException', async () => {
      jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      prisma.$transaction.mockRejectedValue(new Error('db down'));

      try {
        await repository.getAllItemPositions();
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.FAILED_DEPENDENCY,
        );
      }
    });
  });

  describe('getAllLocationPositions', () => {
    const items = [
      { id: 'item-1', sku: 'SKU-001', name: 'Widget' },
      { id: 'item-2', sku: 'SKU-002', name: 'Gadget' },
    ];
    const locations = [
      { id: 'loc-1', code: 'WH-001', name: 'Main Warehouse' },
      { id: 'loc-2', code: 'STORE-001', name: 'Storefront' },
    ];

    it('returns every location with each item quantity, including zeros', async () => {
      prisma.$transaction.mockResolvedValue([
        items,
        locations,
        [
          {
            itemId: 'item-1',
            destinationLocationId: 'loc-1',
            _sum: { quantity: 100 },
          },
          {
            itemId: 'item-1',
            destinationLocationId: 'loc-2',
            _sum: { quantity: 30 },
          },
          {
            itemId: 'item-2',
            destinationLocationId: 'loc-1',
            _sum: { quantity: 50 },
          },
        ],
        [
          {
            itemId: 'item-1',
            originLocationId: 'loc-1',
            _sum: { quantity: 30 },
          },
        ],
      ]);

      await expect(repository.getAllLocationPositions()).resolves.toEqual([
        {
          location: locations[0],
          items: [
            { itemId: 'item-1', sku: 'SKU-001', name: 'Widget', quantity: 70 },
            { itemId: 'item-2', sku: 'SKU-002', name: 'Gadget', quantity: 50 },
          ],
        },
        {
          location: locations[1],
          items: [
            { itemId: 'item-1', sku: 'SKU-001', name: 'Widget', quantity: 30 },
            { itemId: 'item-2', sku: 'SKU-002', name: 'Gadget', quantity: 0 },
          ],
        },
      ]);
    });

    it('maps database failures to an HttpException', async () => {
      jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      prisma.$transaction.mockRejectedValue(new Error('db down'));

      try {
        await repository.getAllLocationPositions();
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
