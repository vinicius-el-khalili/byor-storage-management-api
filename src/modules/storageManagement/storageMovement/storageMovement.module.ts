import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageItemModule } from '../storageItem/storageItem.module';
import { StorageLocationModule } from '../storageLocation/storageLocation.module';
import { StoragePositionModule } from '../storagePosition/storagePosition.module';
import { StorageMovementValidationService } from './services/storageMovementValidation.service';
import { StorageMovementService } from './services/storageMovement.service';
import { CreateInboundMovementService } from './services/createInboundMovement.service';
import { CreateOutboundMovementService } from './services/createOutboundMovement.service';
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
    StorageMovementValidationService,
    StorageMovementService,
    CreateInboundMovementService,
    CreateOutboundMovementService,
    StorageMovementRepository,
  ],
  exports: [
    StorageMovementValidationService,
    StorageMovementService,
    StorageMovementRepository,
  ],
})
export class StorageMovementModule {}
