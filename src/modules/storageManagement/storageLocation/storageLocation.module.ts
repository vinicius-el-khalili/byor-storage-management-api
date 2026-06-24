import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StoragePositionModule } from '../storagePosition/storagePosition.module';
import { StorageLocationRepository } from './storageLocation.repository';
import { StorageLocationService } from './storageLocation.service';
import { StorageLocationController } from './storageLocation.controller';

@Module({
  imports: [PrismaModule, StoragePositionModule],
  controllers: [StorageLocationController],
  providers: [StorageLocationRepository, StorageLocationService],
  exports: [StorageLocationService],
})
export class StorageLocationModule {}
