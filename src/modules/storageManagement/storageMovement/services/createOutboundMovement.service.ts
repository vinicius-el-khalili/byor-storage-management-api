import { ConflictException, HttpStatus, Injectable } from '@nestjs/common';
import { StorageMovement, StorageMovementType } from '@prisma/client';
import { StorageMovementRepository } from '../repositories/storageMovement.repository';
import { StoragePositionRepository } from '../../storagePosition/storagePosition.repository';
import { rethrowAsHttpException } from '../../../common/rethrowAsHttpException/rethrowAsHttpException';
import { StorageLocationService } from '../../storageLocation/storageLocation.service';
import { StorageItemService } from '../../storageItem/storageItem.service';

interface CreateOutboundMovementInput {
  itemId: string;
  originLocationId: string;
  quantity: number;
  idempotencyKey: string;
}

@Injectable()
export class CreateOutboundMovementService {
  constructor(
    private readonly storageMovementRepository: StorageMovementRepository,
    private readonly storagePositionRepository: StoragePositionRepository,
    private readonly storageLocationService: StorageLocationService,
    private readonly storageItemService: StorageItemService,
  ) {}

  async create(args: CreateOutboundMovementInput): Promise<StorageMovement> {
    try {
      await this.validateOutboundMovement(args);
      return await this.storageMovementRepository.create({
        type: StorageMovementType.OUTBOUND,
        itemId: args.itemId,
        originLocationId: args.originLocationId,
        destinationLocationId: null,
        quantity: args.quantity,
        idempotencyKey: args.idempotencyKey,
      });
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to create outbound movement',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  private async validateOutboundMovement(args: CreateOutboundMovementInput) {
    try {
      await this.storageLocationService.findById(args.originLocationId);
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
      const itemPositionAtStorageLocation =
        await this.storagePositionRepository.getItemPositionAtLocation(
          args.itemId,
          args.originLocationId,
        );
      if (itemPositionAtStorageLocation < args.quantity) {
        throw new ConflictException(
          `Cannot remove ${args.quantity} unit(s) of item ${args.itemId} from location ${args.originLocationId}: only ${itemPositionAtStorageLocation} in stock`,
        );
      }
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to validate inbound movement',
        status: HttpStatus.BAD_REQUEST,
        preserveOriginalStatus: true,
      });
    }
  }
}
