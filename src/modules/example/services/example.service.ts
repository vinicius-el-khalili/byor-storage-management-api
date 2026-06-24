import { Injectable, NotFoundException } from '@nestjs/common';
import { Example } from '@prisma/client';
import { ExampleRepository } from '../repositories/example.repository';
import { CreateExampleRequestDto } from '../dtos/CreateExample.request.dto';

@Injectable()
export class ExampleService {
  constructor(private repository: ExampleRepository) {}

  async findAll(): Promise<Example[]> {
    return this.repository.findAll();
  }

  async create(dto: CreateExampleRequestDto): Promise<Example> {
    return this.repository.create(dto);
  }

  async findById(id: number): Promise<Example> {
    const example = await this.repository.findById(id);
    if (!example) {
      throw new NotFoundException(`Example with id ${id} not found`);
    }
    return example;
  }
}
