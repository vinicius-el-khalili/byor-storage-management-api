import { Injectable, NotFoundException } from '@nestjs/common';
import { ExampleRepository } from '../repositories/example.repository';
import { CreateExampleRequestDto } from '../dtos/CreateExample.request.dto';
import { ExampleResponseDto } from '../dtos/Example.response.dto';

@Injectable()
export class ExampleService {
  constructor(private repository: ExampleRepository) {}

  async findAll(): Promise<ExampleResponseDto[]> {
    const examples = await this.repository.findAll();
    return examples.map((example) => new ExampleResponseDto(example));
  }

  async create(dto: CreateExampleRequestDto): Promise<ExampleResponseDto> {
    const example = await this.repository.create(dto);
    return new ExampleResponseDto(example);
  }

  async findById(id: number): Promise<ExampleResponseDto> {
    const example = await this.repository.findById(id);
    if (!example) {
      throw new NotFoundException(`Example with id ${id} not found`);
    }
    return new ExampleResponseDto(example);
  }
}
