import {
  BadRequestException,
  ConflictException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { StorageMovement, StorageMovementType } from '@prisma/client';
import { StorageMovementRepository } from '../repositories/storageMovement.repository';
import { StoragePositionService } from '../../storagePosition/storagePosition.service';
import { rethrowAsHttpException } from '../../../common/rethrowAsHttpException/rethrowAsHttpException';
import { StorageLocationService } from '../../storageLocation/storageLocation.service';
import { StorageItemService } from '../../storageItem/storageItem.service';

interface CreateTransferMovementInput {
  itemId: string;
  originLocationId: string;
  destinationLocationId: string;
  quantity: number;
  idempotencyKey: string;
}

@Injectable()
export class CreateTransferMovementService {
  constructor(
    private readonly storageMovementRepository: StorageMovementRepository,
    private readonly storagePositionService: StoragePositionService,
    private readonly storageLocationService: StorageLocationService,
    private readonly storageItemService: StorageItemService,
  ) {}

  async create(args: CreateTransferMovementInput): Promise<StorageMovement> {
    try {
      await this.validateTransferMovement(args);
      return await this.storageMovementRepository.create({
        type: StorageMovementType.TRANSFER,
        itemId: args.itemId,
        originLocationId: args.originLocationId,
        destinationLocationId: args.destinationLocationId,
        quantity: args.quantity,
        idempotencyKey: args.idempotencyKey,
      });
    } catch (error) {
      rethrowAsHttpException({
        error,
        message: 'Failed to create transfer movement',
        status: HttpStatus.FAILED_DEPENDENCY,
        preserveOriginalStatus: true,
      });
    }
  }

  private async validateTransferMovement(args: CreateTransferMovementInput) {
    try {
      if (args.originLocationId === args.destinationLocationId) {
        throw new BadRequestException(
          'transfer movement origin and destination must differ',
        );
      }
      await this.storageLocationService.findById(args.originLocationId);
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
      const itemPositionAtStorageLocation =
        await this.storagePositionService.getItemPositionAtLocation(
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
        message: 'Failed to validate transfer movement',
        status: HttpStatus.BAD_REQUEST,
        preserveOriginalStatus: true,
      });
    }
  }
}
