import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageMovementValidationService } from './services/storageMovementValidation.service';
import { StorageMovementRepository } from './repositories/storageMovement.repository';

@Module({
  imports: [PrismaModule],
  providers: [StorageMovementValidationService, StorageMovementRepository],
  exports: [StorageMovementValidationService, StorageMovementRepository],
})
export class StorageMovementModule {}
