import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ExampleService } from './services/example.service';
import { ExampleRepository } from './repositories/example.repository';
import { ExampleController } from './controllers/example.controller';

@Module({
  imports: [PrismaModule],
  controllers: [ExampleController],
  providers: [ExampleRepository, ExampleService],
  exports: [ExampleService],
})
export class ExampleModule {}
