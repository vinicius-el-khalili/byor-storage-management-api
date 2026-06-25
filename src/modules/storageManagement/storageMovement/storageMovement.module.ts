import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageItemModule } from '../storageItem/storageItem.module';
import { StorageLocationModule } from '../storageLocation/storageLocation.module';
import { StoragePositionModule } from '../storagePosition/storagePosition.module';
import { StorageMovementService } from './services/storageMovement.service';
import { CreateInboundMovementService } from './services/createInboundMovement.service';
import { CreateOutboundMovementService } from './services/createOutboundMovement.service';
import { CreateTransferMovementService } from './services/createTransferMovement.service';
import { StorageMovementRepository } from './repositories/storageMovement.repository';
import { StorageMovementController } from './storageMovement.controller';

@Module({
  imports: [
    PrismaModule,
    StorageItemModule,
    StorageLocationModule,
    StoragePositionModule,
  ],
  controllers: [StorageMovementController],
  providers: [
    StorageMovementService,
    CreateInboundMovementService,
    CreateOutboundMovementService,
    CreateTransferMovementService,
    StorageMovementRepository,
  ],
  exports: [StorageMovementService, StorageMovementRepository],
})
export class StorageMovementModule {}
