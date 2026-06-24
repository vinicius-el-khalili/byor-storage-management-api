import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageItemRepository } from './storageItem.repository';

@Module({
  imports: [PrismaModule],
  providers: [StorageItemRepository],
  exports: [StorageItemRepository],
})
export class StorageItemModule {}
