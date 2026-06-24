import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StoragePositionRepository } from './storagePosition.repository';

@Module({
  imports: [PrismaModule],
  providers: [StoragePositionRepository],
  exports: [StoragePositionRepository],
})
export class StoragePositionModule {}
