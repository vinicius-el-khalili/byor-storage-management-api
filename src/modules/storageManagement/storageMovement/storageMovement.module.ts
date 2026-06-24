import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { StorageMovementValidationService } from './services/storageMovementValidation.service';

@Module({
  imports: [PrismaModule],
  providers: [StorageMovementValidationService],
  exports: [StorageMovementValidationService],
})
export class StorageMovementModule {}
