import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageLocationRepository } from './storageLocation.repository';

@Module({
  imports: [PrismaModule],
  providers: [StorageLocationRepository],
  exports: [StorageLocationRepository],
})
export class StorageLocationModule {}
