import { ConflictException, HttpStatus, Injectable } from '@nestjs/common';
import { StorageMovement, StorageMovementType } from '@prisma/client';
import { StorageMovementRepository } from '../repositories/storageMovement.repository';
import { rethrowAsHttpException } from '../../../common/rethrowAsHttpException/rethrowAsHttpException';
import { StorageLocationService } from '../../storageLocation/storageLocation.service';
import { StorageItemService } from '../../storageItem/storageItem.service';

interface CreateInboundMovementInput {
  itemId: string;
  destinationLocationId: string;
  quantity: number;
  idempotencyKey: string;
}

@Injectable()
export class CreateInboundMovementService {
  constructor(
    private readonly storageMovementRepository: StorageMovementRepository,
    private readonly storageLocationService: StorageLocationService,
    private readonly storageItemService: StorageItemService,
  ) {}

  async create(args: CreateInboundMovementInput): Promise<StorageMovement> {
    try {
      await this.validateInboundMovement(args);
      return await this.storageMovementRepository.create({
        type: StorageMovementType.INBOUND,
        itemId: args.itemId,
        originLocationId: null,
        destinationLocationId: args.destinationLocationId,
        quantity: args.quantity,
        idempotencyKey: args.idempotencyKey,
      });
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to create inbound movement',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  private async validateInboundMovement(args: CreateInboundMovementInput) {
    try {
      await this.storageLocationService.findById(args.destinationLocationId);
      await this.storageItemService.findById(args.itemId);
      if (
        await this.storageMovementRepository.findByIdempotencyKey(
          args.idempotencyKey,
        )
      ) {
        throw new ConflictException(
          `A storageMovement with idempotencyKey ${args.idempotencyKey} already exists`,
        );
      }
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to validate INBOUND movement',
        status: HttpStatus.BAD_REQUEST,
        preserveOriginalStatus: true,
      });
    }
  }
}
