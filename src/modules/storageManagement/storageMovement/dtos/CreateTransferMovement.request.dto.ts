import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateTransferMovementRequestDto {
  @IsUUID()
  itemId: string;

  @IsUUID()
  originLocationId: string;

  @IsUUID()
  destinationLocationId: string;

  @IsInt()
  @IsPositive()
  quantity: number;

  @IsString()
  @IsNotEmpty()
  idempotencyKey: string;
}
