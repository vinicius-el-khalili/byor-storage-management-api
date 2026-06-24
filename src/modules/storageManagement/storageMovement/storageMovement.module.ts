import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageMovementValidationService } from './services/storageMovementValidation.service';
import { StorageMovementService } from './services/storageMovement.service';
import { StorageMovementRepository } from './repositories/storageMovement.repository';
import { StorageMovementController } from './storageMovement.controller';

@Module({
  imports: [PrismaModule],
  controllers: [StorageMovementController],
  providers: [
    StorageMovementValidationService,
    StorageMovementService,
    StorageMovementRepository,
  ],
  exports: [
    StorageMovementValidationService,
    StorageMovementService,
    StorageMovementRepository,
  ],
})
export class StorageMovementModule {}
