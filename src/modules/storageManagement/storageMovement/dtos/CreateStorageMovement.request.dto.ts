import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';
import { StorageMovementType } from '@prisma/client';

export class CreateStorageMovementRequestDto {
  @IsEnum(StorageMovementType)
  type: StorageMovementType;

  @IsUUID()
  itemId: string;

  @IsOptional()
  @IsUUID()
  originLocationId?: string;

  @IsOptional()
  @IsUUID()
  destinationLocationId?: string;

  @IsInt()
  @IsPositive()
  quantity: number;

  @IsString()
  @IsNotEmpty()
  idempotencyKey: string;
}
