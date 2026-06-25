import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StoragePositionRepository } from './storagePosition.repository';
import { StoragePositionService } from './storagePosition.service';

@Module({
  imports: [PrismaModule],
  providers: [StoragePositionRepository, StoragePositionService],
  exports: [StoragePositionService],
})
export class StoragePositionModule {}
