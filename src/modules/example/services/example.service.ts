import { HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { Example } from '@prisma/client';
import { ExampleRepository } from '../repositories/example.repository';
import { CreateExampleRequestDto } from '../dtos/CreateExample.request.dto';
import { rethrowAsHttpException } from '../../common/rethrowAsHttpException/rethrowAsHttpException';

@Injectable()
export class ExampleService {
  constructor(private repository: ExampleRepository) {}

  async findAll(): Promise<Example[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find Examples',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async create(dto: CreateExampleRequestDto): Promise<Example> {
    try {
      return await this.repository.create(dto);
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to create Example',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  async findById(id: number): Promise<Example> {
    try {
      const example = await this.repository.findById(id);
      if (!example) {
        throw new NotFoundException(`Example with id ${id} not found`);
      }
      return example;
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to find Example',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }
}
