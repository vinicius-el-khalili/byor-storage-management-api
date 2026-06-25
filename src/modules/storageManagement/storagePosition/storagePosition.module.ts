import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageItemModule } from '../storageItem/storageItem.module';
import { StoragePositionRepository } from './storagePosition.repository';
import { StoragePositionService } from './storagePosition.service';
import { StoragePositionController } from './storagePosition.controller';

@Module({
  imports: [PrismaModule, StorageItemModule],
  controllers: [StoragePositionController],
  providers: [StoragePositionRepository, StoragePositionService],
  exports: [StoragePositionService],
})
export class StoragePositionModule {}
