import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageItemModule } from '../storageItem/storageItem.module';
import { StorageLocationModule } from '../storageLocation/storageLocation.module';
import { StoragePositionRepository } from './storagePosition.repository';
import { StoragePositionService } from './storagePosition.service';
import { StoragePositionController } from './storagePosition.controller';

@Module({
  imports: [PrismaModule, StorageItemModule, StorageLocationModule],
  controllers: [StoragePositionController],
  providers: [StoragePositionRepository, StoragePositionService],
  exports: [StoragePositionService],
})
export class StoragePositionModule {}
