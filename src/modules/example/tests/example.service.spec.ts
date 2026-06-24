import { HttpException, HttpStatus } from '@nestjs/common';
import { Example } from '@prisma/client';
import { ExampleService } from '../services/example.service';
import { ExampleRepository } from '../repositories/example.repository';
import { CreateExampleRequestDto } from '../dtos/CreateExample.request.dto';

describe('ExampleService', () => {
  let service: ExampleService;
  let repository: {
    findAll: jest.Mock;
    create: jest.Mock;
    findById: jest.Mock;
  };

  const example: Example = {
    id: 1,
    name: 'Alice',
    email: 'alice@example.com',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  beforeEach(() => {
    repository = {
      findAll: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
    };
    service = new ExampleService(repository as unknown as ExampleRepository);
  });

  describe('findAll', () => {
    it('returns the examples from the repository', async () => {
      repository.findAll.mockResolvedValue([example]);

      await expect(service.findAll()).resolves.toEqual([example]);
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
          'Failed to find Examples | db down',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });

  describe('create', () => {
    const dto: CreateExampleRequestDto = {
      name: 'Alice',
      email: 'alice@example.com',
    };

    it('delegates to the repository and returns the created example', async () => {
      repository.create.mockResolvedValue(example);

      await expect(service.create(dto)).resolves.toEqual(example);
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
          'Failed to create Example | unique constraint',
        );
      }
    });
  });

  describe('findById', () => {
    it('returns the example when found', async () => {
      repository.findById.mockResolvedValue(example);

      await expect(service.findById(1)).resolves.toEqual(example);
      expect(repository.findById).toHaveBeenCalledWith(1);
    });

    it('throws a 404 (status preserved) when the example is not found', async () => {
      repository.findById.mockResolvedValue(null);

      try {
        await service.findById(99);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
        expect((e as HttpException).message).toBe(
          'Failed to find Example | Example with id 99 not found',
        );
      }
    });

    it('rethrows repository failures as an HttpException with context', async () => {
      repository.findById.mockRejectedValue(new Error('boom'));

      try {
        await service.findById(1);
        fail('should have thrown');
      } catch (e) {
        expect(e).toBeInstanceOf(HttpException);
        expect((e as HttpException).message).toBe(
          'Failed to find Example | boom',
        );
        expect((e as HttpException).getStatus()).toBe(
          HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
    });
  });
});
