import { BadRequestException, Injectable } from '@nestjs/common';
import { StorageMovementType } from '@prisma/client';
import { CreateStorageMovementRequestDto } from '../dtos/CreateStorageMovement.request.dto';

@Injectable()
export class StorageMovementValidationService {
  validateMovementTypeCoherence(dto: CreateStorageMovementRequestDto): void {
    const { type, originLocationId, destinationLocationId } = dto;
    const hasOrigin = originLocationId != null;
    const hasDestination = destinationLocationId != null;

    switch (type) {
      case StorageMovementType.INBOUND:
        if (hasOrigin) {
          throw new BadRequestException(
            'INBOUND movement must not have an origin location',
          );
        }
        if (!hasDestination) {
          throw new BadRequestException(
            'INBOUND movement requires a destination location',
          );
        }
        break;

      case StorageMovementType.OUTBOUND:
        if (!hasOrigin) {
          throw new BadRequestException(
            'OUTBOUND movement requires an origin location',
          );
        }
        if (hasDestination) {
          throw new BadRequestException(
            'OUTBOUND movement must not have a destination location',
          );
        }
        break;

      case StorageMovementType.TRANSFER:
        if (!hasOrigin) {
          throw new BadRequestException(
            'TRANSFER movement requires an origin location',
          );
        }
        if (!hasDestination) {
          throw new BadRequestException(
            'TRANSFER movement requires a destination location',
          );
        }
        if (originLocationId === destinationLocationId) {
          throw new BadRequestException(
            'TRANSFER movement origin and destination must differ',
          );
        }
        break;
    }
  }
}
