import {
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateInboundMovementRequestDto {
  @IsUUID()
  itemId: string;

  @IsUUID()
  destinationLocationId: string;

  @IsInt()
  @IsPositive()
  quantity: number;

  @IsString()
  @IsNotEmpty()
  idempotencyKey: string;
}
