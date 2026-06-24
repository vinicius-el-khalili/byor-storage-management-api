import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageLocationRepository } from './storageLocation.repository';
import { StorageLocationService } from './storageLocation.service';

@Module({
  imports: [PrismaModule],
  providers: [StorageLocationRepository, StorageLocationService],
  exports: [StorageLocationService],
})
export class StorageLocationModule {}
