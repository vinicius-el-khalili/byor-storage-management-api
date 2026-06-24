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
    return this.service.findAll();
  }

  @Post()
  async create(
    @Body() dto: CreateExampleRequestDto,
  ): Promise<ExampleResponseDto> {
    return this.service.create(dto);
  }

  @Get(':id')
  async findById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ExampleResponseDto> {
    return this.service.findById(id);
  }
}
