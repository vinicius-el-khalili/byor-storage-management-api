import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { ExampleService } from '../services/example.service';
import { CreateExampleRequestDto } from '../dtos/CreateExample.request.dto';
import { ExampleResponseDto } from '../dtos/Example.response.dto';

@Controller('examples')
export class ExampleController {
  constructor(private service: ExampleService) {}

  @Get()
  async findAll(): Promise<ExampleResponseDto[]> {
    const examples = await this.service.findAll();
    return examples.map((example) => new ExampleResponseDto(example));
  }

  @Post()
  async create(
    @Body() dto: CreateExampleRequestDto,
  ): Promise<ExampleResponseDto> {
    const example = await this.service.create(dto);
    return new ExampleResponseDto(example);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ExampleResponseDto> {
    const example = await this.service.findById(id);
    return new ExampleResponseDto(example);
  }
}
