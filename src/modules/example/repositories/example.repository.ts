import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Example } from '@prisma/client';
import { CreateExampleRequestDto } from '../dtos/CreateExample.request.dto';
import { handlePrismaError } from '../../prisma/prisma.errors';

@Injectable()
export class ExampleRepository {
  entityName: string = 'Example';
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<Example[]> {
    try {
      return await this.prisma.example.findMany();
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async create(data: CreateExampleRequestDto): Promise<Example> {
    try {
      return await this.prisma.example.create({ data });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }

  async findById(id: number): Promise<Example | null> {
    try {
      return await this.prisma.example.findUnique({ where: { id } });
    } catch (error) {
      handlePrismaError(error, this.entityName);
    }
  }
}
