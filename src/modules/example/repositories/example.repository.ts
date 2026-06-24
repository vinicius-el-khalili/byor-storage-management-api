import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Example } from '@prisma/client';
import { CreateExampleRequestDto } from '../dtos/CreateExample.request.dto';

@Injectable()
export class ExampleRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(): Promise<Example[]> {
    return this.prisma.example.findMany();
  }

  async create(data: CreateExampleRequestDto): Promise<Example> {
    return this.prisma.example.create({ data });
  }

  async findById(id: number): Promise<Example | null> {
    return this.prisma.example.findUnique({ where: { id } });
  }
}
