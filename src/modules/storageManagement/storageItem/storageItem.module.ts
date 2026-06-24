import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageItemRepository } from './storageItem.repository';
import { StorageItemService } from './storageItem.service';

@Module({
  imports: [PrismaModule],
  providers: [StorageItemRepository, StorageItemService],
  exports: [StorageItemService],
})
export class StorageItemModule {}
