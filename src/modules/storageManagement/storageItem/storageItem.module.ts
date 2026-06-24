import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageItemRepository } from './storageItem.repository';
import { StorageItemService } from './storageItem.service';
import { StorageItemController } from './storageItem.controller';

@Module({
  imports: [PrismaModule],
  controllers: [StorageItemController],
  providers: [StorageItemRepository, StorageItemService],
  exports: [StorageItemService],
})
export class StorageItemModule {}
